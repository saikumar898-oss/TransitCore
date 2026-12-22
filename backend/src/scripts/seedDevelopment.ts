import readline from 'node:readline';
import { Writable } from 'node:stream';
import { env } from '../config/env';
import type { CreateUserInput } from '../models/user.model';
import { FirestoreUserRepository } from '../repositories/user.repository';
import { UserService } from '../services/user.service';
import { isValidInstitutionalId, normalizeInstitutionalId } from '../utils/institutionalId';

interface SeedAccountSpec {
  institutionalId: string;
  displayName: string;
  role: 'student' | 'driver' | 'incharge';
  passengerCategory?: 'student' | 'faculty';
  department?: string;
  assignedVehicleId: string;
  envPasswordKey: string;
}

const DEV_SEED_ACCOUNTS: SeedAccountSpec[] = [
  {
    institutionalId: 'STU001',
    displayName: 'Demo Student',
    role: 'student',
    passengerCategory: 'student',
    department: 'CSE',
    assignedVehicleId: 'veh-07',
    envPasswordKey: 'SEED_STU001_PASSWORD',
  },
  {
    institutionalId: 'DRV001',
    displayName: 'Demo Driver',
    role: 'driver',
    assignedVehicleId: 'veh-07',
    envPasswordKey: 'SEED_DRV001_PASSWORD',
  },
  {
    institutionalId: 'INC001',
    displayName: 'Demo Bus Incharge',
    role: 'incharge',
    department: 'Transport Operations',
    assignedVehicleId: 'veh-07',
    envPasswordKey: 'SEED_INC001_PASSWORD',
  },
];

function promptHiddenPassword(label: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) {
      reject(
        new Error(
          `Non-interactive terminal detected. Provide password via environment variable for ${label}.`
        )
      );
      return;
    }

    let muted = false;
    const mutableStdout = new Writable({
      write(chunk, encoding, callback) {
        if (!muted) {
          process.stdout.write(chunk, encoding);
        }
        callback();
      },
    });

    const rl = readline.createInterface({
      input: process.stdin,
      output: mutableStdout,
      terminal: true,
    });

    process.stdout.write(`Enter password for ${label} (min 8 chars): `);
    muted = true;

    rl.question('', (answer) => {
      muted = false;
      process.stdout.write('\n');
      rl.close();
      resolve(answer);
    });
  });
}

async function resolveUniquePasswords(
  pendingAccounts: SeedAccountSpec[]
): Promise<Map<string, string>> {
  const passwords = new Map<string, string>();
  const usedPasswords = new Set<string>();

  for (const account of pendingAccounts) {
    const fromEnv = process.env[account.envPasswordKey];
    const password =
      fromEnv && fromEnv.length > 0
        ? fromEnv
        : await promptHiddenPassword(`${account.institutionalId} (${account.role})`);

    if (password.length < 8) {
      throw new Error(
        `Password for ${account.institutionalId} must be at least 8 characters.`
      );
    }

    if (usedPasswords.has(password)) {
      throw new Error(
        `Password for ${account.institutionalId} must be unique across development accounts.`
      );
    }

    usedPasswords.add(password);
    passwords.set(account.institutionalId, password);
  }

  return passwords;
}

async function runDevelopmentSeed(): Promise<void> {
  if (env.nodeEnv !== 'development') {
    console.error(
      `[Seed Aborted] seed:dev is restricted to NODE_ENV=development (current: "${env.nodeEnv}").`
    );
    process.exit(1);
  }

  const userRepo = new FirestoreUserRepository();
  const userService = new UserService(userRepo);

  const pendingAccounts: SeedAccountSpec[] = [];

  for (const account of DEV_SEED_ACCOUNTS) {
    const normalizedId = normalizeInstitutionalId(account.institutionalId);
    if (!isValidInstitutionalId(normalizedId)) {
      throw new Error(`Invalid institutionalId format: "${account.institutionalId}"`);
    }

    const existing = await userRepo.findByInstitutionalId(normalizedId);
    if (existing) {
      console.log(
        `[Skip] ${normalizedId} already provisioned (uid=${existing.uid}, role=${existing.role}).`
      );
      continue;
    }

    pendingAccounts.push({ ...account, institutionalId: normalizedId });
  }

  if (pendingAccounts.length === 0) {
    console.log('Development seed complete: all synthetic development accounts already exist.');
    return;
  }

  const passwords = await resolveUniquePasswords(pendingAccounts);

  for (const account of pendingAccounts) {
    const password = passwords.get(account.institutionalId)!;
    const input: CreateUserInput = {
      institutionalId: account.institutionalId,
      password,
      displayName: account.displayName,
      role: account.role,
      ...(account.passengerCategory ? { passengerCategory: account.passengerCategory } : {}),
      ...(account.department ? { department: account.department } : {}),
      assignedVehicleId: account.assignedVehicleId,
    };

    const created = await userService.createUser(input, {
      uid: 'system-dev-seed',
      role: 'system',
    });

    console.log(
      `[Created] ${created.institutionalId} -> role=${created.role}, authEmail=${created.authEmail}, uid=${created.uid}`
    );
  }

  console.log('Development seed complete. Existing ADMIN001 account was preserved untouched.');
}

runDevelopmentSeed().catch((err) => {
  console.error('Development seed failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
