import { Router } from 'express';
import { AdminUserController } from '../controllers/adminUser.controller';
import { requireAuth, requireRole } from '../middleware/auth.middleware';

export function createAdminUserRoutes(
  controller: AdminUserController = new AdminUserController(),
  authMiddleware = requireAuth
): Router {
  const router = Router();

  router.use(authMiddleware, requireRole('admin'));

  router.get('/', controller.listUsers);
  router.post('/', controller.createUser);
  router.get('/:uid', controller.getUserByUid);
  router.patch('/:uid', controller.updateUser);
  router.patch('/:uid/status', controller.updateUserStatus);

  return router;
}

export default createAdminUserRoutes();
