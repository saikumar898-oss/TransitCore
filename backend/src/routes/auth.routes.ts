import { Router } from 'express';
import { getCurrentUser } from '../controllers/auth.controller';
import { requireAuth, requireRole } from '../middleware/auth.middleware';

export function createAuthRoutes(authMiddleware = requireAuth): Router {
  const router = Router();
  router.get(
    '/me',
    authMiddleware,
    requireRole('student', 'driver', 'incharge', 'admin'),
    getCurrentUser
  );
  return router;
}

export default createAuthRoutes();
