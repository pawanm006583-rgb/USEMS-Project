# USEMS — University Sports Event Management System

A full-stack University Sports Event Management System built with React.js, Tailwind CSS, Node.js, Express.js, and MongoDB. Designed for university athletics departments to manage sports tournaments, student athlete registrations, team rosters, venue scheduling, match results, analytics, and role-based workflows.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS v4, React Router DOM, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `dotenv`, `morgan`

## Project Structure

```
USEMS Project/
  backend/
    config/         # MongoDB connection
    controllers/    # Route handlers & business logic
    middleware/     # JWT auth, RBAC, validation, error handling
    models/         # Mongoose schemas & indexes
    routes/         # Express REST API routes
    scripts/        # Database seed script
    utils/          # Activity logging & notification helpers
    server.js       # Express entry point
  frontend/
    src/
      components/   # Reusable UI components & route guards
      context/      # AuthContext & ToastContext
      layouts/      # PublicLayout & DashboardLayout
      pages/        # Public, Student, Coordinator, and Admin pages
      services/     # Axios client with JWT interceptors
      utils/        # Date formatters & status styles
      App.jsx       # Route definitions
      main.jsx      # React entry point
  README.md
```

## Prerequisites

- Node.js v18+ (tested on v22.19.0)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

## Installation & Setup

### 1. Backend Setup

```bash
cd backend
npm install
```

Configure `backend/.env` (a `.env.example` template is provided):

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/usems_db
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 2. Seed Demonstration Data

Populate MongoDB with sample administrators, coordinators, 16 students, 8 sports categories, 6 venues, 9 events, 6 teams, registrations, matches, announcements, and notifications:

```bash
cd backend
npm run seed
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Configure `frontend/.env` (a `.env.example` template is provided):

```env
VITE_API_URL=http://localhost:5001/api
```

## Running the Application

Start the backend server (port 5001):

```bash
cd backend
npm run dev
```

Start the frontend development server (port 5173):

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

## Demo Accounts (Seeded)

All seeded accounts use the password: `Password@123`

- **Administrator:** `admin@usems.edu`
- **Event Coordinator:** `coordinator1@usems.edu` (also `coordinator2@usems.edu`, `coordinator3@usems.edu`)
- **Student:** `student1@usems.edu` (through `student16@usems.edu`)

## API Endpoint Overview

- `POST /api/auth/register` — Register a new student account
- `POST /api/auth/login` — Authenticate user and issue JWT
- `GET /api/auth/me` — Get current authenticated user
- `PUT /api/auth/profile` & `PUT /api/auth/password` — Update profile & password
- `GET /api/events` & `GET /api/events/:id` — Public/authenticated event listing & details
- `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id` — Event management (Admin/Coordinator)
- `POST /api/registrations` — Student event registration (validates deadline, capacity, duplicates)
- `PUT /api/registrations/:id/review` — Approve or reject registration with persistent notification
- `GET /api/teams`, `POST /api/teams`, `POST /api/teams/:id/join`, `PUT /api/teams/:id/members/:memberId` — Team & roster management
- `GET /api/venues`, `POST /api/venues`, `PUT /api/venues/:id` — Venue management
- `GET /api/matches`, `POST /api/matches`, `PUT /api/matches/:id` — Match scheduling with venue conflict prevention
- `PUT /api/matches/:id/result`, `GET /api/matches/standings` — Score submission, auto-winner calculation, leaderboards
- `GET /api/announcements`, `POST /api/announcements` — Announcements with bulk notifications
- `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all` — In-app notifications
- `GET /api/analytics/public`, `GET /api/analytics/admin-dashboard`, `GET /api/analytics/reports`, `GET /api/analytics/export-csv`, `GET /api/analytics/logs` — Analytics, CSV export, and audit logs
