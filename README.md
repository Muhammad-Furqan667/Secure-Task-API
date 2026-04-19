# Task Management API

A secure, RESTful Task Management API built with **Express.js**, **MongoDB**, and **JWT Authentication**. Users can register, log in, and perform full CRUD operations on their own tasks — with strict ownership enforcement ensuring no user can access another's data.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB (via Mongoose) |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcryptjs |
| Environment Config | dotenv |

---

## Project Structure

```
src/
├── config/
│   └── db.js               # MongoDB connection logic
├── controllers/
│   ├── auth.controller.js  # Register & login business logic
│   └── task.controller.js  # CRUD operations for tasks
├── middleware/
│   └── auth.middleware.js  # JWT verification & user attachment
├── models/
│   ├── User.model.js       # User schema with password hashing hook
│   └── Task.model.js       # Task schema with status enum
├── routes/
│   ├── auth.routes.js      # Public auth endpoints
│   └── task.routes.js      # Protected task endpoints
└── app.js                  # Server entry point
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- A MongoDB URI (local or MongoDB Atlas)

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/your-username/task-management-api.git
cd task-management-api
```

**2. Install dependencies**
```bash
npm install
```

**3. Configure environment variables**
```bash
cp .env.example .env
```

Open `.env` and fill in your values:
```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/taskdb
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
```

**4. Start the server**
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server will start on `http://localhost:5000`.

---

## API Reference

### Auth Endpoints (Public)

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "Muhammad Furqan",
  "email": "furqan@example.com",
  "password": "mypassword123"
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "furqan@example.com",
  "password": "mypassword123"
}
```
Returns a `token`. Use it in all subsequent requests.

---

### Task Endpoints (Protected)

All task endpoints require this header:
```
Authorization: Bearer <your_jwt_token>
```

#### Create Task
```
POST /api/tasks
Content-Type: application/json

{
  "title": "Complete project",
  "description": "Finish the task management API",
  "status": "in-progress"
}
```

#### Get My Tasks
```
GET /api/tasks
```

#### Update Task
```
PATCH /api/tasks/:id
Content-Type: application/json

{
  "status": "completed"
}
```

#### Delete Task
```
DELETE /api/tasks/:id
```

---

## Architectural Choices

### Separation of Concerns
The codebase is organized into distinct layers — **routes** handle only URL mapping, **controllers** contain all business logic, **models** define schema and data-access behavior, and **middleware** manages cross-cutting concerns like authentication. This makes each file independently testable and maintainable.

### JWT-Based Stateless Authentication
Rather than session-based auth (which requires server-side storage), JWTs are self-contained and stateless — ideal for scalable REST APIs. The token is signed with a secret key and carries the user's ID, which the `protect` middleware decodes on every protected request.

### Password Security
Passwords are never stored in plaintext. A `pre-save` Mongoose hook intercepts the save operation and hashes the password with `bcryptjs` (salt rounds: 10) before it ever touches the database. This means even if the database is compromised, passwords remain protected.

### Ownership Enforcement
Every task update and delete operation verifies that `task.userId` matches `req.user._id` (extracted from the JWT). This prevents horizontal privilege escalation — a legitimate user with a valid token cannot manipulate another user's tasks.

### Error Handling
All controllers use try/catch with meaningful HTTP status codes: `400` for bad input, `401` for auth failures, `403` for authorization violations, `404` for missing resources, and `500` for unexpected server errors. Invalid MongoDB ObjectId formats are caught via `CastError` and returned as `400` rather than crashing.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Port the server listens on (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWTs (keep this private!) |
| `JWT_EXPIRES_IN` | JWT expiry duration (e.g., `7d`, `24h`) |
