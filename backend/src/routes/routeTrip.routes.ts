import { Router } from 'express';
import { RouteTripController } from '../controllers/routeTrip.controller';
import { requireAuth, requireRole } from '../middleware/auth.middleware';

export function createRouteRoutes(
  controller: RouteTripController = new RouteTripController(),
  authMiddleware = requireAuth
): Router {
  const router = Router();
  router.get('/', authMiddleware, controller.listRoutes);
  router.post('/', authMiddleware, requireRole('admin'), controller.createRoute);
  router.patch('/:routeId', authMiddleware, requireRole('admin'), controller.updateRoute);
  return router;
}

export function createAssignmentRoutes(
  controller: RouteTripController = new RouteTripController(),
  authMiddleware = requireAuth
): Router {
  const router = Router();
  router.get('/', authMiddleware, controller.listAssignments);
  router.post('/', authMiddleware, requireRole('admin'), controller.createAssignment);
  return router;
}

export function createTripRoutes(
  controller: RouteTripController = new RouteTripController(),
  authMiddleware = requireAuth
): Router {
  const router = Router();
  router.get('/', authMiddleware, controller.listTrips);
  router.post('/', authMiddleware, requireRole('admin'), controller.scheduleTrip);
  router.post('/:tripId/start', authMiddleware, requireRole('admin', 'driver', 'incharge'), controller.startTrip);
  router.post('/:tripId/end', authMiddleware, requireRole('admin', 'driver', 'incharge'), controller.endTrip);
  router.patch(
    '/:tripId/progress',
    authMiddleware,
    requireRole('admin', 'driver', 'incharge'),
    controller.updateTripProgress
  );
  return router;
}

export const routeRoutes = createRouteRoutes();
export const assignmentRoutes = createAssignmentRoutes();
export const tripRoutes = createTripRoutes();
