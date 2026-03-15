# SnipVault - Code Snippet Manager SaaS

A private-by-default, shareable-by-link code snippet manager for developers to save, organize, and search their personal code snippets.

## Features

- **Secure & Private**: All snippets are private by default
- **Easy Sharing**: Generate shareable links for individual snippets
- **Organize**: Create folders to categorize your snippets
- **Search**: Full-text search across titles, content, and tags
- **Syntax Highlighting**: Code editor with syntax highlighting
- **Responsive UI**: Works on desktop and mobile devices

## Tech Stack

### Backend
- Node.js + Express.js
- PostgreSQL (Prisma ORM)
- Redis (caching)
- JWT authentication
- bcrypt password hashing
- SendGrid for email notifications

### Frontend
- React.js with TypeScript
- Vite build tool
- Tailwind CSS
- Monaco Editor for code editing
- TanStack Query for data fetching
- Zustand for state management

## Architecture Overview

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Browser   │    │   Nginx     │    │   Docker    │
│             │───▶│  Reverse    │───▶│  Containers │
│             │    │  Proxy      │    │             │
└─────────────┘    └─────────────┘    └─────────────┘
                                          ▲
                                          │
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Frontend  │    │   Backend   │    │  Services   │
│ (React)     │    │ (Node.js)   │    │             │
│             │    │             │    │ - PostgreSQL│
│             │    │             │    │ - Redis     │
└─────────────┘    └─────────────┘    └─────────────┘
```

## Quick Start

### Prerequisites
- Docker and Docker Compose installed

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd snipvault
   ```

2. **Start the application**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - Frontend: [http://localhost](http://localhost)
   - Backend API: [http://localhost/api](http://localhost/api)

### Development

1. **Start development servers separately**
   ```bash
   # Terminal 1 - Backend
   cd backend && npm run dev
   
   # Terminal 2 - Frontend  
   cd frontend && npm run dev
   ```

2. **Database Migrations**
   ```bash
   cd backend
   npx prisma migrate dev --name init
   ```

## Project Structure

```
snipvault/
├── backend/           # Node.js + Express API
│   ├── src/
│   │   ├── lib/       # Shared libraries
│   │   ├── middleware/ # Express middleware
│   │   ├── routes/    # API routes
│   │   ├── services/  # Business logic
│   │   └── types/     # TypeScript types
│   ├── prisma/        # Prisma schema and migrations
│   └── Dockerfile     # Backend container image
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── components/ # UI components
│   │   ├── hooks/      # Custom React hooks
│   │   ├── lib/        # Shared libraries
│   │   ├── store/      # Zustand stores
│   │   └── types/      # TypeScript types
│   └── Dockerfile     # Frontend container image
├── nginx/             # Nginx configuration
├── docker-compose.yml # Docker orchestration
└── README.md          # This file
```

## Environment Variables

### Backend (.env)
```bash
DATABASE_URL=postgresql://snipvault:snipvault@db:5432/snipvault
JWT_SECRET=supersecretjwtkeyforproductionuseonly
REDIS_URL=redis://redis:6379
SENDGRID_API_KEY=your-sendgrid-api-key-here
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```bash
VITE_API_URL=http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Snippets
- `GET /api/snippets` - List snippets
- `POST /api/snippets` - Create snippet
- `GET /api/snippets/:id` - Get snippet
- `PATCH /api/snippets/:id` - Update snippet
- `DELETE /api/snippets/:id` - Delete snippet

### Folders
- `GET /api/folders` - List folders
- `POST /api/folders` - Create folder
- `PATCH /api/folders/:id` - Update folder
- `DELETE /api/folders/:id` - Delete folder

### Users
- `GET /api/users/me` - Get current user profile
- `PATCH /api/users/me` - Update profile
- `PATCH /api/users/me/password` - Change password

## Deployment

### Production Setup
1. Set environment variables in production
2. Use SSL certificates for HTTPS
3. Configure proper firewall rules
4. Set up automated backups

### Scaling
The application is designed to be containerized and can be scaled horizontally:
- Multiple backend containers
- Load balancing with Nginx
- Database read replicas (if needed)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a pull request

## License

MIT License

## Support

For support, please open an issue on GitHub or contact the maintainers.