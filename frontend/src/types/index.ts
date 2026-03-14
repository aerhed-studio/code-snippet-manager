// ============================================================
// Shared Entity Types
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
  page?: number;
  limit?: number;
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
// Component Prop Types (shared across components)
// ============================================================

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'language' | 'tag';
  className?: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
}

export interface SnippetCardProps {
  snippet: Snippet;
  isSelected?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onShare?: (id: string) => void;
  onClick?: (id: string) => void;
}

export interface SnippetEditorProps {
  value: string;
  language: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  height?: string;
  className?: string;
}

export interface FolderItemProps {
  folder: Folder;
  depth?: number;
  isSelected?: boolean;
  onSelect: (id: string | null) => void;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
  onCreateChild?: (parentId: string) => void;
}

// ============================================================
// Auth Store Types
// ============================================================

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  updateUser: (updates: Partial<User>) => void;
}

// ============================================================
// UI State Types
// ============================================================

export interface SnippetFilters {
  search: string;
  language: string;
  folderId: string | null;
  sortBy: 'createdAt' | 'updatedAt' | 'title';
  sortOrder: 'asc' | 'desc';
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
