# CloudDesk — IT Support Management

CloudDesk is a full-stack MERN application for creating,
tracking and managing IT support tickets. It was developed
as a practical software development internship assessment
project for Frigga Cloud.

## Problem Statement

IT support requests can become difficult to track when
they are scattered across emails and messages. CloudDesk
provides a central dashboard for recording issues,
prioritizing requests and tracking their resolution.

## Features

- Password-protected demo access.
- Login and logout functionality.
- Create, view, edit and delete support tickets.
- Hardware, software, network and other categories.
- Low, medium and high priority management.
- Open, in-progress and resolved ticket tracking.
- Dashboard statistics.
- Search by ticket title and description, ignoring
  capitalization, spaces and hyphens.
- Filter tickets by priority and status.
- Persistent cloud database using MongoDB Atlas.
- Server-side input validation and error handling.
- Loading, error and empty states.
- Retry failed ticket requests.
- Confirmation before ticket deletion.
- Environment-based deployment configuration.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, JavaScript, CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Access Control | Bearer access key, Node.js Crypto |
| Configuration | dotenv, CORS |
| Version Control | Git, GitHub |
| Development Tools | VS Code, CodeZero, Codex, Oxlint |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

## Architecture

```mermaid
flowchart LR
    A[React Frontend] -->|Authenticated HTTP Requests| B[Express REST API]
    B --> C[Access Control Middleware]
    C --> D[Ticket Controllers]
    D --> E[Mongoose Models]
    E --> F[(MongoDB Atlas)]
    F --> E --> D --> B
    B -->|JSON Responses| A
```

## Project Structure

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
│   ├── .env.example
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

## Local Setup

### Prerequisites

- Node.js and npm (developed using Node.js 26).
- MongoDB Atlas account or local MongoDB installation.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/Saikhagesh/CloudDesk.git
cd CloudDesk
```

### 2. Configure MongoDB

CloudDesk supports both MongoDB Atlas and local MongoDB.

For macOS users with MongoDB Community 8.0 installed:

```bash
brew services start mongodb-community@8.0
```

Alternatively, configure MongoDB Atlas with a database
user and an appropriate network access allowlist.

### 3. Configure the Backend

```bash
cd server
npm ci
cp .env.example .env
```

Copy the example only when creating a new configuration.
Do not overwrite an existing .env file.

Configure the following environment variables:

| Variable | Purpose |
| --- | --- |
| PORT | Backend server port |
| HOST | Server network binding |
| MONGODB_URI | MongoDB connection URI |
| FRONTEND_URL | Allowed frontend origin |
| DEMO_ACCESS_KEY | Private demo access password |

Set DEMO_ACCESS_KEY to a strong, unique password before
starting the application.

Start the backend:

```bash
npm start
```

The default backend address is:

http://127.0.0.1:5000

### 4. Configure the Frontend

Open another terminal at the project root:

```bash
cd client
npm ci
cp .env.example .env
npm run dev
```

The default frontend environment configuration is:

```dotenv
VITE_API_URL=http://127.0.0.1:5000/api/tickets
```

Open http://localhost:5173 in your browser.

Sign in using the DEMO_ACCESS_KEY configured in the
backend environment file.

Keep both terminals running while using the application.

The six tickets shown in the screenshots are fictional
demonstration records. A fresh database starts empty.

## Demo Authentication

CloudDesk uses a shared demo access key to protect its
ticket management API.

- Credentials are stored in backend environment variables.
- The frontend sends the entered key as a Bearer token.
- The server verifies the key before allowing ticket access.
- Invalid or missing credentials return HTTP 401 when
  demo authentication is enabled.
- Passwords are not embedded in the frontend source code.
- The frontend holds the access key temporarily in React state.
- Logging out clears the frontend authentication state.
- Production access is rejected when the key is not configured.

The hosted demonstration password will be shared privately
with authorized reviewers.

## REST API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/health | Server and database health |
| GET | /api/tickets | List tickets |
| GET | /api/tickets/:id | Retrieve a ticket |
| POST | /api/tickets | Create a ticket |
| PATCH | /api/tickets/:id | Update a ticket |
| DELETE | /api/tickets/:id | Delete a ticket |

Ticket endpoints require the configured demo access key.

Example authenticated request, assuming DEMO_ACCESS_KEY
has been set privately in the current shell:

```bash
curl http://127.0.0.1:5000/api/tickets \
  -H "Authorization: Bearer $DEMO_ACCESS_KEY"
```

Example ticket creation:

```bash
curl -X POST http://127.0.0.1:5000/api/tickets \
  -H "Authorization: Bearer $DEMO_ACCESS_KEY" \
  -H "Content-Type: application/json" \
  -d '{"title":"Wi-Fi not working","description":"Unable to connect to office Wi-Fi","category":"network","priority":"high","status":"open"}'
```

## Data Model

Each ticket contains:

- Unique MongoDB ID
- Title
- Description
- Category
- Priority
- Status
- Creation timestamp
- Update timestamp

## Screenshots

### Live Login Screen

![CloudDesk Login](screenshots/live-login.png)

### Live Dashboard

![CloudDesk Live Dashboard](screenshots/live-dashboard.png)

### Dashboard

![CloudDesk dashboard](screenshots/dashboard.png)

### Create Ticket

![Create ticket form](screenshots/create-ticket.png)

### Edit Ticket

![Edit ticket form](screenshots/edit-ticket.png)

### Search and Filtering

![Search and priority filtering](screenshots/search-filter.png)

## Development Workflow and AI Assistance

CodeZero with Codex was used for project planning,
backend architecture suggestions, code generation
assistance and code review.

ChatGPT provided additional implementation,
authentication, deployment preparation and
troubleshooting guidance.

Suggested changes were applied locally and checked
using browser testing, API requests, linting and
production builds.

Review-driven improvements included:

- Normalized search functionality.
- Improved error and empty states.
- Safer backend startup error logging.
- Improved ticket-fetching and retry logic.
- React hook dependency corrections.
- Demo authentication middleware.
- Login and logout functionality.
- MongoDB Atlas integration.
- Environment-based deployment configuration.

A runtime regression introduced during an earlier lint
fix was identified and corrected through browser testing.

## Testing and Verification

| Test | Result |
| --- | --- |
| MongoDB connectivity and API health | Passed |
| MongoDB Atlas connection | Passed |
| Migration of six demonstration tickets | Passed |
| API access without password | HTTP 401 |
| Incorrect password rejection | Passed |
| Correct password login | Passed |
| Dashboard statistics | Passed |
| Ticket creation after authentication | Passed |
| Ticket retrieval after authentication | Passed |
| Ticket editing after authentication | Passed |
| Ticket deletion after authentication | Passed |
| Logout functionality | Passed |
| Required-field validation | HTTP 400 observed |
| Search and filtering | Passed in earlier manual tests |
| Ticket persistence across reloads | Passed in earlier manual tests |
| Offline error and retry recovery | Passed in earlier manual tests |
| Frontend lint | 0 warnings, 0 errors |
| Frontend production build | Passed |
| Missing database configuration | Not yet tested |
| Hosted deployment testing | Passed in manual tests |

Frontend verification commands:

```bash
cd client
npm run lint
npm run build
```

These results represent manual testing and frontend
development tooling, not an automated end-to-end
test suite.

## Deployment

Live deployment architecture:

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

The backend will use the hosting provider's PORT,
HOST=0.0.0.0, a private MONGODB_URI, DEMO_ACCESS_KEY
and the deployed frontend origin as FRONTEND_URL.

The frontend will use VITE_API_URL pointing to the
deployed backend ticket API.

Database credentials and access passwords must never
be committed to GitHub or embedded in frontend builds.

### Live Deployment Links

- Frontend: https://cloud-desk-wheat.vercel.app
- Backend: https://clouddesk-backend-9r9e.onrender.com
- API health: https://clouddesk-backend-9r9e.onrender.com/api/health

Demo access credentials are shared privately with reviewers.

The free backend instance may take 50 seconds or more to wake after inactivity.

## Scope and Limitations

CloudDesk is an internship assessment demonstration,
not a production-ready enterprise support service.

Authentication uses a shared demo access key rather
than individual user accounts. Logging out clears the
frontend key but does not revoke the shared server key.

Additional production security measures, including
rate limiting, individual accounts, role-based access,
audit logging and session management, are recommended.

Potential future enhancements:

- Individual user authentication.
- Role-based authorization.
- Support agent assignment.
- Ticket comments and notifications.
- Automated integration testing.
- Improved keyboard accessibility for dialogs.
- Advanced reporting and analytics.
