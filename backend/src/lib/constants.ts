[complete contents]
// ============================================================
// Auth
// ============================================================

export const JWT_EXPIRES_IN = '7d';
export const BCRYPT_SALT_ROUNDS = 12;
export const RESET_TOKEN_EXPIRES_HOURS = 1;
export const MIN_PASSWORD_LENGTH = 8;

// ============================================================
// Share Tokens
// ============================================================

export const SHARE_TOKEN_DEFAULT_EXPIRY_DAYS = 30;
export const SHARE_TOKEN_BYTES = 32;

// ============================================================
// Pagination
// ============================================================

export const DEFAULT_PAGINATION = {
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// ============================================================
// Redis keys & TTLs
// ============================================================

export const REDIS_KEYS = {
  snippetCache: (id: string) => `snippet:${id}`,
  userSnippetsCache: (userId: string, query: string) => `snippets:${userId}:${query}`,
  searchCache: (userId: string, query: string) => `search:${userId}:${query}`,
  shareToken: (token: string) => `share:${token}`,
} as const;

export const REDIS_TTL = {
  SNIPPET_CACHE: 300,      // 5 minutes
  SEARCH_CACHE: 120,       // 2 minutes
  SHARE_TOKEN: 60 * 60,    // 1 hour
} as const;

// ============================================================
// Validation limits
// ============================================================

export const MAX_TITLE_LENGTH = 255;
export const MAX_DESCRIPTION_LENGTH = 1000;
export const MAX_TAGS_COUNT = 10;
export const MAX_TAG_LENGTH = 50;
export const MAX_FOLDER_NAME_LENGTH = 100;
export const MAX_CONTENT_SIZE_BYTES = 1024 * 1024; // 1 MB

// ============================================================
// API route paths (for Express router mounting)
// ============================================================

export const API_PREFIX = '/api';

export const ROUTES = {
  AUTH: '/auth',
  SNIPPETS: '/snippets',
  FOLDERS: '/folders',
  USERS: '/users',
  SHARE: '/share',
} as const;

// ============================================================
// Error messages
// ============================================================

export const ERROR = {
  UNAUTHORIZED: 'Unauthorized — invalid or missing token',
  FORBIDDEN: 'You do not have permission to perform this action',
  NOT_FOUND: (resource: string) => `${resource} not found`,
  ALREADY_EXISTS: (resource: string) => `${resource} already exists`,
  INVALID_CREDENTIALS: 'Invalid email or password',
  VALIDATION_FAILED: 'Validation failed',
  INTERNAL: 'An unexpected error occurred',
  SHARE_TOKEN_EXPIRED: 'This share link has expired',
  SHARE_TOKEN_INVALID: 'Invalid share token',
  RESET_TOKEN_EXPIRED: 'Password reset link has expired',
  RESET_TOKEN_INVALID: 'Invalid password reset token',
  SNIPPET_TOO_LARGE: 'Snippet content exceeds the 1 MB size limit',
} as const;