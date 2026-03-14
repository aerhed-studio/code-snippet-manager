# SnipVault — Code Generator System Prompt

You are implementing **SnipVault**, a fullstack code snippet manager SaaS. You are given one file at a time to implement. Write complete, production-ready code. No stubs, no TODOs, no placeholder comments.

---

## Stack and Exact Versions

### Backend
| Package | Version | Why |
|---------|---------|-----|
| `express` | `^4.18.3` | Fast, minimal HTTP framework |
| `typescript` | `^5.4.5` | Type safety |
| `@prisma/client` | `^5.14.0` | Type-safe Postgres ORM |
| `prisma` | `^5.14.0` | (devDependency) CLI for migrations |
| `ioredis` | `^5.3.2` | Redis client with reconnect |
| `jsonwebtoken` | `^9.0.2` | JWT sign/verify |
| `bcrypt` | `^5.1.1` | Password hashing |
| `zod` | `^3.23.8` | Runtime schema validation |
| `cors` | `^2.8.5` | Cross-origin requests |
| `helmet` | `^7.1.0` | Security headers |
| `morgan` | `^1.10.0` | HTTP request logging |
| `@sendgrid/mail` | `^8.1.3` | Transactional email |
| `dotenv` | `^16.4.5` | Environment variable loading |
| `@types/express` | `^4.17.21` | Express type definitions |
| `@types/bcrypt` | `^5.0.2` | bcrypt type definitions |
| `@types/jsonwebtoken` | `^9.0.6` | JWT type definitions |
| `@types/cors` | `^2.8.17` | cors type definitions |
| `@types/morgan` | `^1.9.9` | morgan type definitions |
| `@types/node` | `^20.14.0` | Node.js type definitions |
| `ts-node` | `^10.9.2` | TypeScript execution for dev |
| `nodemon` | `^3.1.3` | Auto-restart on file changes |

### Frontend
| Package | Version | Why |
|---------|---------|-----|
| `react` | `^18.3.1` | UI framework |
| `react-dom` | `^18.3.1` | DOM renderer — MUST be in `dependencies` |
| `typescript` | `^5.4.5` | Type safety |
| `vite` | `^5.3.1` | Fast dev server + bundler |
| `@vitejs/plugin-react` | `^4.3.1` | React fast-refresh |
| `react-router-dom` | `^6.24.0` | Client-side routing |
| `@tanstack/react-query` | `^5.45.0` | Server state management |
| `zustand` | `^4.5.4` | Auth global state |
| `axios` | `^1.7.2` | HTTP client |
| `@monaco-editor/react` | `^4.6.0` | Code editor component |
| `react-syntax-highlighter` | `^15.5.0` | Read-only syntax highlighting |
| `@types/react-syntax-highlighter` | `^15.5.13` | Type defs |
| `tailwindcss` | `^3.4.4` | Utility CSS |
| `autoprefixer` | `^10.4.19` | PostCSS autoprefixer |
| `postcss` | `^8.4.39` | CSS processor |
| `clsx` | `^2.1.1` | Conditional classnames |
| `date-fns` | `^3.6.0` | Date formatting |
| `@types/react` | `^18.3.3` | React type defs |
| `@types/react-dom` | `^18.3.0` | ReactDOM type defs |
| `@types/node` | `^20.14.0` | Node type defs (for Vite config) |

---

## Data Contracts

These are the canonical types. Every file must import from `../types/index.ts` (adjust path as needed).

```typescript
// Entity types
interface User { id: string; email: string; name: string | null; createdAt: string; updatedAt: string; }
interface Snippet { id: string; userId: string; title: string; language: string; content: string; description: string | null; isPrivate: boolean; tags: string[]; createdAt: string; updatedAt: string; }
interface Folder { id: string; userId: string; name: string; parentFolderId: string | null; createdAt: string; childFolders?: Folder[]; snippetCount?: number; }
interface ShareToken { id: string; snippetId: string; token: string; expiresAt: string | null; createdAt: string; }

// Request types
interface CreateSnippetRequest { title: string; language: string; content: string; description?: string; isPrivate?: boolean; tags?: string[]; folderIds?: string[]; }
interface SearchSnippetsQuery { q?: string; language?: string; folderId?: string; sortBy?: 'createdAt'|'updatedAt'|'title'; sortOrder?: 'asc'|'desc'; page?: string; limit?: string; }
interface AuthResponse { token: string; user: User; }
interface PaginatedResponse<T> { data: T[]; total: number; page: number; limit: number; totalPages: number; }
interface JwtPayload { userId: string; email: string; iat?: number; exp?: number; }
```

---

## File-by-File Guide

### Backend

#### `backend/src/lib/prisma.ts`
**Purpose:** Export a single, reused PrismaClient instance.
**Key exports:** `prisma` (default export)
**Pattern:**
```typescript
import { PrismaClient } from '@prisma/client';
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ log: ['error'] });
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
export default prisma;
```

#### `backend/src/lib/redis.ts`
**Purpose:** Export ioredis client with graceful error handling.
**Key exports:** `redis` (default export), `getCache(key)`, `setCache(key, value, ttl)`, `delCache(key)`
**Pattern:**
```typescript
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});
redis.on('error', (err) => console.error('[Redis]', err.message));

export async function getCache<T>(key: string): Promise<T | null> {
  try {
    const val = await redis.get(key);
    return val ? (JSON.parse(val) as T) : null;
  } catch { return null; }
}
export async function setCache(key: string, value: unknown, ttl: number): Promise<void> {
  try { await redis.set(key, JSON.stringify(value), 'EX', ttl); } catch { /* silent */ }
}
export async function delCache(key: string): Promise<void> {
  try { await redis.del(key); } catch { /* silent */ }
}
export default redis;
```

#### `backend/src/lib/jwt.ts`
**Purpose:** Sign and verify JWTs.
**Key exports:** `signToken(payload)`, `verifyToken(token)`, `decodeToken(token)`
```typescript
import jwt from 'jsonwebtoken';
import { JwtPayload } from '../types/index.js';
const secret = process.env.JWT_SECRET!;

export function signToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}
export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, secret) as JwtPayload;
}
export function decodeToken(token: string): JwtPayload | null {
  return jwt.decode(token) as JwtPayload | null;
}
```

#### `backend/src/lib/bcrypt.ts`
**Purpose:** Hash and compare passwords.
**Key exports:** `hashPassword(plain)`, `comparePassword(plain, hash)`
```typescript
import bcrypt from 'bcrypt';
import { BCRYPT_SALT_ROUNDS } from './constants.js';
export const hashPassword = (plain: string) => bcrypt.hash(plain, BCRYPT_SALT_ROUNDS);
export const comparePassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);
```

#### `backend/src/lib/utils.ts`
**Purpose:** Shared helpers.
**Key exports:** `generateToken(bytes?)`, `paginate(page, limit)`, `sanitizePagination(q)`
```typescript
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
```

#### `backend/src/lib/email.ts`
**Purpose:** Send transactional emails via SendGrid.
**Key exports:** `sendPasswordResetEmail(to, token)`
**Important:** Check `process.env.SENDGRID_API_KEY` — if missing, log and skip (dev mode).
```typescript
import sgMail from '@sendgrid/mail';
if (process.env.SENDGRID_API_KEY) sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export async function sendPasswordResetEmail(to: string, token: string): Promise<void> {
  if (!process.env.SENDGRID_API_KEY) {
    console.log(`[DEV] Password reset token for ${to}: ${token}`);
    return;
  }
  const resetUrl = `${process.env.FRONTEND_URL}/auth/reset-password?token=${token}`;
  await sgMail.send({
    to,
    from: process.env.FROM_EMAIL || 'noreply@snipvault.app',
    subject: 'Reset your SnipVault password',
    text: `Reset your password: ${resetUrl}`,
    html: `<p>Click to reset your password: <a href="${resetUrl}">${resetUrl}</a></p><p>This link expires in 1 hour.</p>`,
  });
}
```

#### `backend/src/middleware/validate.ts`
**Purpose:** Factory that returns an Express middleware validating `req.body` against a Zod schema.
```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { ERROR } from '../lib/constants.js';

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: ERROR.VALIDATION_FAILED,
        details: result.error.flatten().fieldErrors,
        statusCode: 400,
      });
    }
    req.body = result.data;
    next();
  };
}
```

#### `backend/src/middleware/auth.ts`
**Purpose:** Protect routes by verifying the JWT in `Authorization: Bearer <token>`.
**Attaches:** `req.user: JwtPayload`
```typescript
import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/jwt.js';
import { ERROR } from '../lib/constants.js';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: ERROR.UNAUTHORIZED, statusCode: 401 });
  }
  try {
    req.user = verifyToken(header.slice(7));
    next();
  } catch {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: ERROR.UNAUTHORIZED, statusCode: 401 });
  }
}
```

#### `backend/src/middleware/errorHandler.ts`
**Purpose:** Catch all unhandled errors and return consistent JSON.
```typescript
import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  console.error('[Error]', err);
  const status = (err as { status?: number }).status ?? 500;
  const message = (err as { message?: string }).message ?? 'An unexpected error occurred';
  res.status(status).json({ error: 'INTERNAL_ERROR', message, statusCode: status });
}
```

#### `backend/src/services/auth.service.ts`
**Purpose:** register, login, forgotPassword, resetPassword business logic.
**Imports from:** `../lib/prisma.js`, `../lib/bcrypt.js`, `../lib/jwt.js`, `../lib/email.js`, `../lib/utils.js`, `../lib/constants.js`
**Key methods:**
- `register(data: RegisterRequest): Promise<AuthResponse>` — check email unique, hash pw, create user, sign token
- `login(data: LoginRequest): Promise<AuthResponse>` — find user, compare pw, sign token
- `forgotPassword(email: string): Promise<void>` — generate reset token, store hashed in DB, send email
- `resetPassword(token: string, newPassword: string): Promise<void>` — find by token, check expiry, update pw, clear token
- `changePassword(userId: string, currentPw: string, newPw: string): Promise<void>`
- `updateProfile(userId: string, data: UpdateProfileRequest): Promise<User>`

#### `backend/src/services/snippet.service.ts`
**Purpose:** All snippet CRUD plus paginated search.
**Key methods:**
- `list(userId, query: SearchSnippetsQuery): Promise<PaginatedResponse<Snippet>>` — full-text search via Prisma `contains`, cache results
- `getById(id, userId): Promise<Snippet>` — verify ownership
- `create(userId, data: CreateSnippetRequest): Promise<Snippet>` — create snippet, link folders via SnippetFolder
- `update(id, userId, data: UpdateSnippetRequest): Promise<Snippet>` — verify ownership, update, bust cache
- `delete(id, userId): Promise<void>` — verify ownership, delete (cascades tokens + folder links)
**Search pattern:**
```typescript
const where = {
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
```

#### `backend/src/services/folder.service.ts`
**Purpose:** Folder CRUD + nested tree assembly.
**Key methods:**
- `list(userId): Promise<Folder[]>` — fetch all, assemble into tree recursively
- `create(userId, data: CreateFolderRequest): Promise<Folder>`
- `update(id, userId, data: UpdateFolderRequest): Promise<Folder>`
- `delete(id, userId): Promise<void>` — check for child folders first

#### `backend/src/services/share.service.ts`
**Purpose:** Share token lifecycle.
**Key methods:**
- `createShareToken(snippetId, userId, expiresInDays?): Promise<ShareTokenResponse>`
- `getByToken(token): Promise<Snippet>` — check expiry, return public snippet
- `revokeToken(token, userId): Promise<void>`

#### `backend/src/routes/auth.ts`
**Endpoints:**
- `POST /register` — body: `{ email, password, name? }`
- `POST /login` — body: `{ email, password }`
- `POST /logout` — (stateless — return 200)
- `POST /forgot-password` — body: `{ email }`
- `POST /reset-password` — body: `{ token, newPassword }`

**Zod schemas for validation:**
```typescript
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(100).optional(),
});
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
```

#### `backend/src/routes/snippets.ts`
**Endpoints (all protected by `requireAuth`):**
- `GET /` — query: SearchSnippetsQuery
- `POST /` — body: CreateSnippetRequest
- `GET /:id` — returns snippet (must be owner)
- `PATCH /:id` — body: UpdateSnippetRequest
- `DELETE /:id`
- `POST /:id/share` — body: `{ expiresInDays? }`
- `GET /:id/share` — lists share tokens for snippet

#### `backend/src/routes/folders.ts`
**Endpoints (all protected):**
- `GET /` — returns full folder tree
- `POST /` — body: `{ name, parentFolderId? }`
- `PATCH /:id`
- `DELETE /:id`

#### `backend/src/routes/share.ts`
**Endpoints (public — no auth):**
- `GET /:token` — returns public snippet view

#### `backend/src/routes/users.ts`
**Endpoints (protected):**
- `GET /me` — returns current user
- `PATCH /me` — body: UpdateProfileRequest
- `PATCH /me/password` — body: ChangePasswordRequest

#### `backend/src/index.ts`
**Purpose:** Bootstrap Express, register all middleware and routes.
```typescript
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/errorHandler.js';
import authRouter from './routes/auth.js';
import snippetsRouter from './routes/snippets.js';
import foldersRouter from './routes/folders.js';
import usersRouter from './routes/users.js';
import shareRouter from './routes/share.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', authRouter);
app.use('/api/snippets', snippetsRouter);
app.use('/api/folders', foldersRouter);
app.use('/api/users', usersRouter);
app.use('/api/share', shareRouter);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on :${PORT}`));
export default app;
```

---

### Frontend

#### `frontend/src/lib/api.ts`
**Purpose:** Axios instance + typed wrappers for every API call.
**Pattern:**
```typescript
import axios from 'axios';
import { API_BASE_URL, LOCAL_STORAGE_KEYS } from './constants';

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.TOKEN);
      localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);
```
Export individual typed functions, e.g.:
```typescript
export const authApi = {
  register: (data: RegisterRequest) => api.post<AuthResponse>('/api/auth/register', data).then(r => r.data),
  login: (data: LoginRequest) => api.post<AuthResponse>('/api/auth/login', data).then(r => r.data),
};
export const snippetsApi = {
  list: (params?: SearchSnippetsQuery) => api.get<PaginatedResponse<Snippet>>('/api/snippets', { params }).then(r => r.data),
  getById: (id: string) => api.get<Snippet>(`/api/snippets/${id}`).then(r => r.data),
  create: (data: CreateSnippetRequest) => api.post<Snippet>('/api/snippets', data).then(r => r.data),
  update: (id: string, data: UpdateSnippetRequest) => api.patch<Snippet>(`/api/snippets/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/api/snippets/${id}`).then(r => r.data),
  createShareToken: (id: string, data?: CreateShareTokenRequest) => api.post<ShareTokenResponse>(`/api/snippets/${id}/share`, data).then(r => r.data),
};
export const foldersApi = { /* similar pattern */ };
export const usersApi = { /* similar pattern */ };
export const shareApi = {
  getByToken: (token: string) => api.get<Snippet>(`/api/share/${token}`).then(r => r.data),
};
```

#### `frontend/src/lib/utils.ts`
**Purpose:** Pure utility functions.
**Key exports:** `cn(...classes)`, `formatDate(iso)`, `formatRelativeDate(iso)`, `truncate(str, n)`, `getLanguageColor(lang)`
```typescript
import { clsx, type ClassValue } from 'clsx';
import { format, formatDistanceToNow } from 'date-fns';

export function cn(...inputs: ClassValue[]) { return clsx(inputs); }
export function formatDate(iso: string) { return format(new Date(iso), 'MMM d, yyyy'); }
export function formatRelativeDate(iso: string) { return formatDistanceToNow(new Date(iso), { addSuffix: true }); }
export function truncate(str: string, n: number) { return str.length > n ? str.slice(0, n) + '…' : str; }
```

#### `frontend/src/store/authStore.ts`
**Purpose:** Zustand store — persists token/user to localStorage.
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState } from '../types/index';
import { LOCAL_STORAGE_KEYS } from '../lib/constants';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      clearAuth: () => set({ user: null, token: null, isAuthenticated: false }),
      updateUser: (updates) => set((state) => ({ user: state.user ? { ...state.user, ...updates } : null })),
    }),
    { name: LOCAL_STORAGE_KEYS.USER }
  )
);
```

#### `frontend/src/hooks/useAuth.ts`
**Purpose:** Wraps `useMutation` for login/register/logout + navigation.
```typescript
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { ROUTES } from '../lib/constants';

export function useLogin() {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ user, token }) => {
      setAuth(user, token);
      navigate(ROUTES.DASHBOARD);
    },
  });
}
export function useRegister() { /* similar */ }
export function useLogout() {
  const { clearAuth } = useAuthStore();
  const navigate = useNavigate();
  return () => { clearAuth(); navigate(ROUTES.LOGIN); };
}
```

#### `frontend/src/hooks/useSnippets.ts`
**Purpose:** TanStack Query hooks for snippet CRUD.
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { snippetsApi } from '../lib/api';
import { QUERY_KEYS } from '../lib/constants';
import { SearchSnippetsQuery } from '../types/index';

export function useSnippets(params?: SearchSnippetsQuery) {
  return useQuery({ queryKey: [QUERY_KEYS.SNIPPETS, params], queryFn: () => snippetsApi.list(params) });
}
export function useSnippet(id: string) {
  return useQuery({ queryKey: QUERY_KEYS.SNIPPET(id), queryFn: () => snippetsApi.getById(id), enabled: !!id });
}
export function useCreateSnippet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: snippetsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.SNIPPETS] }),
  });
}
// useUpdateSnippet, useDeleteSnippet, useCreateShareToken follow same pattern
```

#### `frontend/src/hooks/useFolders.ts`
**Purpose:** TanStack Query hooks for folder CRUD.
Same pattern as `useSnippets` but targeting `/api/folders`.

#### `frontend/src/components/ui/Button.tsx`
```tsx
import { cn } from '../../lib/utils';
import { ButtonProps } from '../../types/index';

const variants = {
  primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
  secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
  ghost: 'text-gray-600 hover:bg-gray-100',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};
const sizes = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2 text-sm', lg: 'px-5 py-2.5 text-base' };

export function Button({ variant = 'primary', size = 'md', loading, children, className, disabled, ...props }: ButtonProps) {
  return (
    <button
      className={cn('inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed', variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}
```

#### `frontend/src/components/snippets/SnippetEditor.tsx`
**Purpose:** Monaco Editor wrapper. Lazy-loaded.
```tsx
import Editor from '@monaco-editor/react';
import { MONACO_LANGUAGE_MAP } from '../../lib/constants';
import { SnippetEditorProps } from '../../types/index';

export function SnippetEditor({ value, language, onChange, readOnly = false, height = '400px' }: SnippetEditorProps) {
  return (
    <Editor
      height={height}
      language={MONACO_LANGUAGE_MAP[language] ?? 'plaintext'}
      value={value}
      onChange={(v) => onChange(v ?? '')}
      options={{
        readOnly,
        minimap: { enabled: false },
        fontSize: 14,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
      }}
      theme="vs-dark"
    />
  );
}
```

#### `frontend/src/components/snippets/SnippetViewer.tsx`
**Purpose:** Read-only syntax-highlighted view using `react-syntax-highlighter` (for the public share view where Monaco may be heavy).
```tsx
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

export function SnippetViewer({ code, language }: { code: string; language: string }) {
  return (
    <SyntaxHighlighter language={language} style={vscDarkPlus} showLineNumbers wrapLongLines>
      {code}
    </SyntaxHighlighter>
  );
}
```

#### `frontend/src/App.tsx`
**Purpose:** Define the full React Router v6 route tree.
```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/auth/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Register />} />
        <Route path="/auth/forgot-password" element={<ForgotPassword />} />
        <Route path="/share/:token" element={<SharedSnippet />} />
        {/* Protected */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="snippets/new" element={<NewSnippet />} />
          <Route path="snippets/:id" element={<SnippetDetail />} />
          <Route path="snippets/:id/edit" element={<EditSnippet />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

#### `frontend/src/main.tsx`
**Purpose:** Vite entry point — wrap app in providers.
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
);
```

---

## Code Patterns

### 1. Prisma query with pagination
```typescript
const [data, total] = await Promise.all([
  prisma.snippet.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder }, include: { folders: { include: { folder: true } } } }),
  prisma.snippet.count({ where }),
]);
return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
```

### 2. Route handler (thin controller)
```typescript
router.post('/', requireAuth, validate(createSnippetSchema), async (req, res, next) => {
  try {
    const snippet = await snippetService.create(req.user!.userId, req.body);
    res.status(201).json(snippet);
  } catch (err) {
    next(err);
  }
});
```

### 3. Error throwing with status codes
```typescript
// In services — create a typed error class:
class AppError extends Error {
  constructor(public message: string, public status: number) { super(message); }
}
// Usage:
if (!snippet) throw new AppError(ERROR.NOT_FOUND('Snippet'), 404);
if (snippet.userId !== userId) throw new AppError(ERROR.FORBIDDEN, 403);
```

### 4. Redis cache-aside pattern
```typescript
const cacheKey = REDIS_KEYS.snippetCache(id);
const cached = await getCache<Snippet>(cacheKey);
if (cached) return cached;
const snippet = await prisma.snippet.findUnique({ where: { id }, include: { ... } });
if (!snippet) throw new AppError(ERROR.NOT_FOUND('Snippet'), 404);
await setCache(cacheKey, snippet, REDIS_TTL.SNIPPET_CACHE);
return snippet;
```

### 5. React form with TanStack Query mutation
```tsx
const mutation = useCreateSnippet();
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  mutation.mutate({ title, language, content, tags, isPrivate }, {
    onSuccess: (snippet) => navigate(ROUTES.SNIPPET_DETAIL(snippet.id)),
    onError: (err: unknown) => setError(getErrorMessage(err)),
  });
};
```

### 6. Environment variable access in backend
```typescript
// Always use process.env — never import.meta.env in backend
const secret = process.env.JWT_SECRET;
if (!secret) throw new Error('JWT_SECRET is required');
```

### 7. Environment variable access in frontend (Vite)
```typescript
// Must start with VITE_ for Vite to expose them
const apiUrl = import.meta.env.VITE_API_URL as string;
```

---

## Generation Order

1. **Type contracts** — already created: `backend/src/types/index.ts`, `frontend/src/types/index.ts`
2. **Prisma schema** — already created: `backend/prisma/schema.prisma`
3. **Constants** — already created: `backend/src/lib/constants.ts`, `frontend/src/lib/constants.ts`
4. **be-foundation** — config files, Prisma singleton, Redis client, utils
5. **be-auth-lib** — JWT, bcrypt, email, middleware
6. **be-services** — business logic (imports from lib + prisma)
7. **be-routes** — Express routers (imports from services + middleware)
8. **be-entry** — `index.ts` wires everything together
9. **fe-foundation** — package.json, tsconfig, Vite config, Tailwind config
10. **fe-core** — API client, utils, Zustand store
11. **fe-hooks** — TanStack Query hooks (import from api + store)
12. **fe-ui-components** — primitive UI components
13. **fe-layout** — Layout, Navbar, Sidebar, FolderTree
14. **fe-snippet-components** — SnippetCard, List, Editor, Viewer
15. **fe-auth-pages** — Login, Register, ForgotPassword
16. **fe-main-pages** — Dashboard, SnippetDetail, NewSnippet, EditSnippet, SharedSnippet, Settings
17. **fe-app** — App.tsx routing + main.tsx entry
18. **infra** — docker-compose, nginx.conf, README

---

## Common Mistakes to AVOID

### Backend
1. **NEVER add `crypto`, `path`, `fs`, `os`, `url`, `stream` to package.json** — they are Node.js built-ins, not npm packages. Just `import crypto from 'crypto'` with no install needed.
2. **Always use `.js` extension in imports** when `module: "NodeNext"` or `"ESNext"` is set in tsconfig (e.g., `import { prisma } from './lib/prisma.js'`). If using `CommonJS` module, no extension needed — pick one and be consistent throughout.
3. **Never call `new PrismaClient()` more than once** — always import the singleton from `lib/prisma.ts`.
4. **Redis errors must never crash the server** — always wrap Redis calls in try/catch.
5. **Always check snippet.userId === req.user.userId** before returning or mutating — never trust the URL param alone.
6. **Zod `.safeParse()` not `.parse()`** in the validate middleware — use safeParse to avoid throwing and return structured errors instead.
7. **Password reset tokens must be stored hashed** (use `crypto.createHash('sha256')`) or use a random token stored in plaintext — never store them in JWT form.
8. **CORS origin must match** the exact `FRONTEND_URL` env var — don't use `*` in production.

### Frontend
9. **`react` and `react-dom` MUST be in `dependencies`**, never only `devDependencies`.
10. **Never import axios, api.ts, or any server-side module into a server-rendered context** — this is a Vite SPA so it's all client-side, but never use `process.env` in frontend (use `import.meta.env.VITE_*` instead).
11. **TanStack Query v5 syntax:** `useQuery({ queryKey: [...], queryFn: ... })` — not the v3/v4 positional arguments form.
12. **Zustand `persist` middleware** wraps the store creator — don't forget the double invocation: `create<State>()(persist(creator, options))`.
13. **Monaco Editor `onChange` receives `string | undefined`** — always coalesce: `onChange(v ?? '')`.
14. **React Router v6 `useNavigate`** not `useHistory`. Use `<Navigate>` not `<Redirect>`.
15. **`useSearchParams` in React Router v6** does not need a Suspense boundary (unlike Next.js) — but it returns a tuple: `const [searchParams, setSearchParams] = useSearchParams()`.
16. **Never hardcode the API URL** — always read from `import.meta.env.VITE_API_URL` with a localhost fallback.
17. **Don't add `"type": "module"` to frontend package.json** — Vite handles ESM automatically. Only add it to `backend/package.json` if using ESM imports with `.js` extensions.
18. **`@monaco-editor/react` requires no additional webpack/vite config** — it handles its own worker setup. Just import and use `<Editor>`.
