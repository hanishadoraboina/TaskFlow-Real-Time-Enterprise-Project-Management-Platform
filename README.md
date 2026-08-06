# TaskFlow — Modern Collaborative Kanban Board (Trello Clone)

TaskFlow is a professional, modern, and collaborative project management application styled after Trello. It features workspaces, drag-and-drop boards, card labels, checklist subtasks, activity timelines, notifications, real-time collaboration with live mouse cursor tracking, file attachments, rich text editing, dark mode, keyboard shortcuts, deletion rollback, board templates, and customizable card covers.

---

## 🚀 Tech Stack

### Frontend
- **React 19** + **Vite**
- **Vanilla Tailwind CSS v4** (rich aesthetics, glassmorphism, responsive grids, and micro-animations)
- **Axios** (API communications)
- **@hello-pangea/dnd** (butter-smooth drag and drop)
- **Socket.IO Client** (real-time cursors, card movements & live updates)
- **Recharts** (dashboard statistics and performance charts)

### Backend
- **Python Flask** (Clean MVC architecture)
- **Flask-SocketIO** (WebSocket event server for real-time collaboration)
- **SQLAlchemy ORM** (MySQL & SQLite database manager)
- **Flask-JWT-Extended** (secure JSON Web Token authentication)
- **Flask-CORS** (cross-origin request management)
- **Flask-Migrate** (database migrations manager)
- **Gunicorn + Eventlet** (Production WSGI server)

---

## 📁 Project Architecture

```text
trello/
├── client/                     # React Frontend App (Vite)
│   ├── public/                 # Static assets & SPA routing (_redirects)
│   ├── src/
│   │   ├── components/         # Reusable Board, Checklist, Attachments, Comments, & UI elements
│   │   ├── context/            # AuthContext (JWT verification)
│   │   ├── layouts/            # DashboardLayout wrapper
│   │   ├── pages/              # LandingPage, LoginPage, RegisterPage, DashboardPage, BoardDetailsPage
│   │   ├── services/           # API services wrapper (api.js, boardService.js, taskService.js)
│   │   └── utils/              # Deployment URL helpers (url.js)
│   ├── Dockerfile              # Nginx multi-stage build Docker container
│   ├── vercel.json             # Vercel SPA routing rewrite rules
│   └── package.json
│
├── server/                     # Flask Backend API & SocketIO
│   ├── controllers/            # Request handlers (auth, workspace, board, list, task, comment)
│   ├── models/                 # SQLAlchemy schemas (User, Workspace, Board, List, Task, Comment, Activity)
│   ├── routes/                 # Blueprint routes
│   ├── services/               # Business logic core
│   ├── tests/                  # Automated unittest suite
│   ├── app.py                  # Application factory
│   ├── wsgi.py                 # Production WSGI entry point
│   ├── sockets.py              # Real-time WebSocket event handler
│   ├── Procfile                # Heroku/Render production process manager
│   ├── Dockerfile              # Python + Gunicorn Eventlet container
│   └── requirements.txt
│
├── docker-compose.yml          # One-command orchestration (MySQL + Backend + Frontend)
├── render.yaml                 # One-click Render.com deployment blueprint
└── README.md
```

---

## 🛠️ Local Development & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- MySQL Server (optional if using `USE_SQLITE=true`)

### 1. Backend Setup
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy the environment template and edit database credentials:
   ```bash
   cp .env.example .env
   ```
5. Run the Flask development server:
   ```bash
   python app.py
   ```

### 2. Frontend Setup
1. Navigate to the client folder:
   ```bash
   cd ../client
   ```
2. Install Node packages:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```

---

## 🌐 Production Deployment Guide

### Option 1: One-Command Docker Compose (Recommended for VPS / Self-Hosting)
Deploy the complete stack (MySQL 8.0 + Gunicorn/Flask Backend + Nginx Frontend) with a single command:

```bash
docker-compose up -d --build
```

- **Frontend**: Access at `http://localhost` (Port 80)
- **Backend API**: Running at `http://localhost:5000` (Port 5000)
- **Database**: MySQL running at `localhost:3306`

---

### Option 2: Render.com Free Cloud Hosting (One-Click Blueprint)

1. Fork or push this repository to GitHub.
2. Log into [Render.com](https://render.com) and click **New +** -> **Blueprints**.
3. Connect your GitHub repository. Render will automatically detect `render.yaml`.
4. Render will create:
   - **Backend Web Service**: Running Flask + Gunicorn + Eventlet.
   - **Frontend Static Site**: Building Vite and publishing static files with SPA routing.
5. In your **Frontend Static Site** environment variables on Render, set `VITE_API_URL` to your Backend Web Service URL (e.g., `https://taskflow-backend.onrender.com/api`).
6. In your **Backend Web Service** environment variables on Render, set `FRONTEND_URL` to your Frontend Static Site URL (e.g., `https://taskflow-frontend.onrender.com`).

---

### Option 3: Split Deployment (Vercel Frontend + Render Backend)

#### Deploying Backend to Render / Railway / Heroku
- **Root Directory**: `server`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `gunicorn --worker-class eventlet -w 1 wsgi:app`
- **Environment Variables**:
  - `FLASK_ENV=production`
  - `FLASK_DEBUG=False`
  - `SECRET_KEY=<random-secret-key>`
  - `JWT_SECRET_KEY=<random-jwt-key>`
  - `USE_SQLITE=true` (or configure `DATABASE_URL` pointing to your MySQL instance)
  - `FRONTEND_URL=https://your-app.vercel.app`

#### Deploying Frontend to Vercel
- **Framework Preset**: Vite
- **Root Directory**: `client`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_URL=https://your-backend-api.onrender.com/api`

---

## 🧪 Testing

We have built a comprehensive unit test suite covering key authentication routes, CRUD operations, uniqueness checks, board sharing permissions, and workspace boundary/ownership protections.

To execute the unit tests:
```bash
cd server
python -m unittest discover -s tests -p "test_*.py"
```

---

## 🔗 Key API Reference

### Authentication
- `POST /api/auth/register` — Create a new user account
- `POST /api/auth/login` — Sign in and get a JWT token
- `GET  /api/auth/profile` — Get current profile details

### Workspaces & Boards
- `GET  /api/workspaces` — List user's workspaces
- `POST /api/workspaces` — Create a new workspace
- `GET  /api/boards` — List user's owned and collaborated boards
- `POST /api/boards` — Create a new board (supports `template` parameter: `scrum`, `software`, `personal`, `hr`, `marketing`)
- `GET  /api/boards/<id>/lists` — Get board columns populated with sorted tasks

### Board Collaborators (Sharing)
- `GET  /api/boards/<id>/members` — Retrieve board collaborators
- `POST /api/boards/<id>/members` — Invite user by email to share the board
- `PUT  /api/boards/<id>/members/<user_id>` — Update collaborator role (`Owner`, `Editor`, `Viewer`)
- `DELETE /api/boards/<id>/members/<user_id>` — Revoke collaborator access

### Lists & Tasks (DND)
- `POST /api/lists` — Create a new list column
- `PUT  /api/lists/<id>` — Rename a list column
- `DELETE /api/lists/<id>` — Delete a list column and its tasks
- `POST /api/tasks` — Create a task card in a list
- `PUT  /api/tasks/<id>` — Update task details (title, description, priority, checklists, attachments, covers)
- `PATCH /api/tasks/<id>/status` — Move card (handles same column and column shifting)
- `DELETE /api/tasks/<id>` — Delete a task card
- `POST /api/tasks/<id>/attachment` — Upload file attachment (PDF, Image, Doc)

### Comments & Activity
- `GET  /api/comments?taskId=<id>` — Fetch comment list for a card
- `POST /api/comments` — Add a comment to a card
- `DELETE /api/comments/<id>` — Delete a comment (own comments only)
- `GET  /api/activity?taskId=<id>` — Fetch task activity timeline log

### Notifications & System
- `GET  /api/notifications` — Retrieve notification feed for the current user
- `PATCH /api/notifications/read` — Mark a single notification as read
- `PATCH /api/notifications/read/all` — Mark all notifications as read
- `GET  /api/health` — API status health check
