# TransitCore Realtime Database security

## Instance and configuration

- Project: `transitcore-717e5`
- Instance: `transitcore-717e5-default-rtdb` (Singapore)
- URL: `https://transitcore-717e5-default-rtdb.asia-southeast1.firebasedatabase.app`
- `FIREBASE_DATABASE_URL` is configured in `backend/.env`; `VITE_FIREBASE_DATABASE_URL` is configured in `frontend/.env.local`. Neither file should be committed with credentials.

Both the frontend singleton (`frontend/src/config/firebase.ts`) and backend Admin app (`backend/src/config/firebase.ts`) use this instance. The Admin SDK connects for authoritative writes and change notifications. The client initializes the Realtime Database SDK, but all location reads go through the authenticated backend NDJSON stream; the client does not read or write RTDB directly.

## Authorization strategy

Roles and bus/trip assignments live in Firestore (`users`, `trips`, `assignments`, `vehicles`, `routes`). Realtime Database Security Rules cannot query Firestore, and Firebase Auth custom claims are not kept in sync with these records. Mirroring roles into RTDB or claims would create stale authorization after deactivation or reassignment.

Therefore the trusted Express backend is the authorization boundary:

1. `requireAuth` verifies the Firebase ID token with revocation checking, then loads the current active Firestore user record on every request.
2. `GpsVerificationService` checks the current trip's vehicle, `in_progress` status, and `driverUid`/`inchargeUid` before accepting a ping, offline batch, stop, or history request. It derives the source role from the Firestore user, never from request data. A user cannot fill both roles.
3. `GET /api/gps/vehicles/:vehicleId` and `/stream` allow students only their `assignedVehicleId`; drivers and incharges only a vehicle on their assigned active trip; administrators all fleet locations. The stream re-evaluates current authorization and freshness on heartbeats.
4. `GET /api/gps/fleet` is admin-only. Raw history is limited to administrators and the trip's assigned driver/incharge.
5. Trip completion marks tracking stopped and writes the stopped state to RTDB; late uploads cannot restart closed trips.
6. Direct client RTDB access is denied at every path, including `liveGps/$vehicleId`. Admin SDK access bypasses rules and is only used server-side.

## Validated rules (`backend/database.rules.json`)

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "liveGps": {
      "$vehicleId": {
        ".read": false,
        ".write": false
      }
    }
  }
}
```

The explicit `liveGps` entries are deliberate documentation of the location path; root defaults also cover future paths. Never publish `true`, user-controlled role mirrors, or writable `.validate` paths.

## Local validation

`firebase.json` points the Database emulator at these rules. With Java 25+ on `JAVA_HOME`:

```powershell
cd backend
npm.cmd run test:rules
```

The test (`backend/tests/databaseRules.test.mjs`) seeds a location with rules disabled, then verifies unauthenticated clients and authenticated driver, incharge, student, and admin contexts cannot read, enumerate, or write. It runs against project `demo-transitcore` in the emulator, never production data.

Validation on 2026-12-22: all 6 rules-emulator tests passed. A read-only unauthenticated request to the production `liveGps/veh-07.json` path returned HTTP 401 `Permission denied`.

Backend authorization tests run with `npm.cmd test` in `backend` (6 test groups passing). Frontend typecheck and production build passed; the main bundle-size warning remains.

## Publishing (manual, after review)

Rules have not been deployed by this work. Do not publish until emulator tests pass and the backend is deployed with the matching authorization checks.

1. Open the Firebase Console for project `transitcore-717e5`.
2. Choose **Build → Realtime Database**.
3. Confirm the selected database is `https://transitcore-717e5-default-rtdb.asia-southeast1.firebasedatabase.app` (Singapore), not another instance.
4. Open the **Rules** tab.
5. Replace the editor contents with the JSON above.
6. Click **Publish**. Confirm the console shows the updated rules and no public read/write.
7. Re-test with an unauthenticated REST request to the production instance, which must return `401 Permission denied`; do not perform test writes to production. Exercise the backend APIs with authorized and unauthorized accounts instead.

CLI alternative after authenticating to the correct account/project (review `firebase use` first):

```powershell
firebase deploy --only database --project transitcore-717e5
```

## Operational limits

- GPS agreement and account-level dual streams do not prove two independent physical devices. Device attestation/binding is still required before high-assurance enforcement.
- No approved AITAM route geometry exists in Firestore yet, so ETA, progress, and road-deviation values remain `insufficient_data`/unavailable.
- Native Android background tracking is not implemented; the web tracker works only while the page is active, subject to browser/device behavior.
- Physical two-device and real Firebase write/concurrency tests remain necessary before production claims.
