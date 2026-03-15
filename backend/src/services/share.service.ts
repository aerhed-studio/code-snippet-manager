[complete contents]
import { prisma } from '../lib/prisma.js';
import { getCache, setCache, delCache } from '../lib/redis.js';
import { generateToken } from '../lib/utils.js';
import { SHARE_TOKEN_BYTES, SHARE_TOKEN_DEFAULT_EXPIRY_DAYS, REDIS_KEYS, REDIS_TTL } from '../lib/constants.js';
import { AppError } from '../lib/error.js';
import { Snippet } from '../types/index.js';

export class ShareService {
  static async createShareToken(snippetId: string, userId: string, expiresInDays?: number | null) {
    const snippet = await prisma.snippet.findUnique({ where: { id: snippetId } });
    if (!snippet) {
      throw new AppError('Snippet not found', 404);
    }

    if (snippet.userId !== userId) {
      throw new AppError('FORBIDDEN', 403);
    }

    const token = generateToken(SHARE_TOKEN_BYTES);
    const expiresAt = expiresInDays !== undefined
      ? new Date(Date.now() + (expiresInDays * 24 * 60 * 60 * 1000))
      : new Date(Date.now() + (SHARE_TOKEN_DEFAULT_EXPIRY_DAYS * 24 * 60 * 60 * 1000));

    const shareToken = await prisma.shareToken.create({
      data: {
        snippetId,
        token,
        expiresAt,
      },
    });

    return {
      token: shareToken.token,
      shareUrl: `${process.env.FRONTEND_URL}/share/${shareToken.token}`,
      expiresAt: shareToken.expiresAt,
    };
  }

  static async getByToken(token: string) {
    const cacheKey = REDIS_KEYS.shareToken(token);
    const cached = await getCache<Snippet>(cacheKey);
    if (cached) {
      return cached;
    }

    const shareToken = await prisma.shareToken.findUnique({
      where: { token },
      include: {
        snippet: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
            folders: {
              include: {
                folder: true,
              },
            },
          },
        },
      },
    });

    if (!shareToken) {
      throw new AppError('Invalid share token', 404);
    }

    if (shareToken.expiresAt && shareToken.expiresAt < new Date()) {
      await prisma.shareToken.delete({ where: { token } });
      throw new AppError('Share link has expired', 404);
    }

    const snippet = shareToken.snippet;
    await setCache(cacheKey, snippet, REDIS_TTL.SHARE_TOKEN);
    return snippet;
  }

  static async revokeToken(token: string, userId: string) {
    const shareToken = await prisma.shareToken.findUnique({ where: { token } });
    if (!shareToken) {
      throw new AppError('Share token not found', 404);
    }

    const snippet = await prisma.snippet.findUnique({ where: { id: shareToken.snippetId } });
    if (!snippet || snippet.userId !== userId) {
      throw new AppError('FORBIDDEN', 403);
    }

    await prisma.shareToken.delete({ where: { token } });
    const cacheKey = REDIS_KEYS.shareToken(token);
    await delCache(cacheKey);
  }
}