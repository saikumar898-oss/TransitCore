# TransitCore — Mobile Browser & Background GPS Tracking Architecture

## 1. Web Browser Foreground Tracking (Implemented)
- Uses the standard W3C Geolocation API (`navigator.geolocation.watchPosition`) over **HTTPS** on desktop and Android mobile browsers (Chrome / Edge).
- Requests explicit device location permission (`enableHighAccuracy: true`); upload throttling is 6 seconds while moving, 10 seconds with unknown speed, and 20 seconds while stationary. Actual callbacks depend on the device.
- When connectivity drops, coordinates are persisted locally in **IndexedDB** (`transitcore_gps_db` / `pending_pings`) with original `capturedAt` timestamps and `idempotencyKey`, and flushed chronologically upon reconnection.

## 2. Web Browser Background Limitation
- Standard mobile web browsers suspend JavaScript timers and `watchPosition` callbacks when the screen locks or the browser moves to the background.
- TransitCore **never claims** uninterrupted background GPS tracking from a browser tab. When both onboard streams go silent for `>30s` (`STALE_LOCATION`) or `>180s` (`OFFLINE`), all dashboards clearly display the last known position and sample age.

## 3. Android implementation status

- Capacitor dependencies, `frontend/capacitor.config.ts`, and `frontend/android/` have been added.
- Android SDK platform 37.0, build tools, and ADB are installed locally. The Capacitor shell debug build passed with Java 21.
- APK: `frontend/android/app/build/outputs/apk/debug/app-debug.apk`. It has not been installed or physically tested; the last ADB check detected no devices.
- The native Fused Location Provider, foreground service, native persistent queue, background token renewal, and reconnect uploader are **not implemented**.
- The web wrapper alone does not provide reliable screen-off tracking.

## 4. Authoritative tracking changes

- Firestore canonical writes merge the two source streams in a transaction.
- Trip/vehicle identity is checked before verification; one UID cannot verify itself.
- Raw RTDB client reads are denied in the local rules. The authenticated API streams RTDB-triggered updates and re-evaluates freshness periodically.
- Rules have not been deployed or emulator-tested. Streaming and concurrent Firebase writes still require integration validation.
- Browser samples are persisted before upload and scoped to user/trip. Storage failures surface in the UI.
- Approved route geometry is required for road-distance ETA, progress, and deviation calculations. No approved AITAM polyline has been supplied or imported.
- GPS agreement is not device attestation: distinct accounts alone do not establish that two physical devices are independent.

## 5. Validation and remaining work

Backend tests and TypeScript/production builds pass. These do not establish physical GPS accuracy, screen-off operation, or offline recovery.

Pending: native capture/upload, physical two-device tests, Firebase concurrency/rules integration tests, independent device binding, historical playback UI, stop/stoppage event persistence, reliability reports, and GPS-specific Gemini analysis. Closed-trip offline recovery and per-record batch rejection handling also need completion.

For device validation, supply an approved route-file path and connect both authorized Android devices with USB debugging. Use a separate student/admin browser. Record permission denial, movement, mismatch, one-device loss, both-device loss, screen lock, network loss/reconnect, logout, and trip completion results before production use.
