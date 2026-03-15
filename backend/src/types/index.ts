[complete contents]
// ============================================================
// Shared Entity Types (mirrors Prisma models)
// ============================================================

export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Snippet {
  id: string;
  userId: string;
  title: string;
  language: string;
  content: string;
  description: string | null;
  isPrivate: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'name' | 'email'>;
  folders?: Folder[];
}

export interface Folder {
  id: string;
  userId: string;
  name: string;
  parentFolderId: string | null;
  createdAt: string;
  childFolders?: Folder[];
  snippetCount?: number;
}

export interface ShareToken {
  id: string;
  snippetId: string;
  token: string;
  expiresAt: string | null;
  createdAt: string;
}

// ============================================================
// Enums
// ============================================================

export enum Language {
  JAVASCRIPT = 'javascript',
  TYPESCRIPT = 'typescript',
  PYTHON = 'python',
  JAVA = 'java',
  CSHARP = 'csharp',
  CPP = 'cpp',
  C = 'c',
  GO = 'go',
  RUST = 'rust',
  RUBY = 'ruby',
  PHP = 'php',
  SWIFT = 'swift',
  KOTLIN = 'kotlin',
  HTML = 'html',
  CSS = 'css',
  SCSS = 'scss',
  SQL = 'sql',
  BASH = 'bash',
  SHELL = 'shell',
  YAML = 'yaml',
  JSON = 'json',
  MARKDOWN = 'markdown',
  DOCKERFILE = 'dockerfile',
  PLAINTEXT = 'plaintext',
}

// ============================================================
// API Request Types
// ============================================================

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfileRequest {
  name?: string;
  email?: string;
}

export interface CreateSnippetRequest {
  title: string;
  language: string;
  content: string;
  description?: string;
  isPrivate?: boolean;
  tags?: string[];
  folderIds?: string[];
}

export interface UpdateSnippetRequest {
  title?: string;
  language?: string;
  content?: string;
  description?: string;
  isPrivate?: boolean;
  tags?: string[];
  folderIds?: string[];
}

export interface CreateFolderRequest {
  name: string;
  parentFolderId?: string | null;
}

export interface UpdateFolderRequest {
  name?: string;
  parentFolderId?: string | null;
}

export interface CreateShareTokenRequest {
  expiresInDays?: number | null;
}

export interface SearchSnippetsQuery {
  q?: string;
  language?: string;
  folderId?: string;
  tags?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'title';
  sortOrder?: 'asc' | 'desc';
  page?: string;
  limit?: string;
}

// ============================================================
// API Response Types
// ============================================================

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ShareTokenResponse {
  token: string;
  shareUrl: string;
  expiresAt: string | null;
}

export interface MessageResponse {
  message: string;
}

export interface ApiErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}

// ============================================================
// JWT & Auth Types (backend-specific)
// ============================================================

export interface JwtPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

// ============================================================
// Express Request Augmentation
// ============================================================

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}