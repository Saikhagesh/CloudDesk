# CloudDesk — IT Support Management

CloudDesk is a full-stack MERN application for creating, tracking and managing IT support tickets. It was developed as a practical software development internship assessment project for Frigga Cloud.

## Problem statement

IT support requests can become difficult to track when they are scattered across emails and messages. CloudDesk provides a central dashboard for recording issues, prioritizing requests and tracking their resolution.

## Features

- Create, view, edit and delete support tickets.
- Categorize requests by hardware, software, network or other issues.
- Manage low, medium and high priorities.
- Track open, in-progress and resolved tickets.
- Display ticket counts by status on the dashboard.
- Search titles and descriptions, ignoring capitalization, spaces and hyphens.
- Filter tickets by priority and status.
- Persist ticket data in MongoDB.
- Validate input and display API errors, loading states and empty states.
- Retry failed ticket requests and confirm ticket deletion.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React, JavaScript, CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Configuration | dotenv, CORS |
| Development tools | VS Code, CodeZero, Codex, Git, Oxlint |

## Architecture

```mermaid
flowchart LR
    A[React frontend] -->|HTTP requests| B[Express REST API]
    B --> C[Ticket controllers]
    C --> D[Mongoose models]
    D --> E[(MongoDB)]
    E --> D --> C --> B
    B -->|JSON responses| A
```

## Project structure

```text
CloudDesk/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── models/
│   │   └── Ticket.js
│   ├── routes/
│   │   └── ticketRoutes.js
│   ├── .env.example
│   ├── index.js
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md
```

## Local setup

### Prerequisites

- Node.js and npm (development was performed using Node.js 26).
- A running local MongoDB instance.
- Git, if cloning the repository.

Download or clone the repository and open a terminal at the project root.

### 1. Start MongoDB

For macOS with MongoDB Community 8.0 already installed using Homebrew:

```bash
brew services start mongodb-community@8.0
```

On other platforms, start your local MongoDB service using the appropriate installation instructions.

### 2. Start the backend

From the project root:

```bash
cd server
npm ci
cp .env.example .env
npm start
```

Only copy `.env.example` when setting up a new `.env` file; do not overwrite an existing configuration unnecessarily. The example configuration is:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/clouddesk
```

Keep the backend terminal running. The API is available at `http://127.0.0.1:5000`.

### 3. Start the frontend

Open a second terminal at the project root:

```bash
cd client
npm ci
npm run dev
```

Open `http://localhost:5173/` in your browser. Keep both terminals running while using the application.

The six tickets shown in the screenshots are fictional demonstration records created through the UI. A fresh database starts empty.

## REST API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check server and database connectivity |
| GET | `/api/tickets` | List tickets |
| POST | `/api/tickets` | Create a ticket |
| PATCH | `/api/tickets/:id` | Update an existing ticket |
| DELETE | `/api/tickets/:id` | Delete an existing ticket |

Example request to create a ticket:

```bash
curl -X POST http://127.0.0.1:5000/api/tickets \
  -H 'Content-Type: application/json' \
  -d '{"title":"Wi-Fi not working","description":"Unable to connect to office Wi-Fi","category":"network","priority":"high","status":"open"}'
```

## Data model

A ticket stores a title, description, category, priority, status, unique MongoDB ID, creation timestamp and update timestamp.

## Screenshots

### Dashboard

![CloudDesk dashboard](screenshots/dashboard.png)

### Create ticket

![Create ticket form](screenshots/create-ticket.png)

### Edit ticket

![Edit ticket form](screenshots/edit-ticket.png)

### Search and filtering

![Search and priority filtering](screenshots/search-filter.png)

## Development workflow and AI assistance

CodeZero with Codex was used for project planning, backend architecture suggestions, code generation assistance and code review. ChatGPT provided additional implementation and troubleshooting guidance. Suggested changes were applied locally and checked using browser testing, API requests, linting and production builds.

Review-driven improvements included normalized search, clearer error and empty states, safer startup error logging and separating initial ticket fetching from manual retry actions. A runtime regression introduced during the lint fix was identified using the browser console and corrected.

## Testing and verification

| Check | Result |
| --- | --- |
| MongoDB connectivity and API health | Passed |
| Ticket creation, listing, update and deletion | Passed in manual tests |
| Required-field validation | HTTP 400 observed for invalid input |
| Search and priority/status filtering | Passed in manual tests |
| Ticket persistence across reloads | Passed in manual tests |
| Frontend offline error and Retry | Passed in latest manual recovery test with normal browser caching enabled |
| Dashboard loading after final fetch fix | Passed |
| Frontend lint | 0 warnings, 0 errors |
| Frontend production build | Passed |
| Missing database configuration error | Not yet tested |

Run the frontend checks from the `client` directory:

```bash
npm run lint
npm run build
```

Testing results above describe manual checks and frontend tooling, not an automated end-to-end test suite.

## Scope and limitations

This version is a local, single-user demonstration without authentication or role-based authorization. It should not be exposed publicly as a production support service without adding access controls and other security measures. Environment files and dependencies should remain excluded from Git; the credential-free `.env.example` is included for setup.

Potential future enhancements include authentication, agent assignment, ticket comments, notifications, automated integration tests and improved keyboard accessibility for dialogs.
