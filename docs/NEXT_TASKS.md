# TransitCore — Next Tasks

- **Phase 4 (Live GPS & Dual-Source Verification)**: Connect Firebase Realtime Database (`/liveGps/{vehicleId}`) with Browser Geolocation API foreground tracking, Driver/Incharge source comparison (`verified` / `single-source` / `mismatch` / `offline`), and last-known position fallback.
- **Phase 5 (QR Attendance, Capacity & Offline Sync)**: Connect ZXing QR scanner, transactional student (`60`) / faculty (`10`) seat capacity enforcement, duplicate boarding prevention, and IndexedDB offline queue with idempotent synchronization.
- **Phase 6 (Safety, Recovery, Complaints, Alerts & Reporting)**: Wire pre-trip safety inspection dispatch gating, incident/breakdown reporting, deterministic recovery + Gemini AI explanations, FCM notifications, and CSV/audit reporting.
- **Phase 7 (End-to-End Multi-User Sync Testing)**: Verify multi-tab/multi-role synchronization across Student, Driver, Bus Incharge, and Transport Admin portals.
