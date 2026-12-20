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
- Postman
- Jest and Supertest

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

