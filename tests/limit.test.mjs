import test from 'node:test';
import assert from 'node:assert/strict';
import { check, PER_DAY, PER_NUMBER } from '../functions/limit.js';
const H = 36e5, now = Date.UTC(2026, 11, 26, 6), to = n => '+9198765432' + String(n).padStart(2, '0');

test('the 10th message of the day goes, the 11th does not', () => {
  let sent = [];
  for (let i = 0; i < PER_DAY; i++) { const r = check(sent, to(i), now + i); assert.ok(r.ok); sent = r.recent; }
  assert.equal(check(sent, to(50), now + 99).why, 'day-limit');
});
test('messages older than 24 hours are forgotten', () => {
  const sent = Array.from({ length: PER_DAY }, (_, i) => ({ to: to(i), at: now - 25 * H }));
  assert.deepEqual(check(sent, to(1), now), { ok: true, recent: [{ to: to(1), at: now }] });
});
test('one number cannot use up everyone\'s messages', () => {
  const sent = Array.from({ length: PER_NUMBER }, () => ({ to: to(1), at: now - H }));
  assert.equal(check(sent, to(1), now).why, 'number-limit');
  assert.ok(check(sent, to(2), now).ok);
});
test('only Indian mobile numbers', () => {
  for (const n of ['+14155550123', '+911234567890', '9876543210', '']) assert.equal(check([], n, now).why, 'not-indian-mobile');
});
