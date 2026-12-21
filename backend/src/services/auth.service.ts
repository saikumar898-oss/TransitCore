import type { InstitutionalUserRecord } from '../models/user.model';
import type { IUserRepository } from '../repositories/user.repository';
import { FirestoreUserRepository } from '../repositories/user.repository';
import { HttpError } from '../utils/appError';

export class AuthService {
  private readonly userRepo: IUserRepository;

  constructor(userRepo: IUserRepository = new FirestoreUserRepository()) {
    this.userRepo = userRepo;
  }

  /**
   * Resolves a verified Firebase UID to an active institutional user record.
   * Rejects accounts that do not exist in Firestore or are deactivated.
   */
  async resolveAuthenticatedUser(uid: string): Promise<InstitutionalUserRecord> {
    const user = await this.userRepo.findByUid(uid);
    if (!user) {
      throw new HttpError(
        403,
        'ACCOUNT_NOT_PROVISIONED',
        'No institutional account record is provisioned for this user.'
      );
    }

    if (user.status !== 'active') {
      throw new HttpError(
        403,
        'ACCOUNT_INACTIVE',
        'This institutional account has been deactivated by Transport Admin.'
      );
    }

    return user;
  }
}
