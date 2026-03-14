// ============================================================
// API
// ============================================================

export const API_BASE_URL = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';

// ============================================================
// Client-side routes
// ============================================================

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  SNIPPET_NEW: '/snippets/new',
  SNIPPET_DETAIL: (id: string) => `/snippets/${id}`,
  SNIPPET_EDIT: (id: string) => `/snippets/${id}/edit`,
  SHARE: (token: string) => `/share/${token}`,
  SETTINGS: '/settings',
} as const;

// ============================================================
// Local storage keys
// ============================================================

export const LOCAL_STORAGE_KEYS = {
  TOKEN: 'snipvault_token',
  USER: 'snipvault_user',
} as const;

// ============================================================
// Supported languages
// ============================================================

export const SUPPORTED_LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'php', label: 'PHP' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'scss', label: 'SCSS' },
  { value: 'sql', label: 'SQL' },
  { value: 'bash', label: 'Bash' },
  { value: 'shell', label: 'Shell' },
  { value: 'yaml', label: 'YAML' },
  { value: 'json', label: 'JSON' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'dockerfile', label: 'Dockerfile' },
  { value: 'plaintext', label: 'Plain Text' },
] as const;

export const DEFAULT_LANGUAGE = 'javascript';

// ============================================================
// Monaco Editor language map
// Maps our language values → Monaco language IDs
// ============================================================

export const MONACO_LANGUAGE_MAP: Record<string, string> = {
  javascript: 'javascript',
  typescript: 'typescript',
  python: 'python',
  java: 'java',
  csharp: 'csharp',
  cpp: 'cpp',
  c: 'c',
  go: 'go',
  rust: 'rust',
  ruby: 'ruby',
  php: 'php',
  swift: 'swift',
  kotlin: 'kotlin',
  html: 'html',
  css: 'css',
  scss: 'scss',
  sql: 'sql',
  bash: 'shell',
  shell: 'shell',
  yaml: 'yaml',
  json: 'json',
  markdown: 'markdown',
  dockerfile: 'dockerfile',
  plaintext: 'plaintext',
};

// ============================================================
// TanStack Query keys
// ============================================================

export const QUERY_KEYS = {
  SNIPPETS: 'snippets',
  SNIPPET: (id: string) => ['snippet', id] as const,
  FOLDERS: 'folders',
  FOLDER: (id: string) => ['folder', id] as const,
  ME: 'me',
  SHARE: (token: string) => ['share', token] as const,
} as const;

// ============================================================
// Pagination & display
// ============================================================

export const SNIPPETS_PER_PAGE = 20;
export const MAX_TAGS_DISPLAY = 5;

// ============================================================
// Sort options
// ============================================================

export const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Date Created' },
  { value: 'updatedAt', label: 'Last Modified' },
  { value: 'title', label: 'Title A–Z' },
] as const;

// ============================================================
// Keyboard shortcuts (key combos shown in UI tooltips)
// ============================================================

export const KEYBOARD_SHORTCUTS = {
  NEW_SNIPPET: 'n',
  SEARCH: '/',
  SAVE: 'Ctrl+S / ⌘S',
  ESCAPE: 'Escape',
} as const;
