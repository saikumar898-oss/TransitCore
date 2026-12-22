import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  assertFails,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';

const rules = readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8');
const projectId = 'demo-transitcore';
const sample = { vehicleId: 'veh-07', tripId: 'trip-07', status: 'DUAL_VERIFIED' };
let testEnv;

test.before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    database: { host: '127.0.0.1', port: 9000, rules },
  });
});

test.after(async () => {
  await testEnv?.cleanup();
});

test.beforeEach(async () => {
  await testEnv.clearDatabase();
});

// Seed only in the local emulator to verify direct client access is denied.
async function seedLocation() {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await context.database().ref('liveGps/veh-07').set(sample);
  });
}

for (const role of ['driver', 'incharge', 'student', 'admin']) {
  test(`${role} cannot read or write Realtime Database directly`, async () => {
    await seedLocation();
    const db = testEnv.authenticatedContext(`${role}-uid`).database();
    await assertFails(db.ref('liveGps/veh-07').get().then((s) => s.val()));
    await assertFails(db.ref('liveGps').get().then((s) => s.val()));
    await assertFails(db.ref('liveGps/veh-07').set({ latitude: 0, longitude: 0 }));
    await assertFails(db.ref('liveGps/other-bus').set({ latitude: 0, longitude: 0 }));
    await assertFails(db.ref(`users/${role}-uid/role`).set('admin'));
  });
}

test('unauthenticated clients cannot read, write, or enumerate database', async () => {
  await seedLocation();
  const db = testEnv.unauthenticatedContext().database();
  await assertFails(db.ref('liveGps/veh-07').get().then((s) => s.val()));
  await assertFails(db.ref('liveGps').get().then((s) => s.val()));
  await assertFails(db.ref('/').get().then((s) => s.val()));
  await assertFails(db.ref('liveGps/veh-07').set({ latitude: 0, longitude: 0 }));
});

test('seeded emulator sample is intact and rules remain deny-by-default', async () => {
  await seedLocation();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const snapshot = await context.database().ref('liveGps/veh-07').get();
    assert.deepEqual(snapshot.val(), sample);
  });
  await assertFails(
    testEnv.authenticatedContext('admin-uid').database().ref('liveGps/veh-07').update({ status: 'OFFLINE' })
  );
});
