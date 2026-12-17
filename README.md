# SprintFlow – Task Management Application

## Project Overview

SprintFlow is a MERN stack task management application designed to help users organize, track, and manage their daily tasks through a simple dashboard.

The application provides task creation, editing, deletion, status tracking, priority management, and deadline monitoring.

This project was developed as part of the Frigga Cloud Software Developer Internship practical assessment.

## Features

- Create new tasks with titles and descriptions.
- Edit existing tasks.
- Delete tasks.
- Set task priorities.
- Track task status.
- Assign due dates to tasks.
- View tasks through a dashboard.
- Validate task inputs on the frontend and backend.
- Handle API errors and database availability issues.
- Display friendly error messages and retry failed initial loading.

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Development Tools**
- Visual Studio Code
- Code0 VS Code Extension
- Git and GitHub

## Project Architecture

The application follows a client-server architecture.

```text
SprintFlow/
|
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- assets/
|   |   |-- App.jsx
|   |   |-- App.css
|   |   |-- index.css
|   |   |-- main.jsx
|   |-- package.json
|   |-- vite.config.js
|
|-- server/
|   |-- models/
|   |   |-- Task.js
|   |-- routes/
|   |   |-- taskRoutes.js
|   |-- server.js
|   |-- package.json
|
|-- screenshots/
|   |-- dashboard.png
|   |-- add-task.png.jpeg
|   |-- edit-task.png.jpeg
|   |-- task-list.png.jpeg
|
|-- .gitignore
|-- README.md
```

## How It Works

1. The React frontend provides the task management interface.
2. The frontend sends HTTP requests to the Express API.
3. Express handles requests through task routes.
4. Mongoose communicates with MongoDB.
5. The backend returns JSON responses to the frontend.
6. React updates the dashboard based on the returned data.

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/prathiksha-07s/SprintFlow-Frigga-Assessment.git
cd SprintFlow-Frigga-Assessment
```

### 2. Configure the Backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory and add your MongoDB connection string:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Keep your actual database credentials private. Never upload your `.env` file to GitHub.

### 3. Start the Backend

From the server directory, run:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

Health-check endpoint:

```text
http://localhost:5000/health
```

### 4. Start the Frontend

Open another terminal in the project root directory and run:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Overview

Base URL:

```text
http://localhost:5000/api/tasks
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | Retrieve tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

The API uses JSON for request and response data.

## Validation and Error Handling

The application includes:

- Required task title validation.
- Whitespace-only title validation.
- Backend request validation.
- Invalid JSON request handling.
- Request body size limits.
- Database availability checks.
- Appropriate HTTP error responses.
- Friendly frontend error messages.
- Retry functionality when initial task loading fails.

The backend also provides a health-check endpoint to report database availability.

## Testing and Verification

The following checks were performed during development:

- Client ESLint check passed.
- Client production build completed successfully.
- Backend server syntax check passed.
- Task route syntax check passed.
- MongoDB connection verified.
- Dashboard loading verified.
- Task creation, editing, and deletion manually tested.
- Backend-unavailable error handling checked.

Full automated API integration testing has not been completed.

## AI-Assisted Development Experience – Code0

Code0 was used as a development assistance tool during the project. Its suggestions were reviewed, and changes were tested independently.

### Development Activities

**1. Project Architecture Analysis**

- Used Code0 to understand the existing React, Express, Node.js, and MongoDB architecture.
- Reviewed the responsibilities of frontend components, backend routes, and database models.
- Independently checked the project files and application structure.
- Outcome: Improved understanding of the application's architecture and areas for improvement.

**2. API Validation Review**

- Used Code0 to review task input validation.
- Examined field types, required values, and deadline validation.
- Reviewed the suggested validation improvements before implementation.
- Outcome: Identified opportunities to make task input handling more consistent.

**3. Error Handling Analysis**

- Used Code0 to identify potential frontend and backend error-handling problems.
- Reviewed API failures, database availability, and unsuccessful task requests.
- Independently checked the suggested issues against the existing code.
- Outcome: Identified improvements for more reliable error handling.

**4. Error Handling Implementation**

- Used Code0 to plan and implement improvements in the React frontend and Express backend.
- Reviewed the proposed changes and approved the limited file modifications.
- Independently ran linting, production build, and Node.js syntax checks.
- Manually tested the dashboard and task operations.
- Outcome: Improved API error responses, database availability handling, and frontend error messages.

### Reflection

Code0 helped me understand unfamiliar parts of the MERN stack, identify potential issues, and improve the application's error handling.

I reviewed the suggested changes, checked the modified files, and independently verified the available tests rather than relying only on AI-generated output.

## Screenshots

### Dashboard

![SprintFlow Dashboard](screenshots/dashboard.png)

### Task Creation

![Task Creation](screenshots/add-task.png.jpeg)

### Task Editing

![Task Editing](screenshots/edit-task.png.jpeg)

### Task List

![Task List](screenshots/task-list.png.jpeg)

## Future Improvements

- User authentication and authorization.
- User-specific task management.
- Improved automated testing.
- Deployment to a cloud hosting platform.
- Enhanced dashboard analytics.

## Author

**Prathiksha S**

B.Tech Information Technology

Project: SprintFlow – MERN Stack Task Management Application