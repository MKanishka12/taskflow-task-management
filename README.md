# TaskFlow – Task Management Application

A full-stack task management web application that helps users create, manage, update, and track their daily tasks.

## 🚀 Live Demo

[Open TaskFlow](https://taskflow-task-management-mxxs.onrender.com)

## 💻 GitHub Repository

[View Source Code](https://github.com/MKanishka12/taskflow-task-management)

## ✨ Features

- User Registration and Login
- Secure Authentication using JWT
- Password Hashing
- Create New Tasks
- View All Tasks
- Update Existing Tasks
- Delete Tasks
- Mark Tasks as Completed
- Task Priority Management
- Due Date Management
- User-specific Task Management
- Responsive User Interface
- Session Persistence
- Database Integration

## 🛠️ Technologies Used

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- TiDB Cloud
- MySQL

**Authentication**
- JSON Web Token (JWT)
- bcryptjs

**Deployment**
- Render

## 📂 Project Structure

```text
task-management-app/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── authController.js
│   └── taskController.js
│
├── middleware/
│   └── authMiddleware.js
│
├── routes/
│   ├── authRoutes.js
│   └── taskRoutes.js
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .env
├── .gitignore
├── package.json
└── server.js
```

## ⚙️ Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/MKanishka12/taskflow-task-management.git
```

2. Navigate to the project folder:

```bash
cd taskflow-task-management
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file in the root directory and configure the following environment variables:

```env
PORT=5000
JWT_SECRET=your_secret_key
DB_HOST=your_database_host
DB_PORT=4000
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=task_management_db
```

5. Start the application:

```bash
node server.js
```

6. Open your browser and visit:

```text
http://localhost:5000
```

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Get user tasks |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## 🎯 Learning Outcomes

- Understanding full-stack application development
- Working with REST APIs
- Implementing authentication and authorization
- Performing CRUD operations
- Connecting a backend application to a cloud database
- Deploying a web application using Render
- Managing source code using Git and GitHub

## 👩‍💻 Developed By

**Kanishka**

Learning by Doing 🚀