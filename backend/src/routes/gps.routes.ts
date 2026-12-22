import { Router } from 'express';
import { GpsController } from '../controllers/gps.controller';
import { requireAuth, requireRole } from '../middleware/auth.middleware';

export function createGpsRoutes(
  controller: GpsController = new GpsController(),
  authMiddleware = requireAuth
): Router {
  const router = Router();

  router.post('/ping', authMiddleware, requireRole('driver', 'incharge'), controller.ingestPing);
  router.post('/sync', authMiddleware, requireRole('driver', 'incharge'), controller.syncOfflineBatch);
  router.post('/stop', authMiddleware, requireRole('driver', 'incharge', 'admin'), controller.stopTracking);
  router.get('/vehicles/:vehicleId', authMiddleware, controller.getVehicleLocation);
  router.get('/vehicles/:vehicleId/stream', authMiddleware, controller.streamVehicle);
  router.get('/fleet', authMiddleware, requireRole('admin'), controller.listFleetLocations);
  router.get('/history/:tripId', authMiddleware, requireRole('admin', 'driver', 'incharge'), controller.getTripHistory);

  return router;
}

export const gpsRoutes = createGpsRoutes();
