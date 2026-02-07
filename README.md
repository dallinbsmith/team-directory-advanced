What:
A management dashboard for employees and supervisors alike.

Highlights:
Frontend — Next.js 15 on Vercel

- App router with Auth0 authentication via middleware
- Server-side proxy routes (/api/proxy/\*) inject access tokens before forwarding to the backend — keeps tokens out of client JavaScript
- React Query for data fetching, context providers for user/org state

Backend — Go API on AWS ECS Fargate OR Local Development with SQLite

- RESTful API plus a GraphQL endpoint
  Two backend paths for development purposes:
  PostgresQL Database: - PostgreSQL on RDS with golang-migrate for schema management - JWT validation against Auth0 - Sits behind an ALB with CloudFront for SSL termination on a custom domain
  SQLite Database - A SQLite database with seed data for easy development

Infrastructure

- ECR for container images
- S3 for avatar storage
- Vercel handles frontend CDN/deploys via git push
- Cloudfront SSL/HTTPS termination in front of the HTTP-only ALB

Core Features

- Employee/team management with org chart
- Calendar (tasks, meetings, time-off requests)
- Jira integration for ticket sync
- Invitation-based onboarding flow

Why:
After finding out the task, I wanted to use the time as an opportunity to build a tool I'd use based on past pain points.

Two major things that would help my workflow:

- At my last stop, I was incredibly accurate at roadmapping. However, I would be off when there would be employees that would take large blocks of time off that didn't get recorded somewhere.
- Org charts seemed to live in Figma files that changed constantly and drafts were only visible to a couple supervisors.

AI usage:
If you look at the Github lines committed (312,586++ 216,953--) you're probably wondering how I got all that code committed in a weeks time. Simply put, I'm a strong believer that modern Developers need to have a healthy workflow with AI. I think a healthy workflow is a balance between coding by hand, getting improvements via prompts and keeping a close eye on pattern implementation.

Difficulties:

- Wiring up all the different integrations was wildly time consuming (S3, ECS, Vercel, Cloudfront, Jira, Auth0) and it's incredibly time consuming to get all env vars wired up properly, and data flowing properly.
- Aligning SQLite and Postgres implementation to keep API contracts in place.
- Stale data. Balancing Auth tokens, GraphQL, Server Side components, refresh, local storage was a thorn throughout the project. This was the most recurring bug during the build.
- Jira complexities. While wiring up Jira was fun, Atlassian can be hyper tailored to each individual organization. Accommodating all those complexities became overwhelming.

Lessons:

- As always, be careful with being overly ambitious, because it can quickly bite you. Simplicity is always key. Feature stacking will always be exponential and not linear.

Next pieces to implement:

- Remove SQLite so there's only one backend to maintain moving forward
- Implement a good E2E testing suite (Playwright/Cypres/Selenium) to completely cover integration testing and serverside tests
- SSO validation
- Further Atlassian integration
  - Returning more data to get more granular with tasks/sprints/epics/audit logs
  - Write permissions within Jira so creating a task auto-populates Jira as well
- Offset-based pagination for time-off requests, Jira task lists, activity history (if implemented)
  - Move grouping into the backend then, if still needed performance optimization, filtering as well.
- Google Calendar/Outlook Calendar integration
  - Align calendar data to look like Outlook/Google so further automated updates could take place

## Tech Stack

### Backend

- **Framework**: Go 1.24 with Chi router
- **API**: REST + GraphQL (gqlgen)
- **Database**: PostgreSQL 16
- **Authentication**: Auth0 JWT validation
- **Storage**: AWS S3 for file uploads
- **Email**: Resend for transactional emails
- **Monitoring**: Prometheus metrics

### Frontend

- **Framework**: Next.js 15 with App Router (SSR)
- **State Management**: TanStack React Query
- **Authentication**: Auth0 Next.js SDK
- **Styling**: Tailwind CSS + custom theme system
- **Icons**: Lucide React
- **Testing**: Jest + React Testing Library (1750+ tests)

## Quick Start

Choose the setup that fits your needs:

| Option                   | Database   | Auth              | Best For                             |
| ------------------------ | ---------- | ----------------- | ------------------------------------ |
| **Option 1: Local Dev**  | SQLite     | Mock (auto-login) | Exploring the app, no setup required |
| **Option 2: Full Setup** | PostgreSQL | Auth0             | Production-like environment          |

---

## Option 1: Local Development (Recommended for Getting Started)

Get the app running in under a minute with zero external dependencies.

### Prerequisites

- **Go 1.22+** - [Download Go](https://go.dev/dl/)
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)

### Steps

```bash
# 1. Clone and navigate
git clone <repository-url>
cd smith-dallin-technical-assessment

# 2. Start everything with one command
npm run dev:local
```

That's it! The app will be running at **http://localhost:3000**.

You'll be auto-logged in as "Local Admin" (admin@localhost.dev).

### What Happens Behind the Scenes

The `npm run dev:local` command:

1. Creates a SQLite database if it doesn't exist
2. Runs migrations and seeds demo data
3. Starts the backend on http://localhost:8080
4. Starts the frontend on http://localhost:3000

### Demo Data Included

The local environment comes pre-seeded with:

- **20 users**: 1 admin, 5 supervisors, 14 employees
- **3 departments**: Engineering, Product, Design
- **10 squads/teams**: Distributed across departments
- **13 Jira issues**: Across 4 mock projects with 5 epics (different statuses)
- **8 time-off requests**: Approved, pending, and denied
- **8 tasks** and **6 meetings**: On the calendar
- **5 pending invitations**: For testing the invite flow

### Local Mode Differences

| Component        | Production    | Local Dev         |
| ---------------- | ------------- | ----------------- |
| Database         | PostgreSQL    | SQLite            |
| Authentication   | Auth0 JWT     | Auto-login (mock) |
| File Storage     | AWS S3        | Local filesystem  |
| Jira Integration | Real Jira API | Mock data from DB |

### Other Local Commands

```bash
# Re-seed the database (deletes and recreates all data)
npm run reset

# Just run the seed without starting servers
npm run seed

# Start only the backend
npm run backend

# Start only the frontend
npm run frontend
```

### Manual Setup (Alternative)

If you prefer to set environment variables manually:

**Backend** (create `backend/.env` from `backend/.env.local.example`):

```bash
LOCAL_DEV=true
LOCAL_DEV_AUTH=true
SQLITE_PATH=../data/local.db
PORT=8080
FRONTEND_URL=http://localhost:3000
S3_ENABLED=false
```

**Frontend** (create `frontend/.env.local` from `frontend/.env.local.localdev`):

```bash
NEXT_PUBLIC_LOCAL_DEV=true
LOCAL_DEV=true
NEXT_PUBLIC_API_URL=http://localhost:8080
# Auth0 placeholders (not validated in local mode)
AUTH0_SECRET=any-value
AUTH0_BASE_URL=http://localhost:3000
AUTH0_ISSUER_BASE_URL=https://placeholder.auth0.com
AUTH0_CLIENT_ID=placeholder
AUTH0_CLIENT_SECRET=placeholder
AUTH0_AUDIENCE=https://placeholder
```

Then run each server manually:

```bash
# Terminal 1 - Backend
cd backend && go run cmd/server/main.go

# Terminal 2 - Frontend
cd frontend && npm run dev
```

---

## Option 2: Full Setup (PostgreSQL + Auth0)

For a production-like environment with real authentication.

### Prerequisites

- **Go 1.22+** - [Download Go](https://go.dev/dl/)
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)
- **PostgreSQL 16** - via Homebrew (macOS) or Docker
- **Auth0 account** - [Sign up for free](https://auth0.com/signup)

### Step 1: Clone and Navigate

```bash
git clone <repository-url>
cd smith-dallin-technical-assessment
```

### Step 2: Set Up PostgreSQL

Choose **one** of the following options:

#### Option A: Homebrew (macOS)

```bash
# Install PostgreSQL
brew install postgresql@16

# Start the PostgreSQL service
brew services start postgresql@16

# Create the database (replace YOUR_USERNAME with output of `whoami`)
/opt/homebrew/opt/postgresql@16/bin/createdb manager_dashboard
```

To verify it's running:

```bash
brew services list | grep postgresql
```

#### Option B: Docker

```bash
docker compose up -d
```

To verify it's running:

```bash
docker ps | grep postgres
```

### Step 3: Configure Auth0

You need to create both an **Application** and an **API** in Auth0.

#### 3.1 Create an Auth0 Account

1. Go to [Auth0 Dashboard](https://manage.auth0.com/)
2. Sign up or log in

#### 3.2 Create a New Application

1. In the sidebar, go to **Applications** → **Applications**
2. Click **+ Create Application**
3. Enter a name (e.g., "Manager Dashboard")
4. Select **Regular Web Applications**
5. Click **Create**

#### 3.3 Configure Application Settings

In your new application's **Settings** tab, scroll down and set:

| Setting                   | Value                                     |
| ------------------------- | ----------------------------------------- |
| **Allowed Callback URLs** | `http://localhost:3000/api/auth/callback` |
| **Allowed Logout URLs**   | `http://localhost:3000`                   |
| **Allowed Web Origins**   | `http://localhost:3000`                   |

Click **Save Changes** at the bottom.

#### 3.4 Copy Your Application Credentials

From the **Settings** tab, copy these values (you'll need them later):

- **Domain** (e.g., `your-tenant.us.auth0.com`)
- **Client ID**
- **Client Secret**

#### 3.5 Create an API

1. In the sidebar, go to **Applications** → **APIs**
2. Click **+ Create API**
3. Enter:
   - **Name**: `Manager Dashboard API`
   - **Identifier**: `https://manager-dashboard-api` (this is your "audience")
   - **Signing Algorithm**: RS256
4. Click **Create**

Copy the **Identifier** - this is your `AUTH0_AUDIENCE`.

### Step 4: Set Up the Backend

```bash
cd backend

# Copy the environment template
cp .env.example .env
```

Edit `backend/.env` with your values:

```bash
PORT=8080

# Database URL
# For Homebrew: postgres://YOUR_MAC_USERNAME@localhost:5432/manager_dashboard?sslmode=disable
# For Docker:   postgres://postgres:postgres@localhost:5432/manager_dashboard?sslmode=disable
#
# To find your Mac username, run: whoami
DATABASE_URL=postgres://YOUR_MAC_USERNAME@localhost:5432/manager_dashboard?sslmode=disable

# Auth0 Configuration (from Step 3)
AUTH0_DOMAIN=your-tenant.us.auth0.com
AUTH0_AUDIENCE=https://manager-dashboard-api
AUTH0_CLIENT_ID=your-client-id

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000
```

Install dependencies and start the server:

```bash
# Download Go dependencies
go mod download

# Start the backend server
go run cmd/server/main.go
```

You should see:

```
2024/xx/xx xx:xx:xx Server starting on port 8080
```

Keep this terminal running and open a new one for the frontend.

### Step 5: Set Up the Frontend

```bash
cd frontend

# Copy the environment template
cp .env.local.example .env.local
```

Generate a secret for Auth0 session encryption:

```bash
openssl rand -hex 32
```

Edit `frontend/.env.local` with your values:

```bash
# Paste the output from openssl rand -hex 32
AUTH0_SECRET=your-generated-32-byte-hex-string

# Base URL for your app
AUTH0_BASE_URL=http://localhost:3000

# Auth0 Configuration (from Step 3)
AUTH0_ISSUER_BASE_URL=https://your-tenant.us.auth0.com
AUTH0_CLIENT_ID=your-client-id
AUTH0_CLIENT_SECRET=your-client-secret
AUTH0_AUDIENCE=https://manager-dashboard-api

# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8080
```

Install dependencies and start the dev server:

```bash
# Install Node.js dependencies
npm install

# Start the frontend dev server
npm run dev
```

You should see:

```
▲ Next.js 15.x.x
- Local:        http://localhost:3000
```

### Step 6: Open the App

1. Open your browser to **http://localhost:3000**
2. Click **Sign in with Auth0**
3. Create an account or sign in
4. You'll be redirected to the dashboard

---

## Docker Development (PostgreSQL Parity)

For development with PostgreSQL (matching production more closely), use Docker Compose:

### Quick Start (Docker)

```bash
# Start all services (PostgreSQL, backend, frontend)
./scripts/dev-docker.sh up

# Or use npm script
npm run dev:docker
```

This starts:

- **PostgreSQL 16** on port 5432
- **Backend** on port 8080 (with hot reload)
- **Frontend** on port 3000 (with hot reload)

### Docker Commands

```bash
# Start services
./scripts/dev-docker.sh up

# Stop services
./scripts/dev-docker.sh down

# View logs
./scripts/dev-docker.sh logs

# Rebuild containers (after dependency changes)
./scripts/dev-docker.sh build

# Reset database (delete volume and restart)
./scripts/dev-docker.sh reset
```

### Environment Templates

The backend provides multiple environment templates:

| File                              | Purpose                                            |
| --------------------------------- | -------------------------------------------------- |
| `backend/.env.example`            | Comprehensive template with all options documented |
| `backend/.env.local.example`      | Minimal local development config                   |
| `backend/.env.production.example` | Production deployment template                     |

### Configuration Validation

The backend validates critical configuration on startup in production mode. Missing required values will cause the server to fail fast with clear error messages.

### Files Location

| Data            | Location                   |
| --------------- | -------------------------- |
| SQLite Database | `data/local.db`            |
| Avatar Uploads  | `backend/uploads/avatars/` |

---

## Project Structure

```
├── backend/                    # Go API server
│   ├── cmd/
│   │   ├── server/            # Entry point (main.go)
│   │   ├── seed/              # Production database seeding
│   │   └── seed-local/        # Local dev database seeding
│   ├── config/                # Environment configuration
│   ├── Dockerfile.dev         # Development Dockerfile with hot reload
│   └── internal/
│       ├── app/               # Application setup and routing
│       ├── apperrors/         # Custom error types
│       ├── auth0/             # Auth0 Management API client
│       ├── cache/             # In-memory caching layer
│       ├── database/          # Database connection & repositories
│       │   ├── migrations/         # PostgreSQL migrations
│       │   ├── migrations_sqlite/  # SQLite migrations
│       │   ├── dbx/                # Database abstraction layer
│       │   ├── seed/               # Seed data for local development
│       │   └── MIGRATIONS.md       # Migration documentation
│       ├── graph/             # GraphQL schema and resolvers
│       ├── handlers/          # REST API handlers
│       ├── jira/              # Jira integration client
│       ├── logger/            # Structured logging with slog
│       ├── middleware/        # Auth0 JWT validation, logging, rate limiting
│       ├── models/            # User/Employee data models
│       ├── oauth/             # OAuth state management
│       ├── repository/        # Repository interfaces for testing
│       │   └── mocks/         # Mock implementations
│       ├── services/          # Business logic layer
│       ├── storage/           # S3 file storage service
│       └── testing/           # Integration test infrastructure
│
├── frontend/                   # Next.js application
│   ├── app/                   # Next.js App Router
│   │   ├── (pages)/           # Page routes
│   │   │   └── (dashboard)/   # Dashboard layout group
│   │   │       ├── calendar/  # Calendar page (co-located)
│   │   │       │   ├── page.tsx
│   │   │       │   ├── components/
│   │   │       │   ├── types.ts
│   │   │       │   ├── api.ts
│   │   │       │   └── hooks.ts
│   │   │       ├── time-off/  # Time off page (co-located)
│   │   │       ├── orgchart/  # Org chart page (co-located)
│   │   │       ├── teams/     # Teams management page
│   │   │       └── settings/  # Settings page
│   │   └── api/               # API routes (Auth0, proxy)
│   │
│   ├── shared/                # Shared code across pages
│   │   ├── types/             # Shared TypeScript types (User, Squad, etc.)
│   │   └── common/            # Shared UI components (Avatar, Pagination, etc.)
│   │
│   ├── components/            # Global UI components (BaseModal, Button, etc.)
│   │   └── __tests__/         # Component unit tests
│   ├── hooks/                 # Global React hooks
│   │   ├── queries/           # React Query hooks
│   │   │   └── __tests__/     # Query hook tests
│   │   ├── mutations/         # Mutation hooks
│   │   └── __tests__/         # Hook tests
│   ├── lib/                   # Utilities
│   │   ├── api.ts             # Client-side API utilities
│   │   ├── graphql.ts         # GraphQL client and queries
│   │   ├── styles.ts          # Reusable Tailwind style constants
│   │   ├── utils.ts           # Utility functions (cn, formatters)
│   │   ├── server-actions.ts  # Shared Server Action utilities
│   │   ├── test-utils.tsx     # React Query test utilities
│   │   └── __tests__/         # Utility tests
│   ├── providers/             # React context providers
│   │   └── __tests__/         # Provider tests
│   └── test-utils/            # Testing utilities and wrappers
│
├── docker-compose.yml         # PostgreSQL container (production-like)
├── docker-compose.dev.yml     # Full development stack with hot reload
├── scripts/
│   ├── dev-docker.sh          # Docker development helper script
│   ├── check-migration-parity.sh  # Migration consistency checker
│   └── ...                    # Other utility scripts
└── README.md
```

### Frontend Architecture

The frontend follows a **co-located architecture** where each page folder contains everything it needs:

```
app/(pages)/(dashboard)/time-off/
├── page.tsx            # Server Component (data fetching)
├── TimeOffPageClient.tsx # Client Component (interactivity)
├── loading.tsx         # Loading UI (shown during navigation)
├── error.tsx           # Error boundary (graceful error handling)
├── actions.ts          # Server Actions (mutations)
├── components/         # Page-specific React components
│   ├── TimeOffRequestForm.tsx
│   ├── TimeOffRequestList.tsx
│   └── ...
├── types.ts            # TypeScript types for this page
├── api.ts              # API functions (server-side fetching)
├── hooks.ts            # React Query hooks for client-side data
└── index.ts            # Barrel export for clean imports
```

**Benefits:**

- **Co-location**: Page, components, types, API, and hooks all live together
- **Clear boundaries**: Each page folder is self-contained
- **Easy navigation**: Find everything related to a feature in one place
- **Shared code**: Common types and components live in `shared/`

### Next.js 15 Optimizations

The frontend leverages Next.js 15 App Router features for optimal performance:

#### Server Components

Pages use React Server Components for server-side data fetching, reducing client-side JavaScript:

```
app/(pages)/(dashboard)/calendar/
├── page.tsx              # Server Component - fetches data on server
├── CalendarPageClient.tsx # Client Component - handles interactivity
└── components/           # Mix of server and client components
```

#### Server Actions

Mutations use Next.js Server Actions instead of client-side API calls:

```typescript
// app/(pages)/(dashboard)/calendar/actions.ts
"use server";

export async function createMeetingAction(
  data: CreateMeetingRequest,
): Promise<ActionResult<Meeting>> {
  const res = await authPost("/api/calendar/meetings", data);
  // ...
  revalidatePath("/calendar");
  return success(meeting);
}
```

**Server Actions are implemented for:**

- Calendar (tasks, meetings, responses)
- Time-off (requests, reviews, cancellations)
- Org chart (drafts, changes, squads, departments)
- Invitations (create, revoke)

#### Shared Server Action Utilities

Common patterns are centralized in `lib/server-actions.ts`:

```typescript
import {
  authPost,
  authPut,
  authDelete,
  success,
  failure,
} from "@/lib/server-actions";

// Type-safe results
type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

// Authenticated fetch helpers
const res = await authPost("/api/endpoint", body);
return success(data); // or failure("error message")
```

#### Suspense Boundaries & Loading States

Each route has dedicated loading and error states:

```
app/(pages)/(dashboard)/calendar/
├── loading.tsx   # Skeleton UI shown during navigation
├── error.tsx     # Error boundary for graceful error handling
└── page.tsx
```

**Dashboard uses code splitting with React.lazy():**

```typescript
const JiraTasks = lazy(() => import("./components/JiraTasks"));
const CalendarWidget = lazy(() => import("./components/CalendarWidget"));

<Suspense fallback={<JiraTasksSkeleton />}>
  <JiraTasks />
</Suspense>
```

#### Performance Benefits

| Optimization               | Benefit                                       |
| -------------------------- | --------------------------------------------- |
| Server Components          | Reduced client JS bundle, faster initial load |
| Server Actions             | Type-safe mutations, automatic revalidation   |
| Suspense boundaries        | Non-blocking UI, progressive loading          |
| Code splitting             | Lazy-loaded widgets, smaller initial bundle   |
| Route-level loading states | Instant navigation feedback                   |

### Style System

The frontend uses a centralized style system for consistent theming:

#### `cn()` Utility (`lib/utils.ts`)

Combines `clsx` and `tailwind-merge` for intelligent class name handling:

```typescript
import { cn } from "@/lib/utils";

// Merge classes with conflict resolution
<div className={cn("p-4 bg-blue-500", isActive && "bg-green-500")} />
```

#### Style Constants (`lib/styles.ts`)

Reusable Tailwind style constants for consistent UI:

```typescript
import { button, badge, cardBase, widgetContainer } from "@/lib/styles";

// Buttons
<button className={cn(button, "w-full")}>Submit</button>

// Badges
<span className={badgePrimary}>Active</span>
<span className={badgeSupervisor}>Supervisor</span>

// Cards and containers
<div className={cn(cardBase, "rounded-lg p-4")}>Content</div>
<div className={widgetContainer}>Widget</div>
```

Available style categories:

- **Buttons**: `button`, `buttonDanger`, `buttonGhost`, `buttonIcon`
- **Badges**: `badge`, `badgePrimary`, `badgeSupervisor`, `badgeAdmin`
- **Pills**: `pillSupervisor`, `pillAdmin`, `pillEmployee`
- **Cards**: `cardBase`, `cardHover`, `cardInteractive`
- **Containers**: `widgetContainer`, `widgetHeader`, `widgetFooter`
- **Tables**: `tableHeader`, `tableHeaderSortable`
- **Form inputs**: `input`, `inputError`

---

## API Endpoints

The application provides both **REST** and **GraphQL** APIs.

### GraphQL API

The GraphQL endpoint is available at `/graphql` (POST requests require Auth0 Bearer token).

A GraphQL Playground is available at `http://localhost:8080/graphql` (GET request) for exploring the schema.

**Queries:**

```graphql
# Get all employees (supervisors see direct reports, employees see themselves)
query {
  employees {
    id
    email
    first_name
    last_name
    role
    department
    supervisor {
      id
      first_name
      last_name
    }
  }
}

# Get a single employee by ID
query {
  employee(id: "1") {
    id
    email
    first_name
    last_name
    direct_reports {
      id
      first_name
      last_name
    }
  }
}

# Get current authenticated user
query {
  me {
    id
    email
    first_name
    last_name
    role
  }
}
```

**Mutations:**

```graphql
# Create a new employee
mutation {
  createEmployee(
    input: {
      email: "new@example.com"
      first_name: "John"
      last_name: "Doe"
      role: employee
      department: "Engineering"
    }
  ) {
    id
    email
  }
}

# Update an employee
mutation {
  updateEmployee(id: "1", input: { department: "Marketing" }) {
    id
    department
  }
}

# Delete an employee
mutation {
  deleteEmployee(id: "1")
}
```

### REST API

All REST endpoints require a valid Auth0 Bearer token in the `Authorization` header.

| Method | Endpoint           | Description                                                               |
| ------ | ------------------ | ------------------------------------------------------------------------- |
| GET    | `/api/me`          | Get current authenticated user                                            |
| GET    | `/api/employees`   | Get direct reports (supervisors see their team, employees see themselves) |
| GET    | `/api/users`       | Get all users                                                             |
| GET    | `/api/users/:id`   | Get user by ID                                                            |
| POST   | `/api/users`       | Create new user (supervisors only)                                        |
| PUT    | `/api/users/:id`   | Update user                                                               |
| DELETE | `/api/users/:id`   | Delete user (supervisors only, their direct reports)                      |
| GET    | `/api/supervisors` | Get all supervisors                                                       |
| GET    | `/health`          | Health check (no auth required)                                           |

---

## Features

### Core Features

- **Auth0 Authentication**: Secure login via Auth0 Universal Login
- **Role-Based Access Control**: Supervisors see their direct reports (employees and other supervisors), employees see only themselves
- **Auto-Provisioning**: Users are automatically created in the database on first login
- **Search & Filter**: Client-side filtering by name, email, or department
- **Department Grouping**: Employees are grouped by department in the list view
- **Responsive Design**: Works on desktop and mobile devices
- **Impersonation Mode**: Supervisors and admins can view the app as any employee to see their calendar, Jira tasks, and time-off requests

### Performance Features

- **Server Components**: Data fetched on the server for fast initial load
- **Server Actions**: Type-safe mutations with automatic cache revalidation
- **Suspense Boundaries**: Progressive loading with skeleton UIs
- **Code Splitting**: Lazy-loaded dashboard widgets for smaller bundles
- **Route-Level Loading States**: Instant navigation feedback

---

## Troubleshooting

### "Connection refused" errors

- Make sure PostgreSQL is running: `brew services list` or `docker ps`
- Verify your `DATABASE_URL` has the correct username

### "Invalid token" errors

- Verify `AUTH0_DOMAIN` and `AUTH0_AUDIENCE` match in both backend and frontend
- Make sure you created an **API** in Auth0 (not just an Application)

### "Callback URL mismatch" errors

- Check that `http://localhost:3000/api/auth/callback` is in your Auth0 Application's Allowed Callback URLs

### Frontend shows "Failed to load dashboard data"

- Make sure the backend is running on port 8080
- Check the backend terminal for error messages

### "Too Many Requests" errors (local dev)

Rate limiting is relaxed in local development mode. If you see 429 errors, ensure your backend is running with `LOCAL_DEV=true`.

### Clear Next.js cache

If you see stale errors after making changes:

```bash
rm -rf frontend/.next
npm run dev
```

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable          | Required | Description                                              |
| ----------------- | -------- | -------------------------------------------------------- |
| `PORT`            | No       | Server port (default: 8080)                              |
| `DATABASE_URL`    | Yes      | PostgreSQL connection string                             |
| `AUTH0_DOMAIN`    | Yes      | Your Auth0 tenant domain (e.g., `tenant.us.auth0.com`)   |
| `AUTH0_AUDIENCE`  | Yes      | Your Auth0 API identifier                                |
| `AUTH0_CLIENT_ID` | Yes      | Your Auth0 application client ID                         |
| `FRONTEND_URL`    | No       | Frontend URL for CORS (default: `http://localhost:3000`) |

### Frontend (`frontend/.env.local`)

| Variable                | Required | Description                                                   |
| ----------------------- | -------- | ------------------------------------------------------------- |
| `AUTH0_SECRET`          | Yes      | Session encryption key (generate with `openssl rand -hex 32`) |
| `AUTH0_BASE_URL`        | Yes      | Your app's base URL (`http://localhost:3000`)                 |
| `AUTH0_ISSUER_BASE_URL` | Yes      | Auth0 tenant URL (`https://tenant.us.auth0.com`)              |
| `AUTH0_CLIENT_ID`       | Yes      | Auth0 application client ID                                   |
| `AUTH0_CLIENT_SECRET`   | Yes      | Auth0 application client secret                               |
| `AUTH0_AUDIENCE`        | Yes      | Auth0 API identifier                                          |
| `NEXT_PUBLIC_API_URL`   | Yes      | Backend API URL (`http://localhost:8080`)                     |

---

## Development

### Running Both Servers

You need two terminal windows:

**Terminal 1 - Backend:**

```bash
cd backend
go run cmd/server/main.go
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm run dev
```

### Database Migrations

Migrations run automatically when the backend starts using [golang-migrate](https://github.com/golang-migrate/migrate). The application supports dual database backends with separate migration files:

| Database   | Directory                                      | Used For                 |
| ---------- | ---------------------------------------------- | ------------------------ |
| PostgreSQL | `backend/internal/database/migrations/`        | Production, Docker dev   |
| SQLite     | `backend/internal/database/migrations_sqlite/` | Local dev without Docker |

**Migration files follow the naming convention:**

```
000001_initial_schema.up.sql    # Apply migration
000001_initial_schema.down.sql  # Rollback migration
```

**To add a new migration:**

1. Create PostgreSQL migration files with the next sequence number:
   - `migrations/000003_add_feature.up.sql`
   - `migrations/000003_add_feature.down.sql`
2. Create corresponding SQLite migration files:
   - `migrations_sqlite/000003_add_feature.up.sql`
   - `migrations_sqlite/000003_add_feature.down.sql`
3. Run the parity check to verify consistency:
   ```bash
   ./scripts/check-migration-parity.sh
   ```
4. Restart the server - migrations run automatically on startup

**Migration parity check:**

```bash
# Verify PostgreSQL and SQLite migrations are in sync
./scripts/check-migration-parity.sh
```

For detailed migration documentation including type conversion guides, see `backend/internal/database/MIGRATIONS.md`.

**Migration tracking:**

- golang-migrate creates a `schema_migrations` table to track applied versions
- Migrations are idempotent - running the server multiple times is safe

### Adding New Users as Supervisors

By default, new users are created with the `employee` role. To make a user a supervisor, you can update their role directly in the database:

```sql
UPDATE users SET role = 'supervisor' WHERE email = 'user@example.com';
```

### Setting Up Supervisor Hierarchies

Supervisors can manage both employees and other supervisors. To assign a supervisor to a user:

```sql
-- Get the supervisor's ID first
SELECT id FROM users WHERE email = 'supervisor@example.com';

-- Then assign that supervisor to another user (employee or supervisor)
UPDATE users SET supervisor_id = <supervisor_id> WHERE email = 'employee@example.com';
```

---

## Testing

### Frontend Tests

The frontend has comprehensive test coverage with 1750+ tests across 60+ test files.

```bash
cd frontend

# Run all tests
npm test

# Run tests in watch mode (for development)
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run tests in CI mode
npm run test:ci
```

**Test Structure:**

```
frontend/
├── components/__tests__/           # Component tests
├── hooks/__tests__/                # Hook tests
├── hooks/queries/__tests__/        # React Query hook tests
├── lib/__tests__/                  # Utility tests
├── providers/__tests__/            # Provider tests
└── lib/test-utils.tsx              # Testing utilities
```

**Test Utilities:**

```typescript
import { render, createWrapper, mockUser } from "@/lib/test-utils";

// Render with all providers (Auth0, React Query, etc.)
render(<MyComponent />);

// Create a React Query wrapper for hook testing
const wrapper = createWrapper();
const { result } = renderHook(() => useMyHook(), { wrapper });
```

### Backend Tests

The backend includes unit tests, SQL translation tests, and integration tests.

```bash
cd backend

# Run unit tests
go test ./...

# Run SQL translation tests
go test ./internal/database/dbx/...

# Run integration tests (uses SQLite by default)
go test -tags=integration ./...

# Run integration tests against PostgreSQL
TEST_DATABASE_URL=postgres://... go test -tags=integration ./...
```

**Test Structure:**

```
backend/
├── internal/database/
│   ├── users_test.go              # Repository unit tests
│   └── dbx/
│       └── sqlite_test.go         # SQL translation tests
├── internal/handlers/
│   └── handlers_integration_test.go  # Integration tests
└── internal/testing/
    └── integration.go             # Test infrastructure
```

**Integration Test Infrastructure:**

Integration tests use a shared test infrastructure that supports both SQLite and PostgreSQL:

```go
func TestSomething(t *testing.T) {
    testDB := testutil.SetupTestDB(t)
    defer testDB.Cleanup()

    // Seed test data
    userID, _ := testutil.SeedTestUser(ctx, testDB.DB, "test@example.com", "John", "Doe", "admin")

    // Run tests...
}
```

### Code Quality

```bash
# Frontend linting
cd frontend && npm run lint

# Format code with Prettier
npx prettier --write .

# Backend linting (if golangci-lint is installed)
cd backend && golangci-lint run
```
# team-directory-advanced
# team-directory-advanced
