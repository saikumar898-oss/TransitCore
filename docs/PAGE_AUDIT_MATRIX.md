# TransitCore — Full Frontend Page-to-API Audit Matrix

**Branch:** `integration-dev`  
**Total Pages Audited:** 61 (6 Public + 5 Shared Utility + 10 Student + 10 Driver + 12 Bus Incharge + 18 Transport Admin)

---

## 1. Public & Shared Utility Pages (11)

| Page | Route | Current Data Source | Backend / Firebase Requirement | Missing / Next Integration |
|---|---|---|---|---|
| `Home` | `/` | `demoData.ts` (synthetic preview) | None (public marketing/overview) | Complete as synthetic interactive preview; keep private records unexposed |
| `About` / `Features` / `HowItWorks` / `Contact` | `/about`, `/features`, `/how-it-works`, `/contact` | Redirects to `/#<section>` | Optional `POST /api/public/contact` | Connect contact inquiry draft to backend ticket/email if needed |
| `Login` | `/login` | Firebase Client SDK + `GET /api/auth/me` | Firebase Auth + `GET /api/auth/me` | Complete (requires `frontend/.env` with `VITE_USE_MOCK_API=false`) |
| `ForgotPassword` | `/forgot-password` | Local UI state | Firebase `sendPasswordResetEmail` | Wire `authService.requestPasswordReset()` |
| `ResetPassword` | `/reset-password` | Local UI state | Firebase `confirmPasswordReset` | Wire Firebase oobCode reset confirmation |
| `AccessDenied` | `/access-denied` | Static | None | Complete |
| `NotFound` | `*` | Static | None | Complete |
| `Offline` | `/offline` | Static | Service Worker + IndexedDB status | Wire `navigator.onLine` & IndexedDB pending count |

---

## 2. Student Portal (10)

| Page | Route | Current Data Source | Backend / Firebase Requirement | Missing / Next Integration |
|---|---|---|---|---|
| `Dashboard` | `/student/dashboard` | `DemoStateContext` | `GET /api/student/journey`, RTDB `/liveTracking/{tripId}` | Phase 1/3/4: Fetch assigned bus, stops, occupancy, attendance, and RTDB GPS |
| `MyBus` | `/student/my-bus` | `demoData.ts` + `DemoStateContext` | `GET /api/student/journey` | Phase 3: Real assigned vehicle, driver, and incharge contact |
| `LiveTracking` | `/student/live-tracking` | `DemoStateContext` | RTDB `/liveTracking/{tripId}` + Firestore trip | Phase 4: Scoped RTDB listener with offline/stale fallback |
| `RoutesSchedule` | `/student/routes-schedule` | `demoData.ts` | `GET /api/routes` | Phase 3: Live Firestore routes & stops |
| `MyAttendance` | `/student/attendance` | `DemoStateContext` | `GET /api/student/attendance` | Phase 5: Real Firestore attendance query scoped to `uid` |
| `MyQRCode` | `/student/qr-code` | `demoData.ts` | `useAuth().user.institutionalId` + QR token | Phase 5: Render real scannable QR token for `uid`/`institutionalId` |
| `Notifications` | `/student/notifications` | `DemoStateContext` | `GET /api/notifications`, `PATCH /api/notifications/:id/read` | Phase 6: Scoped Firestore notifications + read persistence |
| `FeedbackComplaints` | `/student/feedback` | `DemoStateContext` | `GET /api/feedback`, `POST /api/feedback` | Phase 6: Real Firestore `feedback` submission |
| `MyProfile` | `/student/profile` | `demoData.ts` | `useAuth().user` + `GET /api/student/journey` | Phase 1: Display real authenticated user profile |
| `Settings` | `/student/settings` | Local component state | `PATCH /api/auth/preferences` | Phase 6: Persist notification preferences |

---

## 3. Driver Portal (10)

| Page | Route | Current Data Source | Backend / Firebase Requirement | Missing / Next Integration |
|---|---|---|---|---|
| `Dashboard` | `/driver/dashboard` | `DemoStateContext` | `GET /api/driver/assignment`, `POST /api/driver/inspection`, `PATCH /api/trips/:id/status` | Phase 3/4/6: Real assigned vehicle, inspection gate, trip transitions |
| `AssignedVehicle` | `/driver/assigned-vehicle` | `demoData.ts` + `DemoStateContext` | `GET /api/driver/assignment` | Phase 3: Real assigned vehicle & co-assigned incharge |
| `RoutesSchedule` | `/driver/routes-schedule` | `demoData.ts` | `GET /api/driver/assignment` | Phase 3: Real assigned route & stops |
| `TripManagement` | `/driver/trips` | `DemoStateContext` | `PATCH /api/trips/:id/status` | Phase 3/6: Stationary trip start/end enforced by backend inspection gate |
| `GPSSharing` | `/driver/gps-sharing` | `DemoStateContext` | Browser Geolocation + `POST /api/gps/driver` (writes RTDB) | Phase 4: Foreground Geolocation API + RTDB stream |
| `VehicleInspection` | `/driver/vehicle-inspection` | `DemoStateContext` | `POST /api/vehicles/:id/inspections` | Phase 6: Persist pre-trip inspection to Firestore |
| `MaintenanceBreakdown` | `/driver/maintenance` | `DemoStateContext` | `POST /api/maintenance`, `POST /api/incidents` | Phase 6: Persist maintenance & breakdown reports |
| `Notifications` | `/driver/notifications` | `DemoStateContext` | `GET /api/notifications` | Phase 6: Scoped real notifications |
| `MyProfile` | `/driver/profile` | `demoData.ts` | `useAuth().user` | Phase 1: Display real authenticated driver profile |
| `Settings` | `/driver/settings` | Local component state | `PATCH /api/auth/preferences` | Phase 6: Persist driver preferences |

---

## 4. Bus Incharge Portal (12)

| Page | Route | Current Data Source | Backend / Firebase Requirement | Missing / Next Integration |
|---|---|---|---|---|
| `Dashboard` | `/incharge/dashboard` | `DemoStateContext` | `GET /api/incharge/assignment`, `POST /api/attendance/board`, RTDB GPS | Phase 3/4/5: Real manifest, boarding, capacity, and sync |
| `AssignedBus` | `/incharge/assigned-bus` | `demoData.ts` + `DemoStateContext` | `GET /api/incharge/assignment` | Phase 3: Real assigned bus & driver |
| `TripManagement` | `/incharge/trips` | `DemoStateContext` | `GET /api/incharge/assignment` | Phase 3: Real trip & stop progress |
| `LiveTrackingVerification` | `/incharge/live-tracking` | `DemoStateContext` | Browser Geolocation + `POST /api/gps/incharge` + RTDB | Phase 4: Real Incharge GPS stream & Dual GPS comparison |
| `PassengerList` | `/incharge/passengers` | `demoData.ts` + `DemoStateContext` | `GET /api/incharge/manifest` | Phase 3/5: Real assigned bus manifest |
| `QRAttendance` | `/incharge/qr-attendance` | `DemoStateContext` | ZXing scanner + `POST /api/attendance/board` + IndexedDB | Phase 5: Camera QR scan + transactional boarding + offline queue |
| `AttendanceRecords` | `/incharge/attendance` | `DemoStateContext` | `GET /api/attendance?tripId=...` | Phase 5: Real trip attendance logs |
| `SeatOccupancy` | `/incharge/seat-occupancy` | `DemoStateContext` | `GET /api/incharge/assignment` | Phase 5: Real transactional student/faculty counters |
| `IncidentDelayReporting` | `/incharge/incidents` | `DemoStateContext` | `POST /api/incidents`, `GET /api/incidents` | Phase 6: Real Firestore incident submission |
| `OfflineSync` | `/incharge/offline-sync` | `DemoStateContext` | IndexedDB + `POST /api/attendance/sync` | Phase 5: Real IndexedDB queue & idempotent batch replay |
| `Notifications` | `/incharge/notifications` | `DemoStateContext` | `GET /api/notifications` | Phase 6: Scoped notifications |
| `ProfileSettings` | `/incharge/profile-settings` | `demoData.ts` | `useAuth().user` | Phase 1: Display real authenticated incharge profile |

---

## 5. Transport Admin Portal (18)

| Page | Route | Current Data Source | Backend / Firebase Requirement | Missing / Next Integration |
|---|---|---|---|---|
| `Dashboard` | `/admin/dashboard` | `DemoStateContext` | Aggregated fleet, trips, GPS, maintenance, incidents | Phase 2–6: Live Firestore + RTDB command center |
| `AllUsers` | `/admin/users` | `demoData.ts` | `GET/POST /api/admin/users`, `PATCH /api/admin/users/:uid(/status)`, `POST /api/admin/import/*` | Phase 1/2: Full user CRUD + CSV/JSON import preview & commit |
| `StudentsFaculty` | `/admin/passengers` | `demoData.ts` | `GET /api/admin/users?role=student` + passenger assignments | Phase 1/2: Real student & faculty roster |
| `Drivers` | `/admin/drivers` | `demoData.ts` | `GET /api/admin/users?role=driver` | Phase 1/2: Real driver roster |
| `BusIncharges` | `/admin/incharges` | `demoData.ts` | `GET /api/admin/users?role=incharge` | Phase 1/2: Real incharge roster |
| `FleetManagement` | `/admin/fleet` | `demoData.ts` | `GET/POST/PATCH /api/fleet/vehicles` | Phase 2: Real Firestore vehicle CRUD & capacity config |
| `RoutesStops` | `/admin/routes` | `demoData.ts` | `GET/POST/PATCH /api/fleet/routes` | Phase 3: Real Firestore routes & stops |
| `TripScheduling` | `/admin/trip-scheduling` | `DemoStateContext` | `GET/POST /api/fleet/assignments`, `GET /api/fleet/trips` | Phase 3: Daily vehicle/driver/incharge/route assignments |
| `LiveFleetTracking` | `/admin/live-tracking` | `DemoStateContext` | RTDB `/liveTracking` + `GET /api/fleet/vehicles` | Phase 4: Real-time fleet tracking |
| `DualGPSVerification` | `/admin/gps-verification` | `DemoStateContext` | RTDB `/liveTracking` + verification rules | Phase 4: Real Dual GPS audit |
| `AttendanceManagement` | `/admin/attendance` | `DemoStateContext` | `GET /api/attendance` | Phase 5: Fleet-wide attendance filter & view |
| `SeatOccupancy` | `/admin/seat-occupancy` | `DemoStateContext` | `GET /api/fleet/trips` | Phase 5: Live fleet occupancy |
| `VehicleMaintenance` | `/admin/maintenance` | `DemoStateContext` | `GET/PATCH /api/maintenance` | Phase 6: Maintenance & safety gate management |
| `IncidentsEmergency` | `/admin/incidents` | `DemoStateContext` | `GET/PATCH /api/incidents` | Phase 6: Incident review & resolution |
| `IntelligentRecovery` | `/admin/recovery` | `DemoStateContext` | `POST /api/recovery/evaluate`, `POST /api/recovery/approve` | Phase 6: Deterministic screening + admin dispatch approval |
| `ReportsAnalytics` | `/admin/reports` | `DemoStateContext` | `GET /api/reports/summary` + CSV export | Phase 6: Real Firestore report generation |
| `Notifications` | `/admin/notifications` | `DemoStateContext` | `GET /api/notifications`, `POST /api/notifications/broadcast` | Phase 6: Role-targeted broadcasts |
| `SystemSettings` | `/admin/settings` | `DemoStateContext` | `GET/PATCH /api/settings/system` | Phase 6: Persisted Firestore system settings |
