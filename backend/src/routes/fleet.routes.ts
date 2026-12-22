import { Router } from 'express';
import { FleetController } from '../controllers/fleet.controller';
import { requireAuth, requireRole } from '../middleware/auth.middleware';

export function createFleetRoutes(
  controller: FleetController = new FleetController(),
  authMiddleware = requireAuth
): Router {
  const router = Router();

  router.get(
    '/vehicles',
    authMiddleware,
    requireRole('admin', 'driver', 'incharge'),
    controller.listVehicles
  );
  router.post('/vehicles', authMiddleware, requireRole('admin'), controller.createVehicle);
  router.patch(
    '/vehicles/:vehicleId',
    authMiddleware,
    requireRole('admin'),
    controller.updateVehicle
  );

  return router;
}

export function createAdminImportRoutes(
  controller: FleetController = new FleetController(),
  authMiddleware = requireAuth
): Router {
  const router = Router();

  router.use(authMiddleware, requireRole('admin'));
  router.post('/preview', controller.previewImport);
  router.post('/commit', controller.commitImport);

  return router;
}

export const fleetRoutes = createFleetRoutes();
export const adminImportRoutes = createAdminImportRoutes();
