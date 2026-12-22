import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { requireAuth, requireRole } from '../middleware/auth.middleware';

export function createAnalyticsRoutes(
  controller: AnalyticsController = new AnalyticsController(),
  authMiddleware = requireAuth
): Router {
  const router = Router();
  router.get('/summary', authMiddleware, controller.getSummary);
  router.post('/ask', authMiddleware, controller.askAssistant);
  router.get(
    '/export',
    authMiddleware,
    requireRole('admin', 'driver', 'incharge'),
    controller.exportReport
  );
  router.post(
    '/recovery/recommend',
    authMiddleware,
    requireRole('admin'),
    controller.recommendRecovery
  );
  router.post(
    '/recovery/approve',
    authMiddleware,
    requireRole('admin'),
    controller.approveRecovery
  );
  return router;
}

export const analyticsRoutes = createAnalyticsRoutes();
