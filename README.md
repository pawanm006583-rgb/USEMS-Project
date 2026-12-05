
<div align="center">

<img src="https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800&h=400&fit=crop&auto=format" width="100%">

# 🏆 USEMS

### UNIVERSITY SPORTS EVENT MANAGEMENT SYSTEM

**ONE PLATFORM. EVERY SPORT. EVERY VICTORY.**

A full-stack university sports management platform designed to simplify event organization, student registrations, team management, match scheduling and results.

<br>

![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-API-black?style=for-the-badge&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Build-646CFF?style=for-the-badge&logo=vite&logoColor=white)

[Overview](#-overview) • [Features](#-features) • [Architecture](#-system-architecture) • [Installation](#-installation) • [Deployment](#-deployment)

</div>

---

## 🏟️ Overview

**USEMS (University Sports Event Management System)** is a web-based application that brings university sports activities into one centralized platform.

Universities organize multiple sports competitions involving students, coordinators, teams, venues and match schedules. Managing these activities manually through spreadsheets, paper forms and messaging applications can become complicated.

USEMS aims to simplify this process through a centralized digital system where students can participate in sports events and authorized coordinators can manage the complete event workflow.

### 🎯 Project Objectives

- Digitize university sports event management.
- Simplify student registration for competitions.
- Organize teams and participants.
- Manage match schedules and venues.
- Maintain match scores and competition results.
- Provide centralized event information.
- Improve coordination between students and sports administrators.

## ⚡ Features

### 🎓 Student Portal

- Student registration and login.
- Browse available sports events.
- View event details.
- Register for competitions.
- Track registration status.
- View match schedules.
- Check published results.
- Access event announcements.

### 🧑‍💼 Sports Coordinator Portal

- Create and manage sports events.
- Review student registrations.
- Manage participants.
- Organize teams.
- Schedule matches.
- Allocate sports venues.
- Update match scores.
- Publish competition results.
- Manage event announcements.

### 🛡️ Administrator Portal

- Manage users and roles.
- Monitor sports events.
- Manage platform information.
- View participation summaries.
- Access administrative functionality.

---

## 🥇 Sports & Competition

<div align="center">

<img src="https://images.unsplash.com/photo-1521412644187-c49fa049e84d?w=800&h=400&fit=crop&auto=format" width="100%" alt="Football competition">

</div>

USEMS is designed to support university-level sports competitions such as:

| ⚽ Football | 🏏 Cricket |
|---|---|
| 🏸 Badminton | 🏀 Basketball |
| 🏐 Volleyball | 🏃 Athletics |
| 🎾 Tennis | 🏓 Table Tennis |

*Sports availability depends on the events configured by the university.*

---

## 🔄 How USEMS Works

<div align="center">

```text
             STUDENT / COORDINATOR / ADMIN
                          |
                          ▼
                   REACT FRONTEND
                          |
                          ▼
                    EXPRESS API
                          |
                          ▼
                APPLICATION LOGIC
                          |
                          ▼
                      MONGODB
                          |
                          ▼
               EVENTS & REGISTRATIONS
                          |
                          ▼
                 TEAMS & MATCHES
                          |
                          ▼
                  SCORES & RESULTS
```

</div>

### Event Management Workflow

1. Students log in and explore available competitions.
2. Students register for their selected sports events.
3. Coordinators review registrations.
4. Teams and participants are organized.
5. Match schedules and venues are assigned.
6. Coordinators update scores.
7. Results are published for students.

---

## 🖥️ System Architecture

<div align="center">

```mermaid
flowchart TD
    A[Students / Coordinators / Admin] --> B[React Frontend]
    B --> C[Axios API Requests]
    C --> D[Node.js + Express Backend]
    D --> E[JWT Authentication]
    D --> F[Application Controllers]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Database)]
```

</div>

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface |
| Build Tool | Vite | Development and production builds |
| Styling | Tailwind CSS | Responsive interface |
| Routing | React Router | Application navigation |
| API Communication | Axios | Frontend-backend communication |
| Backend | Node.js | Server runtime |
| Framework | Express.js | REST API |
| Database | MongoDB | Data storage |
| ODM | Mongoose | Database models |
| Authentication | JWT | User authentication |
| Password Security | bcrypt | Password hashing |

---

## 🛠️ Technology Stack

<div align="center">

### Frontend

<img src="https://skillicons.dev/icons?i=react,vite,tailwind,js,html,css" alt="Frontend technologies">

### Backend & Database

<img src="https://skillicons.dev/icons?i=nodejs,express,mongodb" alt="Backend technologies">

### Tools & Deployment

<img src="https://skillicons.dev/icons?i=git,github,vercel" alt="Development tools">

</div>

---

## 📁 Project Structure

```text
USEMS/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── ...
│   │
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   │
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

*The actual directory structure may contain additional files and folders.*

---

## 🚀 Installation

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [MongoDB Atlas](https://www.mongodb.com/atlas) or local MongoDB
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/pawanm006583-rgb/USEMS-Project.git
```

```bash
cd USEMS
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend server:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5001
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the frontend:

```bash
npm run dev
```

Open your browser:

```text
http://localhost:5173
```

### 4. Production Build

```bash
cd frontend
npm run build
```

The production build will be generated inside:

```text
frontend/dist/
```

---

## 🌐 Deployment

USEMS uses the following deployment architecture:

| Component | Hosting Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

### Frontend Environment Variable

Configure this in Vercel:

```env
VITE_API_URL=https://your-backend-domain.onrender.com/api
```

### Backend Environment Variables

Configure these in Render:

```env
PORT=5001
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_production_secret
JWT_EXPIRE=7d
CLIENT_URL=https://your-frontend-domain.vercel.app
NODE_ENV=production
```

**Important:** Use your actual deployment URLs. Never commit `.env` files or expose database credentials and JWT secrets.

---

## 🔐 Security

USEMS uses security mechanisms including:

- JWT-based authentication.
- Password hashing using bcrypt.
- Protected backend routes.
- Role-based access control.
- Environment variable configuration.
- MongoDB database integration.
- CORS configuration.

---

## 🧪 Testing Checklist

- [ ] Student registration works.
- [ ] User login works.
- [ ] Invalid credentials are rejected.
- [ ] Students can browse sports events.
- [ ] Students can register for competitions.
- [ ] Registration status is displayed correctly.
- [ ] Coordinators can create events.
- [ ] Coordinators can manage participants.
- [ ] Teams can be managed.
- [ ] Match schedules are displayed.
- [ ] Scores and results can be updated.
- [ ] Students can view published results.
- [ ] Role-based access is enforced.
- [ ] Production frontend communicates with backend.

---

## 🚀 Future Enhancements

Potential future improvements include:

- Live match score updates.
- Automated tournament fixture generation.
- QR-based participant attendance.
- Email and push notifications.
- Advanced sports analytics.
- Exportable participation reports.
- Dedicated mobile application.

---

## 🤝 Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Commit your changes.
4. Push your branch.
5. Submit a Pull Request.

```bash
git checkout -b feature/new-feature
git add .
git commit -m "Add new feature"
git push origin feature/new-feature
```

---

<div align="center">

<img src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200&h=400&fit=crop&auto=format" width="100%" alt="Athletics competition">

# 🏆 DISCOVER. REGISTER. COMPETE. CELEBRATE.

### University Sports Event Management System

**Built with ❤️ for university sports management.**

![Made with React](https://img.shields.io/badge/Made%20with-React-61DAFB?style=flat-square&logo=react)
![Powered by Node](https://img.shields.io/badge/Powered%20by-Node.js-339933?style=flat-square&logo=node.js)
![Database MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?style=flat-square&logo=mongodb)

</div>
