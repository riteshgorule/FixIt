# FixIt – Campus Maintenance and Issue Reporting System

## 1. Project Description

FixIt is a web-based campus maintenance and issue-reporting application developed using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

The application provides a centralized platform where students and other campus users can report maintenance-related problems, track the progress of their requests, and view updates.

Maintenance staff can manage reported issues, assign requests, update their status, and record resolution details.

The main objective of FixIt is to simplify campus maintenance management, improve communication between users and maintenance staff, and provide transparency throughout the issue-resolution process.

## 2. Features and Functionality

### Authentication and Authorization

- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Role-based access control.
- Separate access for normal users and staff members.

### Maintenance Request Management

- Submit maintenance requests.
- Provide a title and description.
- Select an issue category and priority.
- View submitted maintenance requests.
- Access request details.

### Staff Management

- View maintenance requests.
- Assign requests to staff members.
- Update request statuses.
- Add comments and resolution notes.

### Request Tracking

- Track request progress.
- View current request status.
- Maintain activity history.
- View updates related to reported issues.

### Dashboard

- User dashboard for viewing personal requests.
- Staff dashboard for managing maintenance requests.
- Request statistics and status summaries.

### Search and Filtering

- Search maintenance requests.
- Filter requests based on available categories, priorities, and statuses.

> Update this feature list to include only functionality that is implemented in the final application.

## 3. Technologies Used

### Frontend

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Router

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt / bcryptjs

### Development and Testing Tools

- Visual Studio Code
- Code0 VS Code Extension
- Git and GitHub
- Postman (if used)
- Jest and Supertest (if used)

## 4. Application Architecture

FixIt follows a client-server architecture.

The React frontend communicates with the Express.js backend through REST APIs. The backend processes requests, performs authentication and authorization, validates incoming data, and interacts with MongoDB through Mongoose.

### Architecture Overview

```text
                  USER
                    |
                    v
             React Frontend
                 (Vite)
                    |
                    v
                Axios API
                    |
                    v
             Express.js Server
                    |
          -------------------------
          |           |           |
        Routes    Middleware  Controllers
          |           |           |
          -------------------------
                    |
                    v
                 Mongoose
                    |
                    v
                  MongoDB
```

### Backend Structure

The backend follows a modular structure, separating responsibilities into:

- Models – database schemas and relationships.
- Routes – API endpoint definitions.
- Controllers – application business logic.
- Middleware – authentication, authorization, validation, and error handling.
- Configuration – database and environment configuration.
- Tests – automated backend tests, if implemented.

### Frontend Structure

The frontend is organized into reusable React components, pages, services, and application-level state management.

## 5. Setup and Installation

### Prerequisites

Make sure the following are installed:

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/riteshgorule/FixIt.git
cd FixIt
```

### Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the backend directory.

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your actual configuration.

Do not commit your `.env` file or expose database credentials and JWT secrets.

### Step 4: Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

## 6. Running the Application

### Start the Backend

From the server directory:

```bash
npm run dev
```

The backend should start on:

`http://localhost:5000`

### Start the Frontend

From the client directory:

```bash
npm run dev
```

The frontend should start on the Vite development URL, usually:

`http://localhost:5173`

Open the frontend URL in your browser to use FixIt.

> Adjust the directory names, scripts, ports, and URLs to match your actual project configuration.

## 7. Screenshots and Demonstration

Add screenshots of the main application screens below.

### Login Page

![alt text](image.png)

### Registration Page

![alt text](image-1.png)

### User Dashboard

![alt text](image-2.png)

### Create Maintenance Request

![alt text](image-3.png)

### My Requests

![alt text](image-4.png)

### Staff Dashboard

![alt text](image-6.png)

### Request Details and Status Tracking

![alt text](image-5.png)

## 8. AI Development Experience – Code0

Code0, a VS Code extension, was used as an AI-assisted development tool during the development of FixIt.

It helped with code analysis, reviewing implementation decisions, identifying potential issues, and assisting with testing and debugging.

AI assistance was used selectively rather than relying entirely on generated code. The generated suggestions and changes were reviewed, and important functionality was independently checked to understand the implementation and verify the results.

## 9. Specific Development Tasks Using Code0

#### Task 1: Project Structure and Codebase Review

**Objective:** Understand the existing FixIt project structure and identify how the frontend and backend are organized.

**How Code0 was used:**

- Asked Code0 to inspect the existing frontend and backend directories.
- Reviewed the existing routes, controllers, models, and React components.
- Used its explanation to understand the relationship between different modules.

**Independent Verification:**

- Manually inspected the project files and folder structure.
- Checked the existing API routes and frontend components.

**Outcome:** Improved understanding of the existing application architecture and identified the relevant files for further development.

#### Task 2: Frontend and Backend API Integration Review

**Objective:** Identify inconsistencies between frontend API requests and backend endpoints.

**How Code0 was used:**

- Asked Code0 to inspect frontend API calls and backend route definitions.
- Reviewed endpoint paths, HTTP methods, request payloads, and expected responses.
- Used its suggestions to identify and correct integration issues where necessary.

**Independent Verification:**

- Compared frontend API calls with backend route definitions.
- Tested the relevant API endpoints and checked the responses.
- Verified that authenticated requests included the required authorization information.

**Outcome:** Improved consistency between frontend API requests and backend endpoints.

#### Task 3: Testing and Debugging

**Objective:** Review the application for errors and verify that important functionality works correctly.

**How Code0 was used:**

- Used Code0 with a testing and debugging prompt to review the application.
- Asked it to identify potential bugs and security issues.
- Used its suggestions to investigate problems and improve the implementation.

**Independent Verification:**

- Ran the relevant application workflows and tests.
- Checked API responses and error handling.
- Verified the fixes rather than assuming that suggested changes were correct.

**Outcome:** Identified potential issues, improved the implementation, and gained a better understanding of application testing and debugging.

---