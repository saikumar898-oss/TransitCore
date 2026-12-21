/**
 * Centralized API endpoint map for TransitCore.
 *
 * `health` matches the currently live backend route (`GET /api/health`).
 * Other entries represent the planned REST contract and should be aligned
 * directly with the backend developer's finalized API specification.
 */
export const API_ENDPOINTS = {
  health: '/health',
  auth: {
    session: '/auth/session',
    me: '/auth/me',
    logout: '/auth/logout',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  users: {
    list: '/users',
    byId: (uid: string) => `/users/${encodeURIComponent(uid)}`,
  },
  vehicles: {
    list: '/vehicles',
    byId: (vehicleId: string) => `/vehicles/${encodeURIComponent(vehicleId)}`,
    inspection: (vehicleId: string) => `/vehicles/${encodeURIComponent(vehicleId)}/inspection`,
  },
  routes: {
    list: '/routes',
    byId: (routeId: string) => `/routes/${encodeURIComponent(routeId)}`,
  },
  trips: {
    list: '/trips',
    byId: (tripId: string) => `/trips/${encodeURIComponent(tripId)}`,
    status: (tripId: string) => `/trips/${encodeURIComponent(tripId)}/status`,
  },
  gps: {
    streams: '/gps/streams',
    byVehicle: (vehicleId: string) => `/gps/vehicles/${encodeURIComponent(vehicleId)}`,
  },
  attendance: {
    list: '/attendance',
    boarding: '/attendance/boarding',
    syncOffline: '/attendance/sync',
  },
  maintenance: {
    list: '/maintenance',
    byId: (recordId: string) => `/maintenance/${encodeURIComponent(recordId)}`,
  },
  incidents: {
    list: '/incidents',
    byId: (incidentId: string) => `/incidents/${encodeURIComponent(incidentId)}`,
  },
  recovery: {
    evaluate: '/recovery/evaluate',
    approve: '/recovery/approve',
  },
  notifications: {
    list: '/notifications',
    markRead: (id: string) => `/notifications/${encodeURIComponent(id)}/read`,
    broadcast: '/notifications/broadcast',
  },
  feedback: {
    list: '/feedback',
  },
  settings: {
    system: '/settings/system',
  },
} as const;
