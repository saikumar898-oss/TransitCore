# TransitCore — Page Structure & Routing Inventory

Total: **56 Main Pages** + **5 Shared Utility Pages** = **61 Pages**

| Portal | Pages | Layout | Route Prefix | Navigation Config |
|---|---:|---|---|---|
| Public Website | 6 | `PublicLayout` | `/` | `publicNavigation.ts` |
| Student Portal | 10 | `StudentLayout` | `/student/*` | `studentNavigation.ts` |
| Driver Portal | 10 | `DriverLayout` | `/driver/*` | `driverNavigation.ts` |
| Bus Incharge Portal | 12 | `InchargeLayout` | `/incharge/*` | `inchargeNavigation.ts` |
| Transport Admin Portal | 18 | `AdminLayout` | `/admin/*` | `adminNavigation.ts` |
| Shared Utility | 5 | Standalone | `/forgot-password`, `/reset-password`, `/access-denied`, `/offline`, `*` | — |

## Route Guards
- `ProtectedRoute`: Checks authenticated state via `AuthContext` (redirects to `/login`).
- `RoleRoute`: Checks `user.role` against `allowedRoles` (redirects to `/access-denied`).
- Development-only preview helper (`setDevPreviewRole`) is strictly gated behind `import.meta.env.DEV` and disabled in production builds.
