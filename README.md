# Finance Access Management System

A full-stack role-based access control (RBAC) application with:

- Node.js + Express + MongoDB backend
- React + Vite frontend
- JWT authentication (access + refresh)
- Role-based page and API authorization (viewer, analyst, admin)

## Monorepo Structure

- `backend/` Express API, MongoDB models, auth/role middleware
- `frontend/` React app with protected routes and role-aware UI

## Features

- User registration, login, token refresh, logout, profile endpoint
- Dashboard for viewer, analyst, and admin roles
- Records management for analyst/admin with admin-only create/update/delete
- Users management for admin
- Auto admin seeding on server start when seed env values are present

## Screenshots

All project screenshots are stored in the `images/` folder.

### 1. Admin Dashboard

![Admin Dashboard](images/admin1.png)

### 2. Admin Records Management

![Admin Records](images/adminRecords.png)

### 3. Admin Users: Activate/Deactivate Accounts

![Admin Users Management](images/adminUsers-CanMakeActiveOrInactive.png)

### 4. Access Control View

![Access Given](images/accessGiven.png)

### 5. Inactive Account State

![Account Inactive](images/ShowingAccountInactive.png)

## Tech Stack

### Backend

- Express 5
- Mongoose
- JSON Web Token
- bcrypt
- express-validator

### Frontend

- React 19
- Vite
- React Router
- Zustand
- Axios

## Prerequisites

- Node.js 18+
- MongoDB connection string

## Environment Variables

Create these files:

- `backend/.env`
- `frontend/.env`

### backend/.env

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=finance_access
DB_RETRY_COUNT=3
DB_RETRY_DELAY_MS=2000

JWT_ACCESS_SECRET=replace_with_strong_access_secret
JWT_REFRESH_SECRET=replace_with_strong_refresh_secret
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

BCRYPT_SALT_ROUNDS=12
DASHBOARD_CACHE_TTL_SECONDS=60

CLIENT_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173

SEED_ADMIN_NAME=Admin User
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=Admin@123
```

### frontend/.env

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Run Locally

Install dependencies:

```bash
cd backend
npm install
cd ../frontend
npm install
```

Start backend:

```bash
cd backend
npm run dev
```

Start frontend:

```bash
cd frontend
npm run dev
```

Frontend default URL: http://localhost:5173  
Backend health check: http://localhost:5000/api/health

## API Route Groups

- `/api/auth` register, login, refresh, logout, me
- `/api/access` access metadata
- `/api/dashboard` dashboard data
- `/api/records` records CRUD (role protected)
- `/api/users` user management (admin)

## Production Build

Build frontend:

```bash
cd frontend
npm run build
```

Start backend in production mode:

```bash
cd backend
npm start
```

## Notes

- `.env` files are ignored by git via root `.gitignore`.
- Keep JWT secrets private and strong in production.
