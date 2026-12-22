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
  admin: {
    users: '/admin/users',
    userById: (uid: string) => `/admin/users/${encodeURIComponent(uid)}`,
    userStatus: (uid: string) => `/admin/users/${encodeURIComponent(uid)}/status`,
    importPreview: '/admin/import/preview',
    importCommit: '/admin/import/commit',
  },
  fleet: {
    vehicles: '/fleet/vehicles',
    vehicleById: (vehicleId: string) => `/fleet/vehicles/${encodeURIComponent(vehicleId)}`,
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
  assignments: {
    list: '/assignments',
  },
  trips: {
    list: '/trips',
    byId: (tripId: string) => `/trips/${encodeURIComponent(tripId)}`,
    status: (tripId: string) => `/trips/${encodeURIComponent(tripId)}/status`,
    start: (tripId: string) => `/trips/${encodeURIComponent(tripId)}/start`,
    end: (tripId: string) => `/trips/${encodeURIComponent(tripId)}/end`,
    progress: (tripId: string) => `/trips/${encodeURIComponent(tripId)}/progress`,
  },
  analytics: {
    summary: '/analytics/summary',
    ask: '/analytics/ask',
    export: '/analytics/export',
    recoveryRecommend: '/analytics/recovery/recommend',
    recoveryApprove: '/analytics/recovery/approve',
  },
  gps: {
    streams: '/gps/streams',
    byVehicle: (vehicleId: string) => `/gps/vehicles/${encodeURIComponent(vehicleId)}`,
    ping: '/gps/ping',
    sync: '/gps/sync',
    stop: '/gps/stop',
    fleet: '/gps/fleet',
    history: (tripId: string) => `/gps/history/${encodeURIComponent(tripId)}`,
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
