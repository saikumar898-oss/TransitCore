# TransitCore — Frontend & System Architecture

## 1. Frontend Architecture (Current State)
- **Framework**: React 19 + TypeScript + Vite (`frontend/`), completely separate from `backend/`.
- **Design System**: CSS custom properties (`src/styles/tokens.css`, `typography.css`, `animations.css`, `components.css`, `navbar.css`, `portal.css`, `globals.css`) implementing the Soft Professional Enterprise UI.
- **State & Demo Layer**:
  - `AuthContext` (`src/context/AuthContext.tsx`): Prepared for Firebase Auth; provides an `import.meta.env.DEV`-gated preview role switcher disabled in production builds.
  - `DemoStateContext` (`src/context/DemoStateContext.tsx`) + `demoData.ts`: Centralized typed synthetic data shared across Student, Driver, Bus Incharge, and Transport Admin portals (e.g., Bus 07, Route R-04, capacity 70 = 60 student + 10 faculty).
- **Layouts & Routing**:
  - `PublicLayout` + `PublicNavbar` for `/`, `/about`, `/features`, `/how-it-works`, `/contact`, `/login`.
  - Shared `PortalLayout` (`StudentLayout`, `DriverLayout`, `InchargeLayout`, `AdminLayout`) with collapsible white sidebar, independent scroll, fixed bottom logout, topbar breadcrumbs, notifications dropdown, and profile dropdown.
  - `ProtectedRoute` and `RoleRoute` guarding all 50 authenticated portal routes across 61 total pages.

## 2. Backend & Future Integration Target
- Extended MVC modular monolith (`backend/`) with `/api/health` active.
- Planned modules: Firebase Auth token verification, Firestore (20 collections), Firebase Realtime Database (Dual GPS streams), IndexedDB offline sync, ZXing QR scanning, and Gemini AI recovery explanations.
