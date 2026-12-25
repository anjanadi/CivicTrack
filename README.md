# CivicTrack
A Smart Public Issue Reporting Platform















# CivicTrack – Smart Public Issue Reporting Platform

CivicTrack is a web-based public issue reporting platform designed to make local civic problems easier to report, locate, track, and manage. Citizens can submit issues with a category, description, map location, and optional photograph. Reports are displayed on an interactive map so that residents and administrators can understand where problems are being reported.

The application also includes role-based workflows for administrators and department officers. Administrators can review reports, assign them to the relevant department officer, and monitor issue statistics. Assigned officers can update the progress of the work and mark issues as resolved.

> **Project status:** This repository contains a working MERN application intended for local development and demonstration. The screenshots below show the current interface with sample data. The data and statistics will differ depending on the MongoDB database being used.

## Contents

- [Problem Statement](#problem-statement)
- [Proposed Solution](#proposed-solution)
- [Application Features](#application-features)
- [User Roles](#user-roles)
- [Issue Categories and Status Flow](#issue-categories-and-status-flow)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [How the Application Works](#how-the-application-works)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Seeded Development Accounts](#seeded-development-accounts)
- [API Overview](#api-overview)
- [Validation and Safeguards](#validation-and-safeguards)
- [Testing and Build](#testing-and-build)
- [AI-Assisted Development – Code0](#ai-assisted-development--code0)
- [Current Scope and Future Improvements](#current-scope-and-future-improvements)
- [Contributing](#contributing)
- [License](#license)

## Problem Statement

Everyday civic problems such as damaged roads, overflowing garbage, water leakage, blocked drainage, broken streetlights, and poor sanitation can affect the safety and quality of life of residents. In many cases, citizens do not have a simple, location-aware way to submit these problems and follow their progress. Reports may also be difficult for local teams to organize by category or responsible department.

CivicTrack addresses this problem by providing one place where citizens can submit public issues, view reports on a map, support existing reports, and follow status updates. It also provides administrators and officers with a structured workflow for handling submitted issues.

## Proposed Solution

CivicTrack connects three parts of the civic issue workflow:

1. **Report:** A citizen creates an account, selects an issue category, enters a title and description, marks the location on a map, and can attach a photograph.
2. **Review and assignment:** An administrator reviews reported issues and assigns an issue to an officer belonging to the department responsible for that category.
3. **Progress and resolution:** The assigned officer updates the issue status as work progresses. The issue detail page displays its status history, and the administrator dashboard summarizes reports by status, category, and department.

The map-based interface helps users understand the geographic distribution of reports instead of relying only on a text list.

## Application Features

### Citizen features

- Create an account and log in using an email address and password.
- View publicly listed civic issues.
- Filter the issue list by status and category.
- View reported issues as markers on an interactive Leaflet map.
- Open an issue to see its description, location, status, reporter name, support count, photographs, and progress history.
- Submit an issue with a category, title, description, map coordinates, optional address/landmark, and optional image.
- Use browser geolocation to help select the issue location, or click directly on the map.
- View personal submissions in **My Reports**.
- Support another citizen's open report using the “I face this too” action, or remove that support later.
- See a nearby-issue suggestion when an open report of the same category is found within 100 metres.

### Administrator features

- Access the administrator dashboard.
- View total issue count and the resolution rate.
- View issue breakdowns by status, category, and department.
- Review issues and assign them to an officer from the matching department.
- Reject a report with a reason.
- View the list of department officers.
- Create officer accounts and assign each officer to a department.

### Department officer features

- View issues assigned to the logged-in officer.
- Start work on an assigned issue.
- Move an issue from **In Progress** to **Resolved**.
- Add an optional progress note.
- Attach an optional after-work photograph when marking an issue as resolved.

### Map and issue tracking

- Interactive maps are implemented with Leaflet and OpenStreetMap tiles.
- Issue markers use status-based colours.
- Clicking a marker opens a link to the relevant issue.
- The issue detail page refreshes periodically to retrieve the latest status and progress information.
- Issue lists are paginated by the API.

## User Roles

| Role | Main responsibilities |
|---|---|
| Citizen | Submit issues, browse reports, support other open reports, and track personal submissions. |
| Officer | View assigned issues and update work progress for those issues. |
| Admin | View dashboard statistics, manage officers, assign issues, and reject reports with a reason. |

Public registration creates a **citizen** account. The registration endpoint does not accept a role from the submitted form, preventing a visitor from registering themselves as an administrator or officer. Officer accounts are created through the administrator workflow or the development seed script.

## Issue Categories and Status Flow

### Categories and responsible departments

| Category shown to users | Department |
|---|---|
| Damaged road | Roads |
| Overflowing garbage | Sanitation |
| Water leakage | Water Supply |
| Blocked drainage | Drainage |
| Broken streetlight | Electricity |
| Poor sanitation | Sanitation |

### Status lifecycle

The application uses the following statuses:

- **Reported** – a citizen has submitted the issue.
- **Assigned** – an administrator has assigned the issue to an officer from the responsible department.
- **In Progress** – the assigned officer has started work.
- **Resolved** – the work has been marked as completed.
- **Rejected** – an administrator has rejected the report and supplied a reason.

The normal work progression is:

```text
Reported ── assign ──> Assigned ── start work ──> In Progress ── complete ──> Resolved
    │
    └── admin rejection with reason ──> Rejected
```

Resolved and rejected issues are treated as closed. The issue history stores status changes, the user who made each change, the time, and an optional note.

## Screenshots

The following screenshots were captured from the running application. They demonstrate the current interface; counts, locations, and statuses are sample data and can change.

### 1. Public issues map

The public issue page includes status and category filters, an interactive map, and an issue list.



### 2. Issue markers and report cards

Issue markers are displayed on the map, with report cards below the map showing the issue title, status, category, date, and support count.



### 3. Issue status display

Issue cards show a visible status label so citizens can quickly understand the current state of a report.

### 4. Sign-up page

New citizens can create an account using their name, email address, and password.

### 5. Login page

Registered users can log in to access role-specific application features.

### 6. My Reports

Citizens can view their own reports, filter them, and see their location and current status. This screenshot shows a resolved report.

### 7. Administrator dashboard

The dashboard summarizes the total number of reports, resolution rate, breakdowns by status/category/department, and the officer list. The current screen also includes the officer creation form below the visible area.

### 8. Empty issue list state

When no reports match the current data or filters, the page displays an empty-state message while retaining the map view

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, JavaScript, Vite |
| Client-side routing | React Router |
| Maps | Leaflet, React Leaflet, OpenStreetMap |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| File uploads | Multer |
| Cross-origin requests and configuration | CORS, dotenv |
| Backend testing | Node.js test runner, Supertest |

## How the Application Works

### Frontend

The React frontend provides the user interface for registration, login, issue browsing, reporting, issue details, and the administrator dashboard. React Router handles navigation. An authentication context restores the logged-in session and makes the current user and role available to the application.

The `Protected` route wrapper checks whether a user is logged in and whether their role is allowed to open a role-specific page. This client-side check improves navigation, while the backend independently enforces authorization.

### Backend

The Express API exposes routes under `/api`. It handles authentication, issue creation and retrieval, support actions, issue assignment, status updates, officer management, and dashboard statistics.

### Database

MongoDB stores users and issues through Mongoose models.

**User records** include a name, unique email, password hash, role, and optional department.

**Issue records** include the title, description, category, latitude and longitude, optional address, optional report and completion photographs, status, department, reporter, assigned officer, supporters, and status history.

Passwords are stored as bcrypt hashes rather than plain text. The password hash is excluded from normal user queries.

### Issue assignment

Each issue category maps to a responsible department. When an administrator assigns an issue, the API checks that the selected account is an officer and that the officer belongs to the issue's department.

### Nearby duplicate suggestions

When a citizen selects a category and map location while creating a report, the frontend requests nearby open reports of the same category. The backend narrows the candidates geographically and calculates their distance. Reports within 100 metres are returned as suggestions so the citizen can support an existing report instead of creating a duplicate.

### Maps and location

The map is rendered using React Leaflet. Citizens can click the map to select coordinates or use the browser's geolocation feature. OpenStreetMap provides the map tiles and attribution is displayed in the interface.

## Project Structure

The repository is organized as a frontend and backend application:

```text
CivicTrack/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── auth.jsx
│   │   └── main.jsx
│   └── package.json
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── utils/
│   │   ├── app.js
│   │   ├── config.js
│   │   ├── constants.js
│   │   ├── routes.js
│   │   ├── seed.js
│   │   └── index.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── docs/
│   └── screenshots/
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

Follow these steps to run CivicTrack locally.

### Prerequisites

Install the following:

- Node.js (use a current LTS release compatible with Vite 8).
- npm (included with Node.js).
- MongoDB running locally, or a MongoDB Atlas connection string.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/anjanadi/CivicTrack.git
cd CivicTrack
```

### 2. Install frontend and backend dependencies

Run this command from the project root:

```bash
npm run install:all
```

The root script installs dependencies in both `server` and `client`.

### 3. Configure the backend environment

Copy the example environment file.

**Windows PowerShell:**

```powershell
Copy-Item server/.env.example server/.env
```

**macOS / Linux:**

```bash
cp server/.env.example server/.env
```

Open `server/.env` and set the values for your environment. In particular, replace `JWT_SECRET` with a long, random secret. Keep this file private and do not commit it.

### 4. Start MongoDB

Make sure your local MongoDB service is running, or update `MONGO_URI` in `server/.env` to point to your MongoDB Atlas database.

The default local database URI is:

```text
mongodb://127.0.0.1:27017/civictrack
```

### 5. Seed development accounts

From the project root, run:

```bash
npm run seed
```

The seed script creates one administrator and one officer for each department if those email addresses do not already exist. It does not overwrite existing accounts.

The seed password is read from `SEED_PASSWORD` in `server/.env`. The example file uses `ChangeMe123`; change it before seeding and use only local development accounts.

### 6. Start the backend

Open a terminal at the project root and run:

```bash
npm run server
```

The API starts on:

```text
http://localhost:5000
```

### 7. Start the frontend

Open a second terminal at the project root and run:

```bash
npm run client
```

Vite normally serves the frontend at:

```text
http://localhost:5173
```

Open the displayed local URL in your browser.

### 8. Build the frontend

To create a production frontend build:

```bash
npm run build
```

## Environment Variables

Configure these variables in `server/.env`:

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | Port used by the Express API | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/civictrack` |
| `JWT_SECRET` | Secret used to sign and verify JWTs | Use a long random value |
| `CLIENT_ORIGIN` | Allowed frontend origin for CORS | `http://localhost:5173` |
| `SEED_PASSWORD` | Password assigned to accounts created by the seed script | Set a private development password |
| `UPLOAD_DIR` | Optional upload directory override | `uploads` |

`UPLOAD_DIR` is optional; the server defaults to an `uploads` directory. Do not publish real credentials, production secrets, or private database connection strings.

## Seeded Development Accounts

After running the seed command, the development database contains:

| Account | Email |
|---|---|
| Administrator | `admin@civictrack.test` |
| Roads Officer | `roads@civictrack.test` |
| Sanitation Officer | `sanitation@civictrack.test` |
| Water Supply Officer | `water@civictrack.test` |
| Drainage Officer | `drainage@civictrack.test` |
| Electricity Officer | `electricity@civictrack.test` |

All accounts created by the seed script use the `SEED_PASSWORD` value from `server/.env`. These are local demonstration accounts, not production credentials. Change the seed password before creating them, and do not deploy these demo accounts to a public production environment.

Citizens can create their own accounts through the sign-up page.

## API Overview

All API routes are mounted under `/api`.

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `GET` | `/api/meta` | Retrieve categories, departments, and statuses | Public |
| `POST` | `/api/auth/register` | Register a citizen account | Public |
| `POST` | `/api/auth/login` | Log in and receive a token | Public |
| `GET` | `/api/auth/me` | Retrieve the current authenticated user | Authenticated |
| `GET` | `/api/issues` | List issues; supports status, category, reporter, officer, and page filters | Public |
| `GET` | `/api/issues/nearby` | Find nearby open issues of a category | Public |
| `GET` | `/api/issues/:id` | Retrieve one issue and its populated history | Public |
| `POST` | `/api/issues` | Create an issue with an optional photo | Citizen |
| `POST` | `/api/issues/:id/support` | Add or remove support for an open issue | Citizen |
| `PATCH` | `/api/issues/:id/assign` | Assign an issue to a department officer | Admin |
| `PATCH` | `/api/issues/:id/status` | Update issue status; can include an after-work photo | Admin or assigned officer, subject to status rules |
| `GET` | `/api/admin/stats` | Retrieve dashboard statistics | Admin |
| `GET` | `/api/admin/officers` | List officers | Admin |
| `POST` | `/api/admin/officers` | Create an officer account | Admin |

Authenticated requests use a bearer token:

```http
Authorization: Bearer <JWT_TOKEN>
```

Issue listing supports pagination and returns the issue collection together with `total`, `page`, and `pages` metadata. The API currently uses a page size of 50.

## Validation and Safeguards

The implementation includes several checks to protect the issue workflow:

- Passwords are hashed with bcryptjs.
- JWTs expire after seven days.
- Protected backend routes check authentication and user roles.
- The backend loads the current user for authenticated requests, so role changes can take effect without relying only on stale client-side role data.
- Public registration always creates a citizen account; it does not accept a requested admin/officer role.
- Officer assignment verifies both the officer role and matching department.
- Officers can update only issues assigned to them.
- Status changes are checked against the allowed status transitions.
- An administrator must provide a reason when rejecting an issue.
- Only a resolution update can include an after-work photograph.
- Issue title, description, category, and coordinates are validated by the data model and request logic.
- Nearby duplicate suggestions consider open reports in the same category within 100 metres.
- The support action prevents a reporter from supporting their own issue and prevents support on closed issues.
- Uploaded files are served from the configured upload directory.

## Testing and Build

Run the backend test suite from the project root:

```bash
npm test
```

This runs the server's Node.js test runner over files matching `server/tests/*.test.js`.

Build the frontend:

```bash
npm run build
```

For local development, use two terminals:

```bash
npm run server
```

```bash
npm run client
```

## AI-Assisted Development – Code0

Code0 in Visual Studio Code was used as a development assistant during the implementation of CivicTrack. Its role was to help explore implementation options, speed up routine coding, and identify possible issues. AI suggestions were reviewed in the context of the existing application rather than accepted blindly.

The following four examples describe relevant areas of the CivicTrack implementation. **Keep each entry only if it accurately reflects the work you personally did with Code0.** Update the wording if your actual prompts or verification steps were different.

| No. | Development activity | How Code0 assisted | Independent review and verification | Outcome |
|---|---|---|---|---|
| 1 | **Building the issue reporting workflow** | Used Code0 to help work through the React form structure for submitting a civic issue, including the title, description, category, optional photograph, and map-based location selection. It helped suggest how the form could collect the required values and send them to the backend. | Reviewed the generated code against the issue fields expected by the server, checked that the selected coordinates were included, and manually submitted a report through the application. Checked that the created issue appeared in the public issue list and map. | A citizen-facing issue reporting flow connected the form interface to the issue API. |
| 2 | **Connecting frontend pages with backend APIs** | Used Code0 to assist with frontend-to-backend integration, including request structure, API endpoint usage, and handling responses for issue lists, issue details, and authenticated actions. | Compared endpoint paths and request fields with the Express routes and controllers. Ran the client and server locally, exercised the relevant pages, and checked browser and terminal output when a request did not behave as expected. | The frontend could retrieve and display issue data from the backend and perform supported reporting actions. |
| 3 | **Authentication and role-based access** | Used Code0 to explore implementation patterns for login, registration, token handling, and protecting pages intended for citizens, officers, and administrators. | Checked the authentication flow against the backend middleware and role checks. Tested public registration and login, then checked that protected pages and API operations required the appropriate authenticated role. | The application supports separate citizen, officer, and administrator workflows, with authorization enforced by the backend. |
| 4 | **Map display, issue tracking, and dashboard presentation** | Used Code0 to help refine the presentation of issue information, including map markers, status/category filtering, personal reports, and dashboard summaries. | Ran the application with sample records, checked that markers and issue cards represented the same reports, tried the filters, and compared dashboard totals with the displayed sample data. | The interface presents reports geographically and provides users and administrators with clearer ways to follow issue status and view summary information. |

### What I learned from AI-assisted development

Using an AI coding assistant can make it faster to explore implementation approaches, understand unfamiliar code, and work through debugging ideas. However, generated code still needs to be checked against the actual project requirements. During development, I treated Code0 suggestions as starting points, reviewed how they fit with the existing React and Express structure, and used local execution and manual testing to check the resulting behaviour.

**Assessment note:** The table is a suggested write-up based on the features documented in this repository, not an activity log. Before submitting, confirm that these four activities match your real Code0 usage. Do not present an activity as AI-assisted if you implemented it without Code0.

## Current Scope and Future Improvements

The current repository focuses on the core reporting and department-handling workflow. Possible future improvements include:

- Add automated end-to-end tests for citizen, officer, and administrator journeys.
- Add stronger rate limiting and production security configuration.
- Add deployment instructions and a hosted demonstration.
- Add notification support when an issue is assigned or its status changes.
- Add richer search and geographic filtering.
- Improve accessibility and responsive behavior across more screen sizes.
- Add configurable administrative areas and department workflows.

These are potential improvements, not claims about features already implemented.

## Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make focused changes.
4. Run the available tests and frontend build.
5. Open a pull request with a clear description of the change.

## License

No license file is currently included in this repository. Unless a license is added, the source code remains under the repository owner's default copyright; do not assume it is open for reuse.
