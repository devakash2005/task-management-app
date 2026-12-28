# Task Management Application

A full-stack Task Management Web Application built using **React.js, Django REST Framework, and PostgreSQL**. It helps users organize, track, and manage their daily tasks through a simple and interactive dashboard.

## Features

- **User Authentication** – User registration and login using JWT authentication.
- **Task Management** – Create, view, edit, and delete tasks.
- **Task Status** – Track tasks as Pending, In Progress, or Completed.
- **Priority Management** – Assign Low, Medium, or High priority.
- **Task Categories** – Organize tasks into Work, Personal, Study, and Other.
- **Due Dates** – Set deadlines and identify overdue tasks.
- **Dashboard** – View total, pending, in-progress, completed, and overdue tasks.
- **Search and Filters** – Search tasks and filter by status, priority, deadline, and category.
- **Sorting** – Sort tasks by newest or oldest.
- **Pagination** – Navigate through tasks efficiently.
- **Task Details** – View complete task information.
- **Task Reminders** – Receive browser notifications for upcoming task deadlines.
- **Responsive Interface** – Interactive frontend built with React and Tailwind CSS.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Tailwind CSS |
| Backend | Python, Django |
| API | Django REST Framework |
| Database | PostgreSQL |
| Authentication | JWT, Simple JWT |
| HTTP Client | Axios |
| Routing | React Router |
| Version Control | Git, GitHub |

## Project Structure

```text
task-management-app/
│
├── backend/
│   ├── accounts/
│   ├── config/
│   ├── tasks/
│   ├── .env
│   └── manage.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Python
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/devakash2005/task-management-app.git

cd task-management-app
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required packages:

```bash
pip install Django djangorestframework django-cors-headers djangorestframework-simplejwt python-dotenv psycopg2-binary
```

### 3. Database Configuration

Create a PostgreSQL database named:

```sql
CREATE DATABASE task_management_db;
```

Create a `.env` file inside the `backend` folder.

Add your own configuration:

```env
SECRET_KEY=your_django_secret_key
DEBUG=True

DB_NAME=task_management_db
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
DB_HOST=127.0.0.1
DB_PORT=5432
```

**Important:** Never upload your actual `.env` file or secret credentials to GitHub.

### 4. Run Database Migrations

From the backend folder, execute:

```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. Start the Backend Server

```bash
python manage.py runserver
```

Backend URL:

```text
http://127.0.0.1:8000/
```

### 6. Frontend Setup

Open a new terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173/
```

## API Endpoints

Base URL: `http://127.0.0.1:8000/api/`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register/` | Register a new user |
| POST | `/token/` | User login and JWT generation |
| POST | `/token/refresh/` | Refresh access token |
| GET | `/tasks/` | Retrieve user's tasks |
| POST | `/tasks/` | Create a task |
| GET | `/tasks/{id}/` | Retrieve task details |
| PUT | `/tasks/{id}/` | Update a task |
| PATCH | `/tasks/{id}/` | Partially update a task |
| DELETE | `/tasks/{id}/` | Delete a task |

Protected task endpoints require JWT authentication:

```text
Authorization: Bearer <access_token>
```

## Authentication and Security

- JWT-based authentication.
- Password hashing using Django's authentication system.
- User-specific task access.
- Environment variables for sensitive configuration.
- CORS configuration for frontend-backend communication.

## Future Improvements

- Deploy frontend and backend to cloud platforms.
- Add email notifications.
- Add team collaboration and task sharing.
- Add advanced task analytics.
- Add recurring tasks and calendar integration.

## Author

**Akash**

GitHub: [@devakash2005](https://github.com/devakash2005)

Project Repository: [Task Management Application](https://github.com/devakash2005/task-management-app)

---

If you find this project useful, consider giving the repository a ⭐.
