# Jobs Manager API

A modular, RESTful Job Application Tracker backend built with **Node.js**, **Express 5**, **MongoDB (Mongoose)**, and **JWT Authentication**. Built with a clean Controller–Service architecture, declarative error mapping, structured JSON logging, and strict input/ownership validation.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Error Handling & Logging](#error-handling--logging)
- [How It Works & Engineering Journey](#how-it-works--engineering-journey)

---

## Features

- **Stateless JWT Authentication:** User registration and login with `bcryptjs` password hashing and signed Bearer tokens.
- **Full Jobs CRUD:** Create, list, inspect, partially update, and delete job applications (`interview`, `declined`, `hired`, `pending`).
- **Strict Ownership Isolation:** Every query scopes by `createdBy: req.user.userId`, preventing cross-user reads, updates, or deletions.
- **Express 5 Native Async Error Forwarding:** Eliminates repetitive `try/catch` blocks inside controllers; rejected promises flow directly into global error middleware.
- **Declarative Error Mapper & Structured Logger:** Translates Mongoose, JWT, and body-parser errors into uniform HTTP responses and single-line JSON logs with automatic secret redaction.
- **Fail-Fast Startup & Graceful Shutdowns:** Validates required environment variables before database connection and handles port conflicts (`EADDRINUSE`) cleanly.

---

## Tech Stack

- **Runtime:** Node.js (CommonJS)
- **Framework:** Express `^5.3.0`
- **Database & ODM:** MongoDB + Mongoose `^9.13.1`
- **Authentication:** `jsonwebtoken` `^9.0.3` + `bcryptjs` `^3.0.3`
- **Validation & HTTP Utilities:** `validator` `^13.15.35`, `http-status-codes` `^2.3.0`, `dotenv` `^18.0.10`

---

## Project Architecture

```text
jobs-manager/
├── config/
│   └── env.js                  # Fail-fast environment variable loader & validator
├── controllers/
│   ├── auth.js                 # HTTP request/response handlers for authentication
│   └── jobs.js                 # HTTP request/response handlers for jobs CRUD
├── db/
│   └── connect.js              # Mongoose connection wrapper
├── errors/
│   └── custom-api-errors.js    # Custom error hierarchy (BadRequest, Unauthenticated, NotFound)
├── middleware/
│   ├── authenticator.js        # Bearer JWT verification & req.user attachment
│   ├── error-handler.js        # Global Express 5 error middleware
│   └── not-found.js            # 404 fallback handler for unmatched routes
├── models/
│   ├── job.js                  # Job Mongoose schema, custom enum template & User reference
│   └── user.js                 # User Mongoose schema, pre-save hash hook & comparePassword
├── routes/
│   ├── auth.js                 # /api/v1/auth route definitions
│   └── jobs.js                 # /api/v1/jobs protected route definitions
├── services/
│   ├── auth-service.js         # Registration, credential checks, type guards & JWT issuance
│   └── job-service.js          # Scoped database queries, field whitelisting & update guards
├── utils/
│   ├── error-logger.js         # Structured JSON logger with sensitive field redaction
│   ├── error-mapper.js         # Declarative error-to-HTTP-response mapper
│   └── jwt.js                  # Token signing & verification helpers
├── app.js                      # Express app setup, JSON parser, route mounting & error middleware
├── server.js                   # Entry point: DB connection, HTTP listener & startup error handling
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** (Local instance or MongoDB Atlas cluster)

### Installation

1. **Clone the repository:**

   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/jobs-manager.git
   cd jobs-manager
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the root directory (see [Environment Variables](#environment-variables)).

4. **Start the server:**
   ```bash
   npm start
   ```

---

## Environment Variables

Create a `.env` file in the project root:

| Variable       | Required | Default | Description                                           |
| :------------- | :------: | :-----: | :---------------------------------------------------- |
| `PORT`         |    No    | `3000`  | Port number the HTTP server listens on                |
| `MONGO_URI`    | **Yes**  |    —    | MongoDB connection string                             |
| `JWT_SECRET`   | **Yes**  |    —    | Cryptographic secret key used to sign and verify JWTs |
| `JWT_LIFETIME` | **Yes**  |    —    | JWT expiration duration (e.g., `1d`, `30d`)           |

---

## API Reference

**Base URL:** `http://localhost:3000/api/v1`

### Authentication (`/auth`)

| Method | Endpoint         |  Auth  | Request Body                      | Success Response                                 |
| :----- | :--------------- | :----: | :-------------------------------- | :----------------------------------------------- |
| `POST` | `/auth/register` | Public | `{ "name", "email", "password" }` | `201 Created` `{ user: { name, email }, token }` |
| `POST` | `/auth/login`    | Public | `{ "email", "password" }`         | `200 OK` `{ user: { name, email }, token }`      |

### Jobs (`/jobs`)

> All `/jobs` endpoints require `Authorization: Bearer <token>`.

| Method   | Endpoint    | Request Body                             | Success Response                                           |
| :------- | :---------- | :--------------------------------------- | :--------------------------------------------------------- |
| `GET`    | `/jobs`     | —                                        | `200 OK` `{ jobs: [...], count }` (sorted by `createdAt`)  |
| `POST`   | `/jobs`     | `{ "company", "position", "status?" }`   | `201 Created` `{ job }` (`status` defaults to `"pending"`) |
| `GET`    | `/jobs/:id` | —                                        | `200 OK` `{ job }`                                         |
| `PATCH`  | `/jobs/:id` | `{ "company?", "position?", "status?" }` | `200 OK` `{ job }`                                         |
| `DELETE` | `/jobs/:id` | —                                        | `200 OK` `{ msg: "Job deleted successfully" }`             |

---

## Error Handling & Logging

All operational and validation errors pass through `utils/error-mapper.js` and `utils/error-logger.js`, returning a clean `{ "msg": "..." }` payload to the client while emitting structured single-line JSON logs on the server:

| Error Condition                                |         HTTP Status         | Internal `errorCode`                             |
| :--------------------------------------------- | :-------------------------: | :----------------------------------------------- |
| Malformed JSON body (`SyntaxError`)            |      `400 Bad Request`      | `INVALID_JSON`                                   |
| Request body exceeds Express limit             |   `413 Payload Too Large`   | `PAYLOAD_TOO_LARGE`                              |
| Mongoose `ValidationError` (schema/enum rules) |      `400 Bad Request`      | `SCHEMA_VALIDATION_FAILED`                       |
| MongoDB duplicate key (`code: 11000`)          |      `400 Bad Request`      | `DUPLICATE_KEY`                                  |
| Invalid field type (`CastError`)               |      `400 Bad Request`      | `INVALID_FIELD_TYPE`                             |
| Malformed MongoDB `_id` (`CastError`)          |       `404 Not Found`       | `INVALID_RESOURCE_ID`                            |
| Missing or non-string login credentials        |      `400 Bad Request`      | `MISSING_CREDENTIALS` / `INVALID_REQUEST_FORMAT` |
| Empty or non-whitelisted `PATCH` payload       |      `400 Bad Request`      | `EMPTY_UPDATE_PAYLOAD`                           |
| Missing/invalid `Bearer` header or JWT         |     `401 Unauthorized`      | `INVALID_AUTH_HEADER` / `INVALID_TOKEN`          |
| Resource not found or owned by another user    |       `404 Not Found`       | `JOB_NOT_FOUND`                                  |
| Unhandled server exceptions                    | `500 Internal Server Error` | `INTERNAL_SERVER_ERROR`                          |

---

## How It Works & Engineering Journey

This project was built iteratively as a hands-on backend engineering exercise—moving from a working prototype to a modular, defensive, and thoroughly tested REST API. Below is how the system works end-to-end and the core concepts learned along the way.

### 1. End-to-End Request Lifecycle

1. **Boot Sequence (`server.js` -> `config/env.js` -> `db/connect.js`):** Environment variables are loaded and validated first so the process fails immediately if configuration is incomplete. Once MongoDB connects, Express binds to `PORT` with an explicit `EADDRINUSE` listener.
2. **Global Parsing (`app.js`):** `express.json()` parses incoming payloads (catching broken JSON syntax or oversized payloads before route handlers run).
3. **Authentication Gate (`middleware/authenticator.js`):** Protected `/jobs` routes extract the `Bearer <token>` header, verify the JWT signature and expiry, and attach `{ userId, name }` onto `req.user`.
4. **Controller -> Service -> Model Flow:** Controllers extract HTTP inputs and pass plain data to services. Services enforce business rules and execute Mongoose queries. Models validate schema constraints and run lifecycle hooks.
5. **Fallback & Error Pipeline (`not-found.js` -> `error-handler.js`):** Unmatched routes hit `notFound` (`404`). Any thrown custom error, Mongoose error, or rejected `async` promise routes into `errorHandlerMiddleware`, which maps the error and logs structured JSON telemetry.

### 2. Architectural Design & Decoupling

- **Controller–Service Separation:** Keeping HTTP objects (`req`, `res`) strictly inside `controllers/` and database/domain logic inside `services/` keeps routes thin, avoids duplicated query logic, and makes business rules testable without HTTP transport.
- **Separating `app.js` from `server.js`:** Exporting the configured Express app without calling `app.listen()` decouples application wiring from network port binding.
- **Express 5 Native Async Forwarding:** Unlike Express 4 (which required wrapper utilities or repetitive `try/catch` blocks around every `await`), Express 5 automatically forwards rejected promises from `async` middleware and route handlers to the global error handler.

### 3. Database Modeling & Mongoose Internals

- **Lifecycle Hooks & Instance Methods (`models/user.js`):** Password hashing lives in a `pre("save")` hook guarded by `this.isModified("password")` so future non-password profile updates do not re-hash an already hashed password. Password comparison is encapsulated in a `comparePassword` instance method using `bcrypt.compare`.
- **Update Validator Pitfall (`services/job-service.js`):** Mongoose runs schema validators automatically on `.create()` / `.save()`, **not** on `findOneAndUpdate()`. Passing `{ returnDocument: "after", runValidators: true }` ensures `PATCH` updates enforce the exact same schema and enum rules as `POST`.
- **Custom Enum Templates (`models/job.js`):** Configuring `enum` as an object (`{ values: [...], message: "Status '{VALUE}' is not valid..." }`) leverages Mongoose's built-in `{VALUE}` placeholder to return clear, self-documenting validation errors instead of raw internal schema paths.
- **Distinguishing `CastError` Types:** A `CastError` on `path === "_id"` means the client requested a malformed resource ID (`404 Not Found`), whereas a `CastError` on any other path (e.g., passing an object where a string is expected) indicates invalid input data (`400 Bad Request`).

### 4. Authentication & Defense-in-Depth Security

- **Password Handling Rules:** Passwords are never `.trim()`-ed (respecting intentional leading/trailing whitespace) and are capped at 72 characters to match `bcrypt`'s 72-byte truncation limit.
- **NoSQL Injection Prevention:** Before querying `UserModel.findOne({ email })`, `loginUser` verifies `typeof email === "string" && typeof password === "string"`, blocking MongoDB operator injection payloads such as `{"email": {"\$ne": null}}`.
- **Mass-Assignment Protection (Field Whitelisting):** `createJob` and `updateJob` explicitly pick allowed fields (`company`, `position`, `status`) instead of forwarding raw `req.body` into Mongoose, preventing clients from overwriting `createdBy` or metadata fields.
- **Anti-Enumeration Ownership Scoping:** All job queries filter by `{ _id: jobId, createdBy: userId }` and return `404 Not Found` rather than `403 Forbidden` when an ID belongs to another user—avoiding confirming whether a given job ID exists in the database.

### 5. Declarative Error Mapping & Observability

- **Rule-Based Error Normalization (`utils/error-mapper.js`):** Instead of nested `if/else` blocks, an ordered rule table matches error signatures (`SyntaxError`, `entity.too.large`, `ValidationError`, `code === 11000`, `CastError`, `JsonWebTokenError`, `TokenExpiredError`, and `CustomAPIError`) and normalizes them into `{ statusCode, message, errorCode }`.
- **Structured Telemetry & Secret Redaction (`utils/error-logger.js`):** Logs single-line JSON records (`WARN` for 4xx client errors, `ERROR` for 5xx server faults), parses stack traces to pinpoint the exact file/line origin, and passes request bodies through `sanitizeBody()` to redact `password`, `token`, and `secret` keys before logging.

### 6. Codebase Hygiene, Environment Lifecycle & Edge-Case Verification

- **Consistent Project Conventions:** Standardized all filenames to `kebab-case`, isolated secrets in `.env` (excluded via `.gitignore`), and understood how `dotenv` interacts with host/terminal environment caching.
- **Systematic API Verification:** Validated startup failure modes (`MONGO_URI` missing, unreachable DB, `EADDRINUSE`) alongside a 31-case Postman test matrix covering happy paths, duplicate keys, schema/enum failures, malformed JSON, `>100KB` payloads, NoSQL injection attempts, invalid JWTs, malformed ObjectIds, empty `PATCH` payloads, and cross-user isolation.
