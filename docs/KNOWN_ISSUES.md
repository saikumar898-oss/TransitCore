# TransitCore — Known Issues & Limitations

- **Frontend-Only Demonstration Mode**: Current dashboards, QR boarding, offline queue, GPS states, and incident reporting operate on local in-memory synthetic demonstration data (`DemoStateContext`). Reloading the browser resets demo state mutations.
- **No Real Authentication**: `Login.tsx` validates inputs locally and does not store or verify real credentials. `Dev Preview` is strictly gated to `import.meta.env.DEV` and disabled in production builds.
- **No Real Hardware/Network Integrations Yet**: Camera QR scanning, browser Geolocation API, IndexedDB background sync, FCM notifications, and Gemini AI are not yet connected.
- **npm `esbuild` postinstall warning**: During initial package install, npm warned that `esbuild@0.25.12` postinstall script was blocked by `allowScripts`; Vite builds and dev server run normally.
