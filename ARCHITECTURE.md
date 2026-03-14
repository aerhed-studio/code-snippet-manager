# SnipVault — Architecture

## 1. Project Structure

```
code-snippet-manager/
├── backend/                          # Node.js + Express + TypeScript API
│   ├── prisma/
│   │   └── schema.prisma             # [CREATED] PostgreSQL schema (5 models)
│   ├── src/
│   │   ├── types/
│   │   │   └── index.ts              # [CREATED] All TS interfaces + Express augmentation
│   │   ├── lib/
│   │   │   ├── constants.ts          # [CREATED] JWT config, Redis keys, error messages
│   │   │   ├── prisma.ts             # Prisma client singleton
│   │   │   ├── redis.ts              # ioredis client singleton
│   │   │   ├── jwt.ts                # sign / verify / decode helpers
│   │   │   ├── bcrypt.ts             # hashPassword / comparePassword
│   │   │   ├── email.ts              # sendPasswordReset (SendGrid)
│   │   │   └── utils.ts              # generateToken, paginate, sanitize
│   │   ├── middleware/
│   │   │   ├── auth.ts               # requireAuth — verifies JWT, attaches req.user
│   │   │   ├── errorHandler.ts       # Global Express error handler
│   │   │   └── validate.ts           # Zod schema validation factory
│   │   ├── routes/
│   │   │   ├── auth.ts               # POST /register /login /logout /forgot-password /reset-password
│   │   │   ├── snippets.ts           # CRUD + search  GET/POST /snippets  GET/PATCH/DELETE /snippets/:id
│   │   │   ├── folders.ts            # CRUD  GET/POST /folders  GET/PATCH/DELETE /folders/:id
│   │   │   ├── users.ts              # GET/PATCH /users/me  PATCH /users/me/password
│   │   │   └── share.ts              # POST /snippets/:id/share  GET /share/:token
│   │   ├── services/
│   │   │   ├── auth.service.ts       # register, login, forgotPassword, resetPassword logic
│   │   │   ├── snippet.service.ts    # CRUD + full-text search + cache invalidation
│   │   │   ├── folder.service.ts     # CRUD + nested folder tree assembly
│   │   │   └── share.service.ts      # token generation, lookup, expiry check
│   │   └── index.ts                  # Express bootstrap: middleware → routes → error handler
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/                         # React 18 + TypeScript + Vite SPA
│   ├── public/
│   │   └── favicon.ico
│   ├── src/
│   │   ├── types/
│   │   │   └── index.ts              # [CREATED] All TS interfaces + component prop types
│   │   ├── lib/
│   │   │   ├── constants.ts          # [CREATED] Routes, languages, query keys, Monaco map
│   │   │   ├── api.ts                # Axios instance + typed API call wrappers
│   │   │   └── utils.ts              # formatDate, cn (classnames), truncate, languageColor
│   │   ├── store/
│   │   │   └── authStore.ts          # Zustand store: user, token, setAuth, clearAuth
│   │   ├── hooks/
│   │   │   ├── useAuth.ts            # login/register/logout mutations + redirect
│   │   │   ├── useSnippets.ts        # TanStack Query: list, detail, create, update, delete
│   │   │   └── useFolders.ts         # TanStack Query: list, create, update, delete
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── Button.tsx        # variant=primary|secondary|ghost|danger, loading spinner
│   │   │   │   ├── Input.tsx         # label + error message wrapper
│   │   │   │   ├── Modal.tsx         # Portal-based modal with backdrop
│   │   │   │   ├── Badge.tsx         # Language / tag badges
│   │   │   │   └── Select.tsx        # Styled <select> with label + error
│   │   │   ├── layout/
│   │   │   │   ├── Layout.tsx        # Root shell: Navbar + Sidebar + <Outlet />
│   │   │   │   ├── Navbar.tsx        # Top bar: logo, search input, user menu
│   │   │   │   └── Sidebar.tsx       # Left panel: All Snippets + FolderTree
│   │   │   ├── snippets/
│   │   │   │   ├── SnippetCard.tsx   # Title, language badge, tags, action menu
│   │   │   │   ├── SnippetList.tsx   # Grid of SnippetCards + empty state
│   │   │   │   ├── SnippetEditor.tsx # Monaco Editor wrapper (controlled)
│   │   │   │   └── SnippetViewer.tsx # react-syntax-highlighter read-only view
│   │   │   └── folders/
│   │   │       ├── FolderTree.tsx    # Recursive tree from root folders
│   │   │       └── FolderItem.tsx    # Single row: icon, name, context menu
│   │   ├── pages/
│   │   │   ├── Auth/
│   │   │   │   ├── Login.tsx         # Email + password form
│   │   │   │   ├── Register.tsx      # Name + email + password form
│   │   │   │   └── ForgotPassword.tsx # Email form → sends reset link
│   │   │   ├── Dashboard.tsx         # SnippetList + search/filter controls
│   │   │   ├── SnippetDetail.tsx     # Full viewer + share/edit/delete actions
│   │   │   ├── NewSnippet.tsx        # Create form with Monaco editor
│   │   │   ├── EditSnippet.tsx       # Pre-populated edit form
│   │   │   ├── SharedSnippet.tsx     # Public read-only view (no auth required)
│   │   │   └── Settings.tsx          # Profile update + change password
│   │   ├── App.tsx                   # React Router v6 route tree
│   │   └── main.tsx                  # Vite entry: QueryClientProvider + router
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── .env.example
│
├── nginx/
│   └── nginx.conf                    # Reverse proxy: /api → :3000, / → frontend static
│
├── docker-compose.yml                # postgres + redis + backend + frontend + nginx
└── README.md
```

---

## 2. Key Directory Descriptions

| Directory | Purpose |
|-----------|---------|
| `backend/src/lib` | Singleton clients (Prisma, Redis) and pure utility functions — no Express dependencies |
| `backend/src/middleware` | Express middleware: auth guard, Zod validation factory, global error handler |
| `backend/src/services` | Business logic layer — all Prisma queries live here; routes are thin controllers |
| `backend/src/routes` | Express routers — validate input, call service, return response |
| `frontend/src/store` | Zustand global state — only auth user/token; all server state via React Query |
| `frontend/src/hooks` | Custom hooks wrapping TanStack Query mutations/queries with typed API calls |
| `frontend/src/components/ui` | Unstyled-style primitives built with Tailwind; no external component library |
| `frontend/src/pages` | Route-level components; each page composes hooks + components |

---

## 3. Main Data Flow

```
Browser                  Frontend (Vite/React)          Backend (Express)          Database
  │                              │                             │                       │
  │──── GET /snippets ──────────>│                             │                       │
  │                   useSnippets│                             │                       │
  │                   (React Q.) │──── GET /api/snippets ─────>│                       │
  │                              │    (Authorization: Bearer)  │── requireAuth ────────│
  │                              │                             │   verifyJWT(token)    │
  │                              │                             │── snippet.service ───>│
  │                              │                             │   prisma.snippet.     │
  │                              │                             │   findMany(userId)    │
  │                              │                      ───── Redis cache hit? ───────│
  │                              │                             │                       │
  │                              │<── { data, total, page } ──│                       │
  │<─── render SnippetList ──────│                             │                       │
  │                              │                             │                       │
  │──── POST /snippets/new ─────>│                             │                       │
  │  (NewSnippet page form)      │──── POST /api/snippets ────>│                       │
  │                              │    body: CreateSnippetReq   │── Zod validate ───────│
  │                              │                             │── snippet.service ───>│
  │                              │                             │   prisma.snippet.     │
  │                              │                             │   create(...)         │
  │                              │                             │   + cache bust        │
  │                              │<── 201 { snippet } ────────│                       │
  │<─── navigate /snippets/:id ──│                             │                       │
  │                              │                             │                       │
  │──── GET /share/:token ──────>│ (SharedSnippet — no auth)  │                       │
  │                              │──── GET /api/share/:token ─>│                       │
  │                              │                             │── share.service ─────>│
  │                              │                             │   check expiry        │
  │                              │<── { snippet (public) } ───│                       │
  │<─── render SnippetViewer ────│                             │                       │
```

---

## 4. Key Design Decisions

### Separation of frontend and backend
Two independent packages under `frontend/` and `backend/`. They share no node_modules or build pipeline — this matches the Docker container model where each runs in its own service.

### Thin routes, fat services
Route handlers only validate input (Zod) and call one service method. All Prisma queries, cache logic, and business rules live in `services/`. This makes services testable in isolation.

### Redis as an opt-in cache
The backend gracefully handles Redis connection errors — if Redis is unavailable, every request falls through to Postgres. This prevents Redis from becoming a single point of failure for reads.

### JWT in Authorization header (not cookies)
Tokens are stored in `localStorage` and sent as `Authorization: Bearer <token>`. Simpler to implement and works cleanly with the Nginx reverse proxy setup.

### Monaco Editor via npm
`@monaco-editor/react` is installed as an npm package, not loaded from CDN. This avoids CSP issues and works offline. The editor is lazily loaded (React.lazy) to keep initial bundle size small.

### Share tokens are random, not JWTs
Share tokens are 32 random bytes (hex), stored in the `share_tokens` table with an optional expiry. This allows revocation (delete the row) which JWTs don't support.

### Full-text search via PostgreSQL
Snippet search uses Prisma's `contains` filter with `mode: 'insensitive'` across title, content, and tags. This avoids the operational complexity of Elasticsearch for MVP scale. Can be upgraded to `@@fulltext` or a search service later.

---

```
FACTORY_CONFIG
type: web
install_cmd: cd backend && npm install && cd ../frontend && npm install
build_check: cd backend && npx tsc --noEmit && cd ../frontend && npx tsc --noEmit && npm run build
core_dirs: backend/src/services,backend/src/routes,backend/src/middleware,backend/src/lib
interface_dirs: frontend/src/pages,frontend/src/components
deployable: true
deploy_target: manual
END_FACTORY_CONFIG
```

```
GENERATION_PASSES
PASS: be-foundation
FILES: backend/package.json, backend/tsconfig.json, backend/.env.example, backend/src/lib/prisma.ts, backend/src/lib/redis.ts, backend/src/lib/utils.ts
END_PASS

PASS: be-auth-lib
FILES: backend/src/lib/jwt.ts, backend/src/lib/bcrypt.ts, backend/src/lib/email.ts, backend/src/middleware/errorHandler.ts, backend/src/middleware/validate.ts, backend/src/middleware/auth.ts
END_PASS

PASS: be-services
FILES: backend/src/services/auth.service.ts, backend/src/services/snippet.service.ts, backend/src/services/folder.service.ts, backend/src/services/share.service.ts
END_PASS

PASS: be-routes
FILES: backend/src/routes/auth.ts, backend/src/routes/snippets.ts, backend/src/routes/folders.ts, backend/src/routes/users.ts, backend/src/routes/share.ts
END_PASS

PASS: be-entry
FILES: backend/src/index.ts
END_PASS

PASS: fe-foundation
FILES: frontend/package.json, frontend/tsconfig.json, frontend/vite.config.ts, frontend/tailwind.config.js, frontend/postcss.config.js, frontend/index.html, frontend/.env.example
END_PASS

PASS: fe-core
FILES: frontend/src/lib/api.ts, frontend/src/lib/utils.ts, frontend/src/store/authStore.ts
END_PASS

PASS: fe-hooks
FILES: frontend/src/hooks/useAuth.ts, frontend/src/hooks/useSnippets.ts, frontend/src/hooks/useFolders.ts
END_PASS

PASS: fe-ui-components
FILES: frontend/src/components/ui/Button.tsx, frontend/src/components/ui/Input.tsx, frontend/src/components/ui/Modal.tsx, frontend/src/components/ui/Badge.tsx, frontend/src/components/ui/Select.tsx
END_PASS

PASS: fe-layout
FILES: frontend/src/components/layout/Layout.tsx, frontend/src/components/layout/Navbar.tsx, frontend/src/components/layout/Sidebar.tsx, frontend/src/components/folders/FolderItem.tsx, frontend/src/components/folders/FolderTree.tsx
END_PASS

PASS: fe-snippet-components
FILES: frontend/src/components/snippets/SnippetCard.tsx, frontend/src/components/snippets/SnippetList.tsx, frontend/src/components/snippets/SnippetEditor.tsx, frontend/src/components/snippets/SnippetViewer.tsx
END_PASS

PASS: fe-auth-pages
FILES: frontend/src/pages/Auth/Login.tsx, frontend/src/pages/Auth/Register.tsx, frontend/src/pages/Auth/ForgotPassword.tsx
END_PASS

PASS: fe-main-pages
FILES: frontend/src/pages/Dashboard.tsx, frontend/src/pages/SnippetDetail.tsx, frontend/src/pages/NewSnippet.tsx, frontend/src/pages/EditSnippet.tsx, frontend/src/pages/SharedSnippet.tsx, frontend/src/pages/Settings.tsx
END_PASS

PASS: fe-app
FILES: frontend/src/App.tsx, frontend/src/main.tsx
END_PASS

PASS: infra
FILES: docker-compose.yml, nginx/nginx.conf, README.md
END_PASS
END_GENERATION_PASSES
```
