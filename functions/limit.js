// Google does not bill the first 10 OTP messages of a day. These limits keep the shop under that.
export const PER_DAY = 10;
export const PER_NUMBER = 3;
const DAY = 24 * 60 * 60 * 1000;

// sent = [{ to, at }] of earlier messages. Counts the last 24 hours, so no calendar day anywhere can go over.
export function check(sent, to, now) {
  const recent = sent.filter(m => m.at > now - DAY);
  if (!/^\+91[6-9]\d{9}$/.test(to)) return { ok: false, why: 'not-indian-mobile', recent };
  if (recent.length >= PER_DAY) return { ok: false, why: 'day-limit', recent };
  if (recent.filter(m => m.to === to).length >= PER_NUMBER) return { ok: false, why: 'number-limit', recent };
  return { ok: true, recent: [...recent, { to, at: now }] };
}
