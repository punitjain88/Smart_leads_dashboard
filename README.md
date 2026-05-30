# Smart Leads Dashboard

A production-ready MERN stack Lead Management Dashboard with JWT authentication, role-based access control, advanced filtering, pagination, and CSV export.

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, TypeScript, Tailwind CSS  |
| Backend  | Node.js, Express, TypeScript        |
| Database | MongoDB, Mongoose                   |
| Auth     | JWT + bcrypt                        |
| DevOps   | Docker, Docker Compose              |

## Features

- **Authentication** — Register, login, JWT tokens, protected routes
- **RBAC** — Admin (full access) and Sales (no delete) roles
- **Lead CRUD** — Create, read, update, delete leads
- **Advanced Filtering** — Filter by status, source; search by name/email; sort latest/oldest
- **Pagination** — Backend pagination (10 records/page) with metadata
- **Debounced Search** — 400ms debounce on search input
- **CSV Export** — Export filtered leads as CSV
- **Dark Mode** — Toggle light/dark theme
- **Responsive UI** — Mobile-friendly dashboard with loading, empty, and error states

## Project Structure

```
AT_PROJECT/
├── backend/
│   ├── src/
│   │   ├── config/          # Database & env config
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/       # Auth, error handling
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API routes
│   │   ├── scripts/         # Seed script
│   │   ├── types/           # TypeScript interfaces
│   │   ├── utils/           # Helpers (JWT, CSV, pagination)
│   │   ├── validators/      # Request validation
│   │   ├── app.ts
│   │   └── server.ts
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── ui/          # Button, Input, Modal, etc.
│   │   │   ├── layout/      # Navbar, ProtectedRoute
│   │   │   └── leads/       # Lead-specific components
│   │   ├── context/         # Auth & Theme providers
│   │   ├── hooks/           # useDebounce, useLocalStorage
│   │   ├── pages/           # Login, Register, Dashboard, Detail
│   │   ├── services/        # API client (axios)
│   │   └── types/           # TypeScript interfaces
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── API_DOCUMENTATION.md
└── README.md
```

## Prerequisites

- Node.js 20+
- MongoDB (local or Docker)
- npm

## Quick Start (Local Development)

### 1. Clone and install

```bash
cd AT_PROJECT

# Backend
cd backend
cp .env.example .env
npm install

# Frontend
cd ../frontend
cp .env.example .env
npm install
```

### 2. Start MongoDB

Ensure MongoDB is running on `mongodb://localhost:27017`.

### 3. Seed the database (optional)

```bash
cd backend
npm run seed
```

This creates demo accounts:
- **Admin:** admin@smartleads.com / admin123
- **Sales:** sales@smartleads.com / sales123

### 4. Run the servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

## Docker Setup

Run the entire stack with one command:

```bash
docker-compose up --build
```

| Service  | URL                        |
|----------|----------------------------|
| Frontend | http://localhost:3000      |
| Backend  | http://localhost:5000/api  |
| MongoDB  | localhost:27017            |

To seed data inside Docker:

```bash
docker-compose exec backend node dist/scripts/seed.js
```

## Environment Variables

See `.env.example` for all variables:

| Variable       | Description              | Default                          |
|----------------|--------------------------|----------------------------------|
| PORT           | Backend port             | 5000                             |
| MONGODB_URI    | MongoDB connection URI   | mongodb://localhost:27017/smart-leads |
| JWT_SECRET     | JWT signing secret       | (required)                       |
| JWT_EXPIRES_IN | Token expiry             | 7d                               |
| CORS_ORIGIN    | Allowed frontend origin  | http://localhost:5173            |
| VITE_API_URL   | Frontend API base URL    | http://localhost:5000/api        |

## API Documentation

Full API reference: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## Scripts

### Backend
| Command       | Description              |
|---------------|--------------------------|
| `npm run dev` | Start dev server (tsx)   |
| `npm run build` | Compile TypeScript   |
| `npm start`   | Run production build     |
| `npm run seed`| Seed demo data           |

### Frontend
| Command         | Description            |
|-----------------|------------------------|
| `npm run dev`   | Start Vite dev server  |
| `npm run build` | Production build       |
| `npm run preview` | Preview production   |

## License

MIT
