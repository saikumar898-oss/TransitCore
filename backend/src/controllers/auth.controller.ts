import { Request, Response } from 'express';
import { sendSuccess } from '../utils/apiResponse';

const PORTAL_REDIRECT_BY_ROLE = {
  student: '/student/dashboard',
  driver: '/driver/dashboard',
  incharge: '/incharge/dashboard',
  admin: '/admin/dashboard',
} as const;

/**
 * Returns the authenticated institutional user profile and authoritative portal redirect.
 */
export const getCurrentUser = (req: Request, res: Response): void => {
  const user = req.authUser!;
  sendSuccess(res, 200, {
    user,
    portalRedirect: PORTAL_REDIRECT_BY_ROLE[user.role],
  });
};
