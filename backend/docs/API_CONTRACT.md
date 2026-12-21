# TransitCore Backend API Contract — Phase 1 (Auth & User Provisioning)

**Base URL (Local Development):** `http://localhost:5000`  
**Authentication:** Firebase Authentication (Email/Password) + Backend Firebase ID Token Verification

---

## 1. Institutional ID-to-Email Mapping

TransitCore is a closed institutional platform with no public signup.

- Transport Admins provision users via `POST /api/admin/users` using their unique `institutionalId` (e.g., `22CS104`, `DRV-107`, `EMP-207`, `FAC-3102`, or an admin email).
- If `authEmail` is not explicitly provided, the backend deterministically maps `institutionalId` to:
  ```text
  <lowercase-institutional-id>@<INSTITUTIONAL_EMAIL_DOMAIN>
  ```
  (Default domain: `transitcore.campus.edu`, e.g., `22CS104` → `22cs104@transitcore.campus.edu`).
- If `institutionalId` already contains `@`, it is used directly as the lowercased Firebase Auth email.
- **Login Flow**:
  1. Frontend maps the user's entered `institutionalId` using the same rule (or sends `institutionalId` + `password` via Firebase Client SDK `signInWithEmailAndPassword`).
  2. Frontend obtains the Firebase ID token (`user.getIdToken()`).
  3. Frontend calls `GET /api/auth/me` with `Authorization: Bearer <idToken>`.
  4. Backend verifies the token (including revocation check), reads the authoritative role from Firestore `users/{uid}`, and returns `user` + `portalRedirect`.

---

## 2. Standard Response & Error Formats

### Success Envelope
```json
{
  "status": "success",
  "data": { ... },
  "meta": { "count": 1 }
}
```

### Error Envelope
```json
{
  "status": "error",
  "code": "ERROR_CODE",
  "message": "Human-readable description",
  "details": [
    { "field": "institutionalId", "message": "Institutional ID is required." }
  ]
}
```

Common error codes: `MISSING_AUTH_TOKEN` (`401`), `TOKEN_EXPIRED` (`401`), `TOKEN_REVOKED` (`401`), `ACCOUNT_NOT_PROVISIONED` (`403`), `ACCOUNT_INACTIVE` (`403`), `FORBIDDEN_ROLE` (`403`), `USER_NOT_FOUND` (`404`), `INSTITUTIONAL_ID_EXISTS` (`409`), `VALIDATION_ERROR` (`400`).

---

## 3. Endpoints

### `GET /api/health`
Public health check.
- **Response `200 OK`**:
```json
{
  "status": "ok",
  "service": "TransitCore API",
  "tagline": "Verify. Predict. Recover.",
  "environment": "development",
  "timestamp": "2026-12-21T18:30:00.000Z",
  "uptimeSeconds": 12
}
```

---

### `GET /api/auth/me`
Verifies Firebase ID token and returns the authenticated user's profile and authoritative portal redirect.
- **Headers**: `Authorization: Bearer <firebaseIdToken>`
- **Allowed Roles**: `student`, `driver`, `incharge`, `admin`
- **Response `200 OK`**:
```json
{
  "status": "success",
  "data": {
    "user": {
      "uid": "firebase-uid-123",
      "institutionalId": "22CS104",
      "authEmail": "22cs104@transitcore.campus.edu",
      "displayName": "Aarav Sharma",
      "role": "student",
      "status": "active",
      "passengerCategory": "student",
      "department": "B.Tech Computer Science",
      "createdAt": "2026-12-21T18:00:00.000Z",
      "updatedAt": "2026-12-21T18:00:00.000Z",
      "createdBy": "admin-uid"
    },
    "portalRedirect": "/student/dashboard"
  }
}
```

---

### `GET /api/admin/users`
Lists institutional users with optional filters.
- **Headers**: `Authorization: Bearer <adminIdToken>`
- **Allowed Roles**: `admin`
- **Query Params** (optional): `role` (`student|driver|incharge|admin`), `status` (`active|inactive`), `search` (matches name, `institutionalId`, or `authEmail`)
- **Response `200 OK`**:
```json
{
  "status": "success",
  "data": {
    "users": [ ... ]
  },
  "meta": { "count": 4 }
}
```

---

### `POST /api/admin/users`
Provisions a new institutional account in Firebase Auth + Firestore with unique `institutionalId` enforcement and audit logging.
- **Headers**: `Authorization: Bearer <adminIdToken>`
- **Allowed Roles**: `admin`
- **Request Body**:
```json
{
  "institutionalId": "22CS104",
  "password": "TempPassword#2026",
  "displayName": "Aarav Sharma",
  "role": "student",
  "passengerCategory": "student",
  "department": "B.Tech Computer Science",
  "phone": "+91 98400 11204",
  "assignedVehicleId": "veh-07"
}
```
- **Response `201 Created`**: `{ "status": "success", "data": { "user": { ... } } }`
- **Conflict `409`**: `INSTITUTIONAL_ID_EXISTS` if `institutionalId` is already registered.

---

### `GET /api/admin/users/:uid`
Fetches a single user record by Firebase `uid`.
- **Headers**: `Authorization: Bearer <adminIdToken>`
- **Allowed Roles**: `admin`
- **Response `200 OK`**: `{ "status": "success", "data": { "user": { ... } } }`

---

### `PATCH /api/admin/users/:uid`
Updates user profile fields, institutional ID, or assigned role (syncs Firebase custom claims and records an audit log).
- **Headers**: `Authorization: Bearer <adminIdToken>`
- **Allowed Roles**: `admin`
- **Request Body** (at least one field required):
```json
{
  "displayName": "Aarav Sharma",
  "role": "student",
  "passengerCategory": "student",
  "department": "CSE",
  "phone": "+91 98400 11204",
  "assignedVehicleId": "veh-07"
}
```
- **Response `200 OK`**: `{ "status": "success", "data": { "user": { ... } } }`

---

### `PATCH /api/admin/users/:uid/status`
Activates or deactivates an institutional account. Deactivating sets `disabled: true` in Firebase Auth, revokes refresh tokens, and logs an audit event.
- **Headers**: `Authorization: Bearer <adminIdToken>`
- **Allowed Roles**: `admin`
- **Request Body**:
```json
{
  "status": "inactive"
}
```
- **Response `200 OK`**: `{ "status": "success", "data": { "user": { ... } } }`
