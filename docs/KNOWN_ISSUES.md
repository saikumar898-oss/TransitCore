# TransitCore — Known Issues & Limitations

- **Frontend-Only Demonstration Mode**: All 61 pages operate on in-memory synthetic demonstration data (`DemoStateContext`). Reloading the browser resets local state mutations (while preserving the `DEV`-only preview role in `localStorage`).
- **No Real Authentication**: `Login.tsx` validates inputs locally and does not store or verify real credentials. `Dev Preview` is strictly gated to `import.meta.env.DEV` and disabled in production builds.
- **No Real Hardware/Network Integrations Yet**: Browser Geolocation API, ZXing camera QR scanning, IndexedDB background sync, Firebase Auth/Firestore/RTDB, FCM notifications, and Gemini API are pending backend/Firebase phases.
- **Bundle Size Notice**: Vite production build emits a chunk size advisory (`index-*.js` at ~622 kB) because routes are statically imported; route-level `React.lazy` code-splitting can be added in a later optimization pass.
- **npm `esbuild` postinstall warning**: During initial package install, npm warned that `esbuild@0.25.12` postinstall script was blocked by `allowScripts`; Vite builds and dev server run normally.
