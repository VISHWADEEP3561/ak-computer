// Stand-in for db.js, used only by "npm run demo". Nothing is saved.
// Demo OTP is 123456. Open /?owner to log in as the owner.
const D = 864e5, now = Date.now(), wait = () => new Promise(r => setTimeout(r, 150));
let user = null, tell = () => {}, sentTo = '', n = 3;
const watchers = new Set();
const data = {
  requests: [
    { id: 'demo3', uid: 'x', name: 'Ramesh K.', phone: '5550123403', svc: 'cctv', addr: 'Near bus stand, Maudaha', note: 'One camera shows no picture', at: now - D / 30, status: 'new' },
    { id: 'demo2', uid: 'x', name: 'Sunita D.', phone: '5550123402', svc: 'printer', addr: 'Station road, Maudaha', note: '', at: now - D / 5, status: 'work' },
  ],
  customers: [
    { phone: '5550123403', name: 'Ramesh K.', addr: 'Near bus stand, Maudaha', buys: [{ item: 'CCTV set, 4 cameras', at: now - D * 131 }] },
  ],
};
const copy = v => JSON.parse(JSON.stringify(v));
const changed = () => watchers.forEach(f => f());
const watch = f => { watchers.add(f); setTimeout(f); return () => watchers.delete(f); };
const login = async u => { await wait(); user = u; tell(copy(u)); };
const onlyOwner = () => { if (!user?.owner) throw new Error('permission-denied'); };

export async function start(onUser) { tell = onUser; await wait(); onUser(null); }
export const googleLogin = () => login({ uid: 'g1', name: 'Demo Customer', phone: '', owner: location.search === '?owner' });
export const sendOtp = async phone => { await wait(); if (phone === '9999999999') throw new Error('sms-limit'); sentTo = phone; };
export const checkOtp = async code => { await wait(); if (code !== '123456') throw Object.assign(new Error('bad code'), { code: 'auth/invalid-verification-code' }); await login({ uid: 'p' + sentTo, name: '', phone: sentTo, owner: location.search === '?owner' }); };
export const logout = async () => { user = null; watchers.clear(); tell(null); };
export async function addRequest(r) { await wait(); const id = 'demo' + ++n; data.requests.unshift({ ...r, id, uid: user.uid, status: 'new', at: Date.now() }); changed(); return id; }
export const watchMine = cb => watch(() => cb(copy(data.requests.filter(r => r.uid === user?.uid))));
export const watchRequests = (count, cb) => { onlyOwner(); return watch(() => cb(copy(data.requests.slice(0, count)))); };
export const watchCustomers = cb => { onlyOwner(); return watch(() => cb(copy(data.customers))); };
export async function setStatus(id, status) { data.requests.find(r => r.id === id).status = status; changed(); }
export async function addSale({ phone, name, addr, item, at }) {
  let c = data.customers.find(c => c.phone === phone);
  if (!c) data.customers.push(c = { phone, buys: [] });
  Object.assign(c, { name, addr }); c.buys.push({ item, at }); changed();
}
export async function removeSale(phone, buy) { const c = data.customers.find(c => c.phone === phone); c.buys = c.buys.filter(b => b.item !== buy.item || b.at !== buy.at); changed(); }
export async function removeCustomer(phone) { for (const k of ['customers', 'requests']) data[k] = data[k].filter(x => x.phone !== phone); changed(); }
export const allData = async () => copy(data);
// Lets the browser test act like a second customer sending a request.
window.demoRequest = r => { data.requests.unshift({ id: 'demo' + ++n, uid: 'y', status: 'new', at: Date.now(), note: '', ...r }); changed(); };
