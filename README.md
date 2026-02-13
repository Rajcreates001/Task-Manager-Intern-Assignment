# Backend Developer Intern – Assignment

REST API with **Authentication**, **Role-Based Access**, and **Task CRUD**, plus a React frontend to test the APIs.

---

## Quick Start

### Prerequisites

- **Node.js** 18+
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGODB_URI, JWT_SECRET
npm install
npm run dev
```

- API: **http://localhost:5000**
- Swagger docs: **http://localhost:5000/api-docs**

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

- UI: **http://localhost:5173** (or the port Vite shows)

### 3. Create an admin user (optional)

```bash
cd backend
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=admin123 npm run seed
```

---

## API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | No | Register (name, email, password) |
| POST | `/api/v1/auth/login` | No | Login (email, password) → JWT |
| GET | `/api/v1/auth/me` | Yes | Current user |
| GET | `/api/v1/tasks` | Yes | List tasks (user: own, admin: all) |
| POST | `/api/v1/tasks` | Yes | Create task |
| GET | `/api/v1/tasks/:id` | Yes | Get one task |
| PUT | `/api/v1/tasks/:id` | Yes | Update task |
| DELETE | `/api/v1/tasks/:id` | Yes | Delete task |

- **Versioning:** All APIs under `/api/v1/`.
- **Auth:** Send header `Authorization: Bearer <token>` for protected routes.
- **Roles:** `user` (own tasks only), `admin` (all tasks).

---

## API Documentation

- **Swagger UI:** [http://localhost:5000/api-docs](http://localhost:5000/api-docs) (when backend is running).
- **Postman:** Import `backend/postman_collection.json`. Use **Login** to get a token; it’s saved to collection variable `token` for protected requests.

---

## Database Schema (MongoDB)

- **users:** `name`, `email` (unique), `password` (hashed), `role` (`user` \| `admin`), `createdAt`, `updatedAt`
- **tasks:** `title`, `completed`, `createdBy` (ref User), `createdAt`, `updatedAt`

Indexes: `users.email` (unique), `tasks.createdBy`, `tasks.createdAt`.

---

## Security & Validation

- **Passwords:** bcrypt (12 rounds).
- **JWT:** HTTP-only usage from frontend; expiry via `JWT_EXPIRES_IN`.
- **Validation:** express-validator on register, login, and task create/update.
- **Input:** Trimmed and length limits on strings; MongoDB injection avoided via Mongoose.

---

## Scalability Note

- **Modular structure:** Routes, controllers, models, and middleware are separated so new modules (e.g. `products`, `orders`) can be added without touching existing code.
- **API versioning:** `/api/v1/` allows future v2 without breaking clients.
- **Database:** Mongoose indexes on `createdBy` and `createdAt` support efficient listing and filtering. For very high read load, consider read replicas or MongoDB Atlas scaling.
- **Caching (optional):** Add Redis in front of `GET /tasks` and invalidate on create/update/delete to reduce DB load.
- **Deployment:** Backend includes a `Dockerfile`; can be run behind a reverse proxy (e.g. Nginx) with HTTPS and optionally a process manager (e.g. PM2) or container orchestration (e.g. Kubernetes) for horizontal scaling and load balancing.

---

## Project Structure

```
backend/
  server.js           # Entry, DB connect, listen
  src/
    app.js            # Express app, CORS, morgan, Swagger, routes, error handler
    config/db.js      # MongoDB connect
    models/           # User, Task
    controllers/      # authController, taskController
    routes/           # auth, tasks, index (mounts /api/v1)
    middleware/      # auth (JWT + authorize), validate, errorHandler
    docs/swagger.js   # OpenAPI JSDoc
  postman_collection.json
  Dockerfile
  .env.example

frontend/
  src/
    App.jsx           # Register, Login, Dashboard, Task CRUD
    App.css, index.css
  # React + Vite, axios
```

---

## Deliverables Checklist

- [x] Backend on GitHub with README
- [x] Auth APIs (register, login) + JWT + RBAC
- [x] Task CRUD APIs with versioning, validation, error handling
- [x] Basic frontend: register, login, protected dashboard, CRUD, error/success messages
- [x] API documentation (Swagger + Postman collection)
- [x] Short scalability note (above)
