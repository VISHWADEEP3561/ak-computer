// Checks firestore.rules on Google's own emulator. Needs Java. Run: npm run test:rules
import test, { before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, collection, getDoc, getDocs, setDoc, updateDoc, writeBatch, serverTimestamp, query, where, Timestamp } from 'firebase/firestore';

let env;
const as = (uid, token) => env.authenticatedContext(uid, token).firestore();
const good = { name: 'Ramesh', phone: '9876543210', addr: 'Ward 4, Maudaha', svc: 'cctv', note: '', status: 'new' };
const send = (db, uid, id, change = {}) => {
  const b = writeBatch(db);
  b.set(doc(db, 'requests', id), { ...good, uid, at: serverTimestamp(), ...change });
  b.set(doc(db, 'users', uid), { last: serverTimestamp(), req: id });
  return b.commit();
};
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-ak', firestore: { rules: readFileSync('firestore.rules', 'utf8') } }); });
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async c => {
    await setDoc(doc(c.firestore(), 'owners/boss'), {});
    await setDoc(doc(c.firestore(), 'requests/old'), { ...good, uid: 'amit', at: Timestamp.now() });
    await setDoc(doc(c.firestore(), 'customers/9876543210'), { name: 'Ramesh', addr: '', buys: [] });
  });
});

test('a visitor who is not logged in gets nothing', async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, 'requests/old')));
  await assertFails(getDocs(collection(db, 'customers')));
  await assertFails(send(db, 'x', 'r1'));
});
test('a customer can send a request and see only their own', async () => {
  const db = as('sita');
  await assertSucceeds(send(db, 'sita', 'r1'));
  await assertSucceeds(getDocs(query(collection(db, 'requests'), where('uid', '==', 'sita'))));
  await assertFails(getDoc(doc(db, 'requests/old')));
  await assertFails(getDocs(collection(db, 'requests')));
  await assertFails(getDoc(doc(db, 'customers/9876543210')));
});
test('a second request within a minute is refused', async () => {
  const db = as('sita');
  await assertSucceeds(send(db, 'sita', 'r1'));
  await assertFails(send(db, 'sita', 'r2'));
});
test('bad or forged requests are refused', async () => {
  const db = as('sita');
  await assertFails(send(db, 'sita', 'r1', { uid: 'amit' }));
  await assertFails(send(db, 'sita', 'r1', { phone: '12345' }));
  await assertFails(send(db, 'sita', 'r1', { status: 'done' }));
  await assertFails(send(db, 'sita', 'r1', { addr: 'x'.repeat(201) }));
  await assertFails(send(db, 'sita', 'r1', { extra: 1 }));
  await assertFails(setDoc(doc(db, 'requests/r1'), { ...good, uid: 'sita', at: serverTimestamp() }));
  await assertFails(send(as('otp', { phone_number: '+919999999999' }), 'otp', 'r1'));
  await assertSucceeds(send(as('otp', { phone_number: '+919876543210' }), 'otp', 'r1'));
});
test('a customer cannot become owner or change a status', async () => {
  const db = as('amit');
  await assertFails(setDoc(doc(db, 'owners/amit'), {}));
  await assertFails(updateDoc(doc(db, 'requests/old'), { status: 'done' }));
});
test('the owner can read everything, change status and save sales', async () => {
  const db = as('boss');
  await assertSucceeds(getDocs(collection(db, 'requests')));
  await assertSucceeds(getDocs(collection(db, 'customers')));
  await assertSucceeds(updateDoc(doc(db, 'requests/old'), { status: 'done' }));
  await assertFails(updateDoc(doc(db, 'requests/old'), { name: 'Other' }));
  await assertSucceeds(setDoc(doc(db, 'customers/9876543211'), { name: 'New', addr: '', buys: [{ item: 'Mouse', at: 1 }], updated: serverTimestamp() }));
});
