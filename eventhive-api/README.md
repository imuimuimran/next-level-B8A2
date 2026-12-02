# EventHive — Event & Ticket Booking Platform

A scalable, modular RESTful backend API for managing community events, ticket reservations, seat availability, and role-based event organization.

## Project Overview

EventHive is an event and ticket booking platform built with Node.js, TypeScript, Express.js, and PostgreSQL.

It provides two user roles:

- **Attendee:** Register, log in, browse and search events, book tickets, view booking history, and cancel bookings.
- **Organizer:** All attendee permissions, plus the ability to create, update, and delete their own events. Organizers cannot book tickets for their own events.

The application uses JWT-based authentication, role-based authorization, database constraints, and transactional booking operations to maintain data integrity and prevent overselling.

## Live Deployment

**Live API:** https://eventhive-api-hcsq.onrender.com

**API Base URL:**

```text
https://eventhive-api-hcsq.onrender.com/api/v1
```

**GitHub Repository:** https://github.com/imuimuimran/next-level-B8A2

**Interview Video:** [Add your interview video link here]

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js 24.x | JavaScript runtime |
| TypeScript | Strictly typed development |
| Express.js 5.x | REST API framework |
| PostgreSQL | Relational database |
| pg | Native PostgreSQL connection pool |
| bcrypt | Password hashing |
| jsonwebtoken | JWT authentication |
| Zod | Request validation |
| dotenv | Environment configuration |
| tsx | Development server |
| tsup | Production build |

## Project Architecture

EventHive follows a feature-based modular and layered architecture.

```text
eventhive-api/
├── database/
│   └── schema.sql
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── authorize.middleware.ts
│   │   └── error.middleware.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.validation.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.controller.ts
│   │   │   └── auth.route.ts
│   │   ├── event/
│   │   │   ├── event.validation.ts
│   │   │   ├── event.repository.ts
│   │   │   ├── event.service.ts
│   │   │   ├── event.controller.ts
│   │   │   └── event.route.ts
│   │   └── booking/
│   │       ├── booking.validation.ts
│   │       ├── booking.repository.ts
│   │       ├── booking.service.ts
│   │       ├── booking.controller.ts
│   │       └── booking.route.ts
│   ├── types/
│   │   └── express/
│   │       └── index.d.ts
│   ├── utils/
│   │   └── app-error.ts
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── tsup.config.ts
└── README.md
```

The application follows this request flow:

```text
Route
  ↓
Controller
  ↓
Service
  ↓
Repository
  ↓
PostgreSQL Database
```

## Features

### Authentication and Authorization
- User registration and login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Role-based access control.
- Supports both Bearer and raw JWT authorization headers.

### Event Management
- Create events as an organizer.
- Retrieve all events.
- Search events by title or description.
- Retrieve individual event details with organizer information.
- Update event information.
- Delete events subject to booking restrictions.
- Manage seat capacity while preserving confirmed bookings.

### Ticket Booking
- Book tickets for available events.
- Automatically calculate booking prices.
- Validate available seats.
- Prevent organizers from booking their own events.
- View personal booking history.
- Cancel bookings and restore available seats.

### Data Integrity and Security
- PostgreSQL CHECK, UNIQUE, NOT NULL, and foreign key constraints.
- Parameterized SQL queries.
- Database transactions for booking and cancellation.
- Centralized error handling.
- Resource ownership validation.
- Automatic timestamps.

## Database Design

The application uses three PostgreSQL tables:

| Table | Description |
|---|---|
| users | Stores user accounts, hashed passwords, and roles |
| events | Stores event details, organizer references, and seat inventory |
| bookings | Stores ticket reservations, prices, and booking status |

### Database Relationships

- One organizer can create multiple events.
- One attendee can create multiple bookings.
- Each event can have multiple bookings.
- Events reference their organizers through `organizer_id`.
- Bookings reference users and events through foreign keys.

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js 22.x or 24.x
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/imuimuimran/next-level-B8A2.git
```

### 2. Navigate to the Backend Directory

```bash
cd next-level-B8A2/eventhive-api
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create your local `.env` file using `.env.example` as a template.

```bash
cp .env.example .env
```

On Windows PowerShell, you can also use:

```powershell
Copy-Item .env.example .env
```

Configure the following variables in `.env`:

```env
PORT=5000

DATABASE_URL=postgresql://username:password@localhost:5432/eventhive

JWT_SECRET=your_secure_jwt_secret_at_least_32_characters

JWT_EXPIRES_IN=7d
```

**Important:**
- Replace the database connection details with your own PostgreSQL credentials.
- Use a strong, private JWT secret of at least 32 characters.
- Never commit your `.env` file or expose database credentials.
- The `.env.example` file should contain placeholders only.

### 5. Create the Database

Create a PostgreSQL database named:

```sql
CREATE DATABASE eventhive;
```

Execute the database schema file to create the required tables, constraints, and timestamp triggers.

From the project directory:

```bash
psql -U postgres -d eventhive -f database/schema.sql
```

Adjust the PostgreSQL username if necessary.

### 6. Run the Development Server

```bash
npm run dev
```

The development server starts using `tsx`.

### 7. TypeScript Type Checking

```bash
npm run typecheck
```

### 8. Build the Production Application

```bash
npm run build
```

### 9. Run the Production Server

```bash
npm start
```

## Available NPM Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run typecheck` | Checks TypeScript types |
| `npm run build` | Builds the production application |
| `npm start` | Starts the production server |

## Environment Variables

| Variable | Description | Required |
|---|---|---|
| `PORT` | Server port; defaults to 5000 locally | No |
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `JWT_SECRET` | Secret used to sign and verify JWTs | Yes |
| `JWT_EXPIRES_IN` | JWT expiration duration; defaults to 7d | No |

## API Documentation

**Base URL:**

```text
https://eventhive-api-hcsq.onrender.com/api/v1
```

All request and response examples below use JSON.

### Authentication

#### 1. Register a User

`POST /auth/signup`

**Access:** Public

**Request Body:**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

The `role` field is optional and defaults to `attendee`. Accepted roles are `attendee` and `organizer`.

**Success Response — 201 Created**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Possible Errors:** `400` validation failure, `409` duplicate email.

#### 2. Login a User

`POST /auth/login`

**Access:** Public

**Request Body:**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Success Response — 200 OK**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Possible Errors:** `400` validation failure, `401` invalid credentials.

### Events

#### 3. Create an Event

`POST /events`

**Access:** Authenticated organizer only.

**Authorization Header:**

```text
Authorization: Bearer <JWT_TOKEN>
```

A raw JWT in the Authorization header is also accepted.

**Request Body:**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TypeScript patterns.",
  "category": "tech",
  "date": "2027-02-15T18:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

The `organizer_id` is extracted from the authenticated JWT. `available_seats` is initialized to `total_seats`.

**Success Response — 201 Created**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TypeScript patterns.",
    "category": "tech",
    "date": "2027-02-15T18:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Possible Errors:** `400` validation failure, `401` unauthorized, `403` insufficient role permissions.

#### 4. Get All Events

`GET /events`

**Access:** Public

**Optional Query Parameter:**

```text
GET /events?search=TypeScript
```

The search performs a case-insensitive partial match against event titles and descriptions. Results are ordered by newest first.

**Success Response — 200 OK**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TypeScript patterns.",
      "category": "tech",
      "date": "2027-02-15T18:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200 OK` with `"data": []`.

#### 5. Get a Single Event

`GET /events/:id`

**Access:** Public

Example:

```text
GET /events/1
```

**Success Response — 200 OK**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TypeScript patterns.",
    "category": "tech",
    "date": "2027-02-15T18:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Possible Errors:** `400` invalid ID, `404` event not found.

#### 6. Update an Event

`PATCH /events/:id`

**Access:** Authenticated organizer who owns the event.

**Request Body:**

At least one permitted field is required.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Permitted fields:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

When `total_seats` changes, available seats are recalculated based on confirmed tickets already sold. The operation is rejected if the new capacity is lower than the number of confirmed tickets.

Changing an event price affects future bookings only. Existing booking prices remain unchanged.

**Success Response — 200 OK**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TypeScript patterns.",
    "category": "tech",
    "date": "2027-02-15T18:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Possible Errors:** `400` invalid input or capacity below tickets sold, `401` unauthorized, `403` not the owner, `404` event not found.

#### 7. Delete an Event

`DELETE /events/:id`

**Access:** Authenticated organizer who owns the event.

An event with confirmed bookings cannot be deleted. Remaining cancelled bookings are removed through the database cascade relationship when deletion is allowed.

**Success Response — 200 OK**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Possible Errors:** `400` event has confirmed bookings, `401` unauthorized, `403` not the owner, `404` event not found.

### Bookings

#### 8. Book Event Tickets

`POST /bookings`

**Access:** Authenticated attendee or organizer.

**Request Body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Business rules:

- The event must exist.
- An organizer cannot book their own event.
- The event date must not have passed.
- Sufficient available seats must exist.
- The total price is calculated automatically.
- Available seats are decremented within a database transaction.

**Success Response — 201 Created**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Possible Errors:** `400` invalid input, insufficient seats, or event already passed; `401` unauthorized; `403` organizer booking their own event; `404` event not found.

#### 9. Get User Bookings

`GET /bookings`

**Access:** Any authenticated user.

Returns only the authenticated user's bookings, newest first.

**Success Response — 200 OK**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2027-02-15T18:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty result returns `200 OK` with `"data": []`.

**Possible Errors:** `401` unauthorized.

#### 10. Cancel a Booking

`PATCH /bookings/:id/cancel`

**Access:** Authenticated user who owns the booking.

Example:

```text
PATCH /bookings/1/cancel
```

Business rules:

- The booking must exist.
- The authenticated user must own the booking.
- An already cancelled booking cannot be cancelled again.
- The event date must not have passed.
- Available seats are restored within a database transaction.

**Success Response — 200 OK**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Possible Errors:** `400` invalid ID or event already passed, `401` unauthorized, `403` booking belongs to another user, `404` booking not found, `409` booking already cancelled.

## Authentication Guide

Protected endpoints require a valid JWT in the `Authorization` header.

Preferred format:

```text
Authorization: Bearer <JWT_TOKEN>
```

The API also accepts:

```text
Authorization: <JWT_TOKEN>
```

The JWT payload contains:

```json
{
  "id": 1,
  "role": "organizer"
}
```

### Role Permissions

| Operation | Public | Attendee | Organizer |
|---|---|---|---|
| Sign up / Login | Yes | Yes | Yes |
| View / Search Events | Yes | Yes | Yes |
| Create Events | No | No | Yes |
| Update Own Events | No | No | Yes |
| Delete Own Events | No | No | Yes |
| Book Tickets | No | Yes | Yes, except own events |
| View Own Bookings | No | Yes | Yes |
| Cancel Own Bookings | No | Yes | Yes |

## Standard Response Formats

### Success Response

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

The `errors` property is optional for business-rule errors.

The API does not expose stack traces or raw SQL errors in client responses.

## HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created successfully |
| 400 | Validation failure or business-rule violation |
| 401 | Missing, expired, or invalid authentication token |
| 403 | Insufficient permissions or ownership |
| 404 | Requested resource not found |
| 409 | Duplicate email or conflicting resource state |
| 500 | Unexpected server or database error |

## Deployment

### Backend Hosting

The EventHive backend is deployed on **Render**.

Live URL:

https://eventhive-api-hcsq.onrender.com

### Database Hosting

The production PostgreSQL database is hosted on **Neon**.

The production database connection is configured through the Render environment variables. Database credentials are not stored in the public repository.

## Testing and Verification

The development process included:

- Database schema and integrity constraint testing.
- Authentication and JWT verification.
- Role-based authorization testing.
- Event creation, retrieval, update, and deletion tests.
- Booking and cancellation tests.
- Seat inventory and capacity validation.
- Concurrent booking tests to prevent overselling.
- TypeScript type checking.
- Production build verification.
- Local production server testing.
- Live Render endpoint and Neon database connectivity checks.

## Future Improvements

Potential future enhancements include:

- Payment gateway integration.
- Email notifications.
- Event image uploads.
- Event categories and advanced filtering.
- Booking receipts.
- Automated API testing and continuous integration.

## Author

**Project:** EventHive — Event & Ticket Booking Platform

**Repository:** https://github.com/imuimuimran/next-level-B8A2

**Live API:** https://eventhive-api-hcsq.onrender.com

**Interview Video:** https://drive.google.com/file/d/19p-0QYtFdsB1TWw8i9k7xHrSP0YIw3sg/view?usp=sharing
