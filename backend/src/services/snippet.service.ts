[complete contents]
import { prisma } from '../lib/prisma.js';
import { getCache, setCache, delCache } from '../lib/redis.js';
import { REDIS_KEYS, REDIS_TTL, DEFAULT_PAGINATION } from '../lib/constants.js';
import { sanitizePagination } from '../lib/utils.js';
import { AppError } from '../lib/error.js';
import { Snippet, SearchSnippetsQuery } from '../types/index.js';

export class SnippetService {
  static async list(userId: string, query: SearchSnippetsQuery) {
    const { page, limit, skip } = sanitizePagination(query.page, query.limit);
    const q = query.q?.trim();
    const language = query.language;
    const folderId = query.folderId;

    // Check cache first
    const cacheKey = REDIS_KEYS.searchCache(userId, JSON.stringify({ ...query, page, limit }));
    const cached = await getCache<{ data: Snippet[]; total: number; page: number; limit: number; totalPages: number }>(cacheKey);
    if (cached) {
      return cached;
    }

    const where: any = {
      userId,
      ...(q && {
        OR: [
          { title: { contains: q, mode: 'insensitive' as const } },
          { content: { contains: q, mode: 'insensitive' as const } },
          { tags: { has: q } },
        ],
      }),
      ...(language && { language }),
      ...(folderId && { folders: { some: { folderId } } }),
    };

    const [data, total] = await Promise.all([
      prisma.snippet.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [query.sortBy || 'createdAt']: query.sortOrder || 'desc',
        },
        include: {
          folders: {
            include: {
              folder: true,
            },
          },
        },
      }),
      prisma.snippet.count({ where }),
    ]);

    const result = {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    await setCache(cacheKey, result, REDIS_TTL.SEARCH_CACHE);
    return result;
  }

  static async getById(id: string, userId: string) {
    const cacheKey = REDIS_KEYS.snippetCache(id);
    const cached = await getCache<Snippet>(cacheKey);
    if (cached) {
      // Verify ownership
      if (cached.userId !== userId) {
        throw new AppError('FORBIDDEN', 403);
      }
      return cached;
    }

    const snippet = await prisma.snippet.findUnique({
      where: { id },
      include: {
        folders: {
          include: {
            folder: true,
          },
        },
      },
    });

    if (!snippet) {
      throw new AppError('Snippet not found', 404);
    }

    if (snippet.userId !== userId) {
      throw new AppError('FORBIDDEN', 403);
    }

    await setCache(cacheKey, snippet, REDIS_TTL.SNIPPET_CACHE);
    return snippet;
  }

  static async create(userId: string, data: any) {
    const { folderIds, ...snippetData } = data;

    // Validate content size
    if (Buffer.byteLength(snippetData.content, 'utf8') > 1024 * 1024) {
      throw new AppError('Snippet content exceeds the 1 MB size limit', 400);
    }

    const snippet = await prisma.snippet.create({
      data: {
        ...snippetData,
        userId,
        isPrivate: snippetData.isPrivate ?? true,
        tags: snippetData.tags || [],
      },
      include: {
        folders: {
          include: {
            folder: true,
          },
        },
      },
    });

    // Link folders if provided
    if (folderIds && folderIds.length > 0) {
      await prisma.snippetFolder.createMany({
        data: folderIds.map((folderId: string) => ({
          snippetId: snippet.id,
          folderId,
        })),
      });
    }

    await delCache(REDIS_KEYS.userSnippetsCache(userId, 'all'));
    return snippet;
  }

  static async update(id: string, userId: string, data: any) {
    const snippet = await prisma.snippet.findUnique({ where: { id } });
    if (!snippet) {
      throw new AppError('Snippet not found', 404);
    }

    if (snippet.userId !== userId) {
      throw new AppError('FORBIDDEN', 403);
    }

    const { folderIds, ...updateData } = data;

    // Validate content size
    if (updateData.content && Buffer.byteLength(updateData.content, 'utf8') > 1024 * 1024) {
      throw new AppError('Snippet content exceeds the 1 MB size limit', 400);
    }

    const updatedSnippet = await prisma.snippet.update({
      where: { id },
      data: {
        ...updateData,
        tags: updateData.tags || [],
      },
      include: {
        folders: {
          include: {
            folder: true,
          },
        },
      },
    });

    // Update folder links if provided
    if (folderIds !== undefined) {
      await prisma.snippetFolder.deleteMany({ where: { snippetId: id } });
      if (folderIds.length > 0) {
        await prisma.snippetFolder.createMany({
          data: folderIds.map((folderId: string) => ({
            snippetId: id,
            folderId,
          })),
        });
      }
    }

    await delCache(REDIS_KEYS.snippetCache(id));
    await delCache(REDIS_KEYS.userSnippetsCache(userId, 'all'));
    return updatedSnippet;
  }

  static async delete(id: string, userId: string) {
    const snippet = await prisma.snippet.findUnique({ where: { id } });
    if (!snippet) {
      throw new AppError('Snippet not found', 404);
    }

    if (snippet.userId !== userId) {
      throw new AppError('FORBIDDEN', 403);
    }

    await prisma.snippet.delete({ where: { id } });

    await delCache(REDIS_KEYS.snippetCache(id));
    await delCache(REDIS_KEYS.userSnippetsCache(userId, 'all'));
  }
}