# Project Manager

Full Stack Project Management System with Web and Mobile apps sharing one backend and database.

## Live URLs
- Web: https://project-manager-web-493m.onrender.com
- Backend API: https://project-manager-vk6w.onrender.com

## Tech Stack
- Web: React (Vite)
- Mobile: React Native (Expo)
- Backend: Node.js, Express
- Database: PostgreSQL (Neon)
- Auth: JWT, bcrypt password hashing

## Setup

### Backend
cd backend
npm install
Create .env with DATABASE_URL, JWT_SECRET, PORT
node index.js

### Web
cd web
npm install
npm run dev

### Mobile
cd mobile
npm install
npx expo start

## Environment Variables
Backend: DATABASE_URL, JWT_SECRET, PORT
Web: VITE_API_URL

## Database Schema
users (id, full_name, email, password, created_at)
projects (id, user_id FK, name, description, status, start_date, end_date, created_at)
tasks (id, project_id FK, user_id FK, name, description, priority, status, due_date, created_at)

ER: One user has many projects. One project has many tasks.

## API Documentation
POST /api/auth/register - Register
POST /api/auth/login - Login
POST /api/auth/logout - Logout
GET /api/auth/me - Current user
GET /api/projects - List projects (search, status filter)
POST /api/projects - Create project
GET /api/projects/:id - Get project
PUT /api/projects/:id - Update project
DELETE /api/projects/:id - Delete project
GET /api/tasks - List tasks (search, status, priority, project_id filter)
POST /api/tasks - Create task
GET /api/tasks/:id - Get task
PUT /api/tasks/:id - Update task
DELETE /api/tasks/:id - Delete task
GET /api/dashboard - Dashboard counts

All project/task/dashboard APIs require Authorization: Bearer <token>