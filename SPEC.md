# SnipVault - Code Snippet Manager SaaS

## Product Overview

**Product Name:** SnipVault  
**One-line Description:** A private-by-default, shareable-by-link code snippet manager for developers to save, organize, and search their personal code snippets.

**Project Type:** Web App (Fullstack)

## Target User and Core Problem

**Target User:** Software developers, programmers, and engineers who write code regularly and need to store, organize, and retrieve code snippets across projects and time.

**Core Problem:** Developers constantly create code snippets while working on projects but struggle to:
- Keep snippets organized across multiple projects and environments
- Find previously written code quickly when needed
- Share specific code solutions with teammates or the community
- Maintain a private collection of useful code patterns without clutter

## Feature List (MVP)

### Authentication & User Management
- User registration and login via email/password
- Password reset functionality
- User profile management (name, email)

### Snippet Management
- Create new code snippets (title, language, code content)
- Edit existing snippets
- Delete snippets
- View snippet details (created/updated timestamps, author)
- Private by default, shareable by link

### Organization & Search
- Organize snippets into folders/categories
- Search snippets by title, content, or tags
- Filter snippets by programming language
- Sort snippets by date created/modified

### Sharing & Collaboration
- Generate shareable links for individual snippets
- View shared snippets without authentication
- No public sharing (only link-based access)

### UI/UX Features
- Clean, distraction-free code editor interface
- Responsive design for desktop and mobile
- Syntax highlighting for common programming languages
- Keyboard shortcuts for common actions

## Recommended Tech Stack

**Frontend:** React.js with TypeScript  
**Backend:** Node.js with Express.js  
**Database:** PostgreSQL (for structured data) + Redis (for caching)  
**Authentication:** JWT tokens with bcrypt password hashing  
**Code Editor:** CodeMirror or Monaco Editor (via CDN)  
**Deployment:** Docker containers with Nginx reverse proxy  

### Reasons:
- React + TypeScript provides type safety and component-based architecture
- Node.js/Express offers fast development and good ecosystem support
- PostgreSQL is reliable, scalable, and handles complex relationships well
- Redis provides fast caching for search results and user sessions
- JWT tokens are lightweight and work well with SPA architectures
- CDN-hosted code editor reduces bundle size and improves performance

## Main Modules/System Areas

1. **Authentication Module**
   - User registration/login/logout
   - Password reset flow
   - JWT token management

2. **User Profile Module**
   - User data management
   - Preferences storage

3. **Snippet Module**
   - CRUD operations for snippets
   - Folder/category management
   - Search and filtering functionality

4. **Sharing Module**
   - Share link generation
   - Public snippet viewing

5. **UI/UX Module**
   - Editor component
   - Layout and navigation
   - Responsive design components

6. **API Gateway Module**
   - RESTful API endpoints
   - Request validation
   - Error handling

## Data Model

### Users Table
- id (UUID, primary key)
- email (string, unique, not null)
- password_hash (string, not null)
- name (string)
- created_at (timestamp)
- updated_at (timestamp)

### Snippets Table
- id (UUID, primary key)
- user_id (UUID, foreign key to Users)
- title (string, not null)
- language (string, not null)
- content (text, not null)
- is_private (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

### Folders Table
- id (UUID, primary key)
- user_id (UUID, foreign key to Users)
- name (string, not null)
- parent_folder_id (UUID, foreign key to Folders, nullable)
- created_at (timestamp)

### Snippet_Folders Table (Many-to-Many)
- snippet_id (UUID, foreign key to Snippets)
- folder_id (UUID, foreign key to Folders)

### Share_Tokens Table
- id (UUID, primary key)
- snippet_id (UUID, foreign key to Snippets)
- token (string, unique)
- expires_at (timestamp)
- created_at (timestamp)

## External Services/APIs

- **Code Editor:** CDN-hosted Monaco Editor or CodeMirror
- **Email Service:** SendGrid or AWS SES for password reset emails
- **Analytics:** Optional Google Analytics (can be disabled)
- **CDN:** For static assets and editor libraries

## Step-by-Step Build Order

1. **Setup Project Structure**
   - Initialize React frontend with TypeScript
   - Setup Node.js/Express backend
   - Configure database connections
   - Set up authentication scaffolding

2. **User Authentication System**
   - Implement user registration/login
   - Create JWT token handling
   - Add password hashing and validation
   - Setup session management

3. **Database Schema Implementation**
   - Create Users table
   - Create Snippets table
   - Create Folders table
   - Create Join tables for relationships

4. **Core Snippet Functionality**
   - Create snippet creation form
   - Implement snippet listing and detail views
   - Add edit/delete functionality
   - Implement folder organization

5. **Search & Filter System**
   - Implement full-text search across snippets
   - Add language filtering
   - Create search UI components

6. **Sharing System**
   - Generate share tokens for snippets
   - Create public view endpoint
   - Implement token expiration logic

7. **UI/UX Polish**
   - Integrate code editor component
   - Add syntax highlighting
   - Implement responsive design
   - Add keyboard shortcuts

8. **Testing & Deployment Setup**
   - Write unit and integration tests
   - Configure CI/CD pipeline
   - Set up deployment scripts
   - Test all user flows

## DEPLOYMENT

**Deployment Type:** Fullstack (Frontend + Backend)  
**Build Command:** 
```bash
# Frontend build
cd frontend && npm run build

# Backend build (if needed)
cd backend && npm run build
```

**Output Directory:** 
- Frontend: `frontend/build/`
- Backend: `backend/dist/` or `backend/` (Node.js app)

**Required Environment Variables:**
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `REDIS_URL` - Redis connection URL
- `SENDGRID_API_KEY` - For password reset emails (optional)
- `NODE_ENV` - "production" or "development"
- `PORT` - Server port (default 3000)

**Deployment Configuration:**
- Docker containers for both frontend and backend
- Nginx reverse proxy configuration
- PostgreSQL and Redis services in separate containers
- SSL certificate setup via Let's Encrypt
- Automated backup strategy for database

**User Access:**
- Users access via web browser at deployed domain
- No local installation required
- All data stored server-side with automatic backups