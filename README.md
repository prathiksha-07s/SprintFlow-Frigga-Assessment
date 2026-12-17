# SprintFlow - Task Management Application


## Project Overview



SprintFlow is a MERN stack task management application designed to help users organize, track, and manage their daily tasks through a simple dashboard.



The application provides task creation, editing, deletion, status tracking, priority management, and deadline monitoring.



This project was developed as part of the Frigga Cloud Software Developer Internship practical assessment.



## Features



\- Create new tasks with titles and descriptions.

\- Edit existing tasks.

\- Delete tasks.

\- Set task priorities.

\- Track task status.

\- Assign due dates to tasks.

\- View tasks through a dashboard.

\- Validate task inputs on the frontend and backend.

\- Handle API errors and database availability issues.

\- Display friendly error messages and retry failed initial loading.



## Technologies Used



\*\*Frontend\*\*

\- React.js

\- JavaScript

\- HTML5

\- CSS3

\- Vite



\*\*Backend\*\*

\- Node.js

\- Express.js



\*\*Database\*\*

\- MongoDB

\- Mongoose



\*\*Development Tools\*\*

\- Visual Studio Code

\- Code0 VS Code Extension

\- Git and GitHub

\- Postman or browser-based API testing



## Project Architecture



The application follows a client-server architecture.



```text

SprintFlow/

â”‚

â”œâ”€â”€ client/

â”‚   â”œâ”€â”€ public/

â”‚   â”œâ”€â”€ src/

â”‚   â”‚   â”œâ”€â”€ assets/

â”‚   â”‚   â”œâ”€â”€ App.jsx

â”‚   â”‚   â”œâ”€â”€ App.css

â”‚   â”‚   â”œâ”€â”€ index.css

â”‚   â”‚   â””â”€â”€ main.jsx

â”‚   â”œâ”€â”€ package.json

â”‚   â””â”€â”€ vite.config.js

â”‚

â”œâ”€â”€ server/

â”‚   â”œâ”€â”€ models/

â”‚   â”‚   â””â”€â”€ Task.js

â”‚   â”œâ”€â”€ routes/

â”‚   â”‚   â””â”€â”€ taskRoutes.js

â”‚   â”œâ”€â”€ server.js

â”‚   â””â”€â”€ package.json

â”‚

â”œâ”€â”€ .gitignore

â””â”€â”€ README.md

```



### How It Works



1\. The React frontend provides the task management interface.

2\. The frontend sends HTTP requests to the Express API.

3\. Express handles requests through task routes.

4\. Mongoose communicates with MongoDB.

5\. The backend returns JSON responses to the frontend.

6\. React updates the dashboard based on the returned data.



## Installation and Setup



### Prerequisites



\- Node.js and npm

\- MongoDB database

\- Git

\- Visual Studio Code



### 1. Clone the Repository



```bash

git clone YOUR\_GITHUB\_REPOSITORY\_URL

cd SprintFlowClone

```



Replace `YOUR\_GITHUB\_REPOSITORY\_URL` with your actual GitHub repository URL.



### 2. Configure the Backend



```bash

cd server

npm install

```



Create a `.env` file inside the `server` directory.



Add your MongoDB connection string:



```env

MONGO\_URI=your\_mongodb\_connection\_string

PORT=5000

```



Keep your actual database credentials private. Never upload your `.env` file to GitHub.



### 3. Start the Backend



From the `server` directory:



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



Open another terminal:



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



\- Required task title validation.

\- Whitespace-only title validation.

\- Backend request validation.

\- Invalid JSON request handling.

\- Request body size limits.

\- Database availability checks.

\- Appropriate HTTP error responses.

\- Friendly frontend error messages.

\- Retry functionality when initial task loading fails.



The backend also provides a health-check endpoint to report database availability.



## Testing and Verification



The following checks were performed during development:



\- Client ESLint check passed.

\- Client production build completed successfully.

\- Backend server syntax check passed.

\- Task route syntax check passed.

\- MongoDB connection verified.

\- Dashboard loading verified.

\- Task creation, editing, and deletion manually tested.

\- Backend-unavailable error handling checked.



Full automated API integration testing has not been completed.



## AI-Assisted Development Experience â€“ Code0



Code0 was used as a development assistance tool during the project. Its suggestions were reviewed, and changes were tested independently.



### Development Activities



\*\*1. Project Architecture Analysis\*\*



\- Used Code0 to understand the existing React, Express, Node.js, and MongoDB architecture.

\- Reviewed the responsibilities of frontend components, backend routes, and database models.

\- Independently checked the project files and application structure.

\- Outcome: Improved understanding of the application's architecture and areas for improvement.



\*\*2. API Validation Review\*\*



\- Used Code0 to review task input validation.

\- Examined field types, required values, and deadline validation.

\- Reviewed the suggested validation improvements before implementation.

\- Outcome: Identified opportunities to make task input handling more consistent.



\*\*3. Error Handling Analysis\*\*



\- Used Code0 to identify potential frontend and backend error-handling problems.

\- Reviewed API failures, database availability, and unsuccessful task requests.

\- Independently checked the suggested issues against the existing code.

\- Outcome: Identified improvements for more reliable error handling.



\*\*4. Error Handling Implementation\*\*



\- Used Code0 to plan and implement improvements in the React frontend and Express backend.

\- Reviewed the proposed changes and approved the limited file modifications.

\- Independently ran linting, production build, and Node.js syntax checks.

\- Manually tested the dashboard and task operations.

\- Outcome: Improved API error responses, database availability handling, and frontend error messages.



### Reflection



Code0 helped me understand unfamiliar parts of the MERN stack, identify potential issues, and improve the application's error handling.



I reviewed the suggested changes, checked the modified files, and independently verified the available tests rather than relying only on AI-generated output.



## Screenshots



Add screenshots of the following application screens after capturing them:



\- Dashboard

\- Task creation

\- Task editing

\- Task list with different statuses and priorities



## Future Improvements



\- User authentication and authorization.

\- User-specific task management.

\- Improved automated testing.

\- Deployment to a cloud hosting platform.

\- Enhanced dashboard analytics.



## Author



Developed by \*\*Prathiksha S\*\*



B.Tech Information Technology



Project: SprintFlow â€“ MERN Stack Task Management Application
