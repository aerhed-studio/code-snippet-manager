[complete contents]
import crypto from 'crypto';
import { DEFAULT_PAGINATION } from './constants.js';

export function generateToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function sanitizePagination(page: string | undefined, limit: string | undefined) {
  const p = Math.max(1, parseInt(page ?? '1', 10) || 1);
  const l = Math.min(DEFAULT_PAGINATION.MAX_LIMIT, Math.max(1, parseInt(limit ?? '20', 10) || 20));
  return { page: p, limit: l, skip: (p - 1) * l };
}