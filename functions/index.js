// Runs before every OTP message. If today's free messages are used up, the SMS is not sent
// and the website offers Google login and the shop's phone number instead.
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { beforeSmsSent, HttpsError } from 'firebase-functions/v2/identity';
import { check } from './limit.js';

initializeApp();
const db = getFirestore();

export const smsLimit = beforeSmsSent({ region: 'asia-south1', maxInstances: 1 }, async event => {
  const to = event.additionalUserInfo?.phoneNumber ?? '';
  const ref = db.doc('system/sms'); // no rule allows this document, so the website cannot read it
  const result = await db.runTransaction(async t => {
    const r = check((await t.get(ref)).data()?.sent ?? [], to, Date.now());
    if (r.ok) t.set(ref, { sent: r.recent });
    return r;
  });
  if (!result.ok) throw new HttpsError('resource-exhausted', result.why);
});
