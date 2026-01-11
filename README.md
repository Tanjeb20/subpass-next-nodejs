# Task Management System

A full-stack Task Management System where users can sign up, log in, and manage tasks (Create, Read, Update, Delete).

## Tech Stack
- Frontend: Next.js (App Router) + Tailwind CSS + TypeScript
- Backend: Node.js + Express.js + TypeScript
- Database/Auth: Supabase (PostgreSQL + Supabase Auth)
- Security: Supabase Row Level Security (RLS)

## Features
- User Signup and Login with Supabase Auth
- Task CRUD:
  - Create task (title, description, status: Pending/Completed)
  - View all user tasks
  - Update task (title/description/status)
  - Delete task
- Backend validation (prevents empty fields / invalid status)
- RLS policies ensure users can only access their own tasks
- Frontend does not directly access database (only auth). All task operations go through Express API.

## Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
