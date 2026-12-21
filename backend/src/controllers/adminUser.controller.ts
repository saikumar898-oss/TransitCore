import { NextFunction, Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { sendSuccess } from '../utils/apiResponse';
import {
  validateCreateUserBody,
  validateStatusBody,
  validateUpdateUserBody,
  validateUserFilterQuery,
} from '../validators/user.validator';

export class AdminUserController {
  private readonly userService: UserService;

  constructor(userService: UserService = new UserService()) {
    this.userService = userService;
  }

  listUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = validateUserFilterQuery(req.query as Record<string, unknown>);
      const users = await this.userService.listUsers(filters);
      sendSuccess(res, 200, { users }, { count: users.length });
    } catch (err) {
      next(err);
    }
  };

  createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validateCreateUserBody(req.body);
      const actor = req.authUser!;
      const user = await this.userService.createUser(input, {
        uid: actor.uid,
        role: actor.role,
      });
      sendSuccess(res, 201, { user });
    } catch (err) {
      next(err);
    }
  };

  getUserByUid = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const uid = String(req.params.uid);
      const user = await this.userService.getUserByUid(uid);
      sendSuccess(res, 200, { user });
    } catch (err) {
      next(err);
    }
  };

  updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const uid = String(req.params.uid);
      const input = validateUpdateUserBody(req.body);
      const actor = req.authUser!;
      const user = await this.userService.updateUser(uid, input, {
        uid: actor.uid,
        role: actor.role,
      });
      sendSuccess(res, 200, { user });
    } catch (err) {
      next(err);
    }
  };

  updateUserStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const uid = String(req.params.uid);
      const status = validateStatusBody(req.body);
      const actor = req.authUser!;
      const user = await this.userService.updateUserStatus(uid, status, {
        uid: actor.uid,
        role: actor.role,
      });
      sendSuccess(res, 200, { user });
    } catch (err) {
      next(err);
    }
  };
}
