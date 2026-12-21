import '../config/env';
import { FirestoreUserRepository } from '../repositories/user.repository';
import { UserService } from '../services/user.service';

/**
 * One-time CLI script to provision the initial Transport Admin account.
 * Requires environment variables:
 *   BOOTSTRAP_ADMIN_ID
 *   BOOTSTRAP_ADMIN_EMAIL
 *   BOOTSTRAP_ADMIN_PASSWORD
 *   BOOTSTRAP_ADMIN_NAME
 */
async function runBootstrap(): Promise<void> {
  const institutionalId = process.env.BOOTSTRAP_ADMIN_ID?.trim();
  const authEmail = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  const displayName = process.env.BOOTSTRAP_ADMIN_NAME?.trim();

  if (!institutionalId || !authEmail || !password || !displayName) {
    console.error(
      'Missing required environment variables: BOOTSTRAP_ADMIN_ID, BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_PASSWORD, BOOTSTRAP_ADMIN_NAME.'
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('BOOTSTRAP_ADMIN_PASSWORD must be at least 8 characters.');
    process.exit(1);
  }

  const userRepo = new FirestoreUserRepository();
  const adminExists = await userRepo.hasAnyUserWithRole('admin');
  if (adminExists) {
    console.error('Bootstrap aborted: an admin account already exists in Firestore.');
    process.exit(1);
  }

  const userService = new UserService(userRepo);
  const created = await userService.createUser(
    {
      institutionalId,
      authEmail,
      password,
      displayName,
      role: 'admin',
      department: 'Central Transport Office',
    },
    { uid: 'system-bootstrap', role: 'system' }
  );

  console.log(
    `Bootstrap complete: Transport Admin provisioned (uid=${created.uid}, institutionalId=${created.institutionalId}).`
  );
}

runBootstrap().catch((err) => {
  console.error('Bootstrap failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
