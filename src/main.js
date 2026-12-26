import '@fontsource/teko/600.css';
import '@fontsource/teko/700.css';
import '@fontsource/hind/400.css';
import '@fontsource/hind/600.css';
import { art } from './art.js';

// ---------- settings (see .env)
const env = import.meta.env;
const OTP = env.VITE_OTP === 'true', PHONE = env.VITE_PHONE, PHONE_TEXT = env.VITE_PHONE_TEXT, WHATSAPP = env.VITE_WHATSAPP;

// ---------- small helpers
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = p => p.slice(0, 5) + ' ' + p.slice(5);
const digits = s => s.replace(/\D/g, '');
const memo = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* private mode */ } } };

const S = {
  lang: memo.get('lang') || (navigator.language?.startsWith('hi') ? 'hi' : 'en'),
  step: 0, svc: '', name: '', phone: '', addr: '', note: '',
  user: null, sent: false, busy: false, just: '', mine: [],
  tab: 'req', filter: '', q: '', count: 100, reqs: [], cust: [], fresh: 0,
};
const T = (en, hi) => S.lang === 'hi' ? hi : en;

const services = [
  ['cctv', '--pet', 'CCTV camera', 'CCTV कैमरा', 'New cameras at wholesale rates, and help with the ones you already have.', 'नए कैमरे थोक रेट पर, और लगे हुए कैमरों में मदद।'],
  ['laptop', '--pic', 'Laptop and desktop', 'लैपटॉप और डेस्कटॉप', 'New machines, and help when yours gives trouble.', 'नई मशीन, और आपकी मशीन में दिक्कत हो तो मदद।'],
  ['used', '--pet', 'Second-hand laptop and desktop', 'सेकंड हैंड लैपटॉप और डेस्कटॉप', 'Used machines for a smaller budget.', 'कम बजट के लिए पुराने लैपटॉप और डेस्कटॉप।'],
  ['printer', '--pic', 'Printer and monitor', 'प्रिंटर और मॉनिटर', 'Pick one at the shop, or ask for help with yours.', 'दुकान से चुनें, या अपने प्रिंटर के लिए मदद लें।'],
  ['power', '--pet', 'Battery and power backup', 'बैटरी और पावर बैकअप', 'Batteries to keep things running in a power cut.', 'बिजली जाने पर भी काम चलता रहे, ऐसी बैटरी।'],
  ['acc', '--pic', 'Speakers and accessories', 'स्पीकर और एक्सेसरीज़', 'Speakers, chargers and all computer accessories.', 'स्पीकर, चार्जर और कंप्यूटर का सारा सामान।'],
];
const svcName = k => { const v = services.find(v => v[0] === k); return v ? T(v[2], v[3]) : ''; };
const statuses = () => ({ new: T('New', 'नई'), work: T('In progress', 'काम जारी'), done: T('Done', 'पूरी') });
const locale = () => T('en-IN', 'hi-IN');
const when = t => new Date(t).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const day = t => new Date(t).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
const code = id => '#' + id.slice(0, 5).toUpperCase();
const tel = () => `<a href="tel:+91${PHONE}">${PHONE_TEXT}</a>`;
const callUs = () => `${T('Or call', 'या कॉल करें')} ${tel()}`;
// Accepts pasted numbers such as +91 98765 43210 or 098765 43210.
const mobile = v => { v = digits(v); return (v.length > 10 ? v.replace(/^(91|0)/, '') : v).slice(0, 10); };

// ---------- Firebase, loaded on demand
let db, loading, unwatch = [];
function load() {
  return loading ??= import('#db').then(async m => { await m.start(onUser); db = m; route(); if (S.step === 1) form(); })
    .catch(e => { loading = null; console.error(e); throw e; });
}
function onUser(u) {
  unwatch.forEach(f => f()); unwatch = [];
  const fresh = S.step === 1; // just logged in, not an old login being restored
  S.user = u; memo.set('in', u ? '1' : '');
  if (!u) Object.assign(S, { mine: [], reqs: [], cust: [], sent: false, step: S.step > 1 ? 0 : S.step });
  else {
    S.name ||= u.name; if (u.phone) S.phone = u.phone;
    if (fresh) S.step = u.owner ? 0 : S.svc ? 2 : 0;
    // db is not set yet when an old login is being restored, so wait for load() to finish.
    if (!u.owner) Promise.resolve(loading).then(() => { if (S.user === u) unwatch.push(db.watchMine(onMine, console.error)); });
  }
  S.busy = false; words(); form(true);
  if (u?.owner && fresh) go('#owner'); else route();
}
function onMine(list) {
  S.mine = list;
  const last = list[0];
  if (last) { S.addr ||= last.addr; S.phone ||= last.phone; S.name ||= last.name; }
  if (S.step === 3 || (S.step === 2 && !$('card').contains(document.activeElement))) form();
}

// ---------- fixed words and tiles
function words() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-hi]').forEach(e => { e.dataset.en ??= e.textContent; e.textContent = T(e.dataset.en, e.dataset.hi); });
  $('lang').textContent = T('हिंदी', 'English'); $('lang').lang = T('hi', 'en');
  $('login').textContent = S.user?.owner ? (inPanel() ? T('Log out', 'लॉग आउट') : T('Owner panel', 'मालिक पैनल')) : S.user ? T('My requests', 'मेरी रिक्वेस्ट') : T('Login', 'लॉगिन');
  $('tiles').innerHTML = services.map(v => `<article class="tile"><div class="pic" style="background:var(${v[1]})"><svg viewBox="0 0 240 150" aria-hidden="true">${art[v[0]]}</svg></div><h3>${T(v[2], v[3])}</h3><p>${T(v[4], v[5])}</p><button type="button" data-svc="${v[0]}" aria-label="${T('Ask for: ', 'पूछें: ') + T(v[2], v[3])}">${T('Ask for this', 'इसके लिए पूछें')}</button></article>`).join('');
}

// ---------- booking card
const ua = navigator.userAgent;
const inApp = /; wv\)|Instagram|FBAN|FBAV|FB_IAB/.test(ua), android = /Android/.test(ua);
let tick;

const googleButton = cls => inApp
  ? `<p class="note">${T('Google login does not open inside this app.', 'इस ऐप के अंदर Google लॉगिन नहीं खुलता।')} ${android ? '' : T('Use the menu to open this page in your browser.', 'मेन्यू से यह पेज ब्राउज़र में खोलें।')}</p>${android ? `<a class="btn ${cls}" href="intent://${location.host}/#book#Intent;scheme=https;package=com.android.chrome;end">${T('Open in Chrome', 'Chrome में खोलें')}</a>` : ''}`
  : `<button type="button" class="btn ${cls}" id="google"${db && !S.busy ? '' : ' disabled'}>${T('Continue with Google', 'Google से आगे बढ़ें')}</button>`;

function form(focus) {
  focus &&= document.activeElement !== document.body;
  clearInterval(tick);
  const s = S.step, verified = !!S.user?.phone;
  const names = [T('Choose what you need', 'क्या चाहिए, चुनें'), OTP ? T('Verify your mobile with an OTP', 'OTP से मोबाइल नंबर जाँचें') : T('Log in with Google', 'Google से लॉगिन करें'), T('Give your name and address', 'नाम और पता लिखें')];
  const ok = [!!S.svc && s !== 0, !!S.user, s === 3 && !!S.just];
  $('steps').innerHTML = names.map((t, i) => `<li class="${i === s ? 'now' : ok[i] ? 'ok' : ''}"${i === s ? ' aria-current="step"' : ''}>${t}</li>`).join('');
  const err = '<p class="err" id="err" role="alert"></p>', h = t => `<h3 tabindex="-1" id="ct">${t}</h3>`, off = S.busy ? ' disabled' : '';
  $('card').innerHTML = [
    () => h(T('What do you need help with?', 'किस चीज़ में मदद चाहिए?')) + `<fieldset class="opts"><legend hidden>${names[0]}</legend>${services.map(v => `<label><input type="radio" name="svc" id="s-${v[0]}" value="${v[0]}"${S.svc === v[0] ? ' checked' : ''}>${T(v[2], v[3])}</label>`).join('')}</fieldset>${err}<button class="btn go">${T('Continue', 'आगे बढ़ें')}</button>`,

    () => !OTP
      ? h(T('Log in to book', 'बुक करने के लिए लॉगिन करें')) + `<p>${T('One tap with the Google account on your phone. No password, no OTP.', 'फ़ोन के Google अकाउंट से एक टैप में। पासवर्ड या OTP नहीं चाहिए।')}</p>${googleButton('go')}${err}<p class="hint">${T('Prefer to talk? Call', 'बात करना चाहते हैं? कॉल करें')} ${tel()}</p>`
      : S.sent
        ? h(T('Enter the OTP', 'OTP डालें')) + `<p>${T('Sent to', 'भेजा गया')} +91 ${esc(fmt(S.phone))}</p><label for="otp">${T('6-digit OTP', '6 अंकों का OTP')}</label><input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6">${err}<button class="btn go"${off}>${T('Verify and log in', 'जाँचें और लॉगिन करें')}</button><div class="row"><button type="button" class="txt" id="again" disabled></button><button type="button" class="txt" id="chg">${T('Change number', 'नंबर बदलें')}</button></div><p class="hint">${T('No OTP? Call', 'OTP नहीं आया? कॉल करें')} ${tel()}</p>`
        : h(T('Log in with your mobile', 'मोबाइल से लॉगिन करें')) + `<label for="phone">${T('Mobile number', 'मोबाइल नंबर')}</label><div class="tel"><span>+91</span><input id="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="16" value="${esc(S.phone)}"></div>${err}<button class="btn go"${db && !S.busy ? '' : ' disabled'}>${T('Send OTP', 'OTP भेजें')}</button><p class="or">${T('or', 'या')}</p>${googleButton('line alt')}`,

    () => h(T('Where should we reach you?', 'आपसे कहाँ मिलें?')) + `<p>${svcName(S.svc)} <button type="button" class="txt" id="chs">${T('Change', 'बदलें')}</button></p><label for="name">${T('Name', 'नाम')}</label><input id="name" autocomplete="name" maxlength="60" value="${esc(S.name)}">${verified
      ? `<label for="ph2">${T('Phone (verified)', 'फ़ोन (जाँचा हुआ)')}</label><input id="ph2" readonly value="+91 ${esc(fmt(S.phone))}">`
      : `<label for="phone">${T('Mobile number', 'मोबाइल नंबर')}</label><div class="tel"><span>+91</span><input id="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="16" value="${esc(S.phone)}"></div>`}<label for="addr">${T('Address', 'पता')}</label><textarea id="addr" autocomplete="street-address" maxlength="200">${esc(S.addr)}</textarea><label for="note">${T('What is the problem? (optional)', 'क्या दिक्कत है? (ज़रूरी नहीं)')}</label><input id="note" maxlength="140" value="${esc(S.note)}">${err}<button class="btn go"${off}>${S.busy ? T('Sending', 'भेज रहे हैं') : T('Send request', 'रिक्वेस्ट भेजें')}</button><p class="hint">${T('Used only for your service at this shop.', 'सिर्फ़ इस दुकान की सर्विस के लिए इस्तेमाल होगा।')} <a href="/privacy.html">${T('Privacy', 'प्राइवेसी')}</a></p>`,

    () => h(S.just ? T('Request sent. The shop will call you.', 'रिक्वेस्ट भेज दी। दुकान से कॉल आएगी।') : T('My requests', 'मेरी रिक्वेस्ट'))
      + (S.just && WHATSAPP ? `<a class="btn go" id="wa" target="_blank" rel="noopener" href="https://wa.me/91${WHATSAPP}?text=${encodeURIComponent(T(`Hello, I sent request ${code(S.just)} on the website for: `, `नमस्ते, मैंने वेबसाइट पर रिक्वेस्ट ${code(S.just)} भेजी है: `) + (S.mine.find(r => r.id === S.just) ? svcName(S.mine.find(r => r.id === S.just).svc) : ''))}">${T('Tell the shop on WhatsApp', 'WhatsApp पर दुकान को बताएँ')}</a>` : '')
      + (S.mine.length ? `<ul class="mine">${S.mine.map(r => `<li><span><b>${svcName(r.svc)}</b><small>${code(r.id)}, ${when(r.at)}</small></span><span class="tag ${r.status}">${statuses()[r.status]}</span></li>`).join('')}</ul>` : S.just ? '' : `<p>${T('You have no requests yet.', 'अभी कोई रिक्वेस्ट नहीं है।')}</p>`)
      + `<button type="button" class="btn ${S.just && WHATSAPP ? 'line alt' : 'go'}" id="more">${T('Book another service', 'एक और सर्विस बुक करें')}</button><div class="row"><button type="button" class="txt" id="out">${T('Log out', 'लॉग आउट')}</button></div>`,
  ][s]();
  if (s === 1 && !db) load().catch(() => { if (S.step === 1) $('err').innerHTML = T('Login could not open. Check your internet.', 'लॉगिन नहीं खुला। इंटरनेट जाँचें।') + ' ' + callUs(); });
  if (s === 1 && S.sent) {
    let n = 30;
    const show = () => { const b = $('again'); if (!b) return clearInterval(tick); b.disabled = n > 0; b.textContent = n > 0 ? T(`Resend OTP in ${n}s`, `${n} सेकंड में दोबारा भेजें`) : T('Resend OTP', 'OTP दोबारा भेजें'); if (n-- <= 0) clearInterval(tick); };
    show(); tick = setInterval(show, 1000);
  }
  if (focus && !$('site').hidden) ($('otp') || (s === 1 && $('phone')) || $('ct')).focus({ preventScroll: true });
}

// Runs one action with the button locked, and shows a plain message if it fails.
async function run(job, message) {
  if (S.busy) return;
  S.busy = true;
  const b = $('card').querySelector('.go'); if (b) b.disabled = true; if ($('google')) $('google').disabled = true;
  try { await job(); S.busy = false; } catch (e) {
    S.busy = false; console.error(e); form();
    const text = message(e.code || '', e); if (text) $('err').innerHTML = text;
  }
}
const offline = () => T('No internet. Try again when you are online.', 'इंटरनेट नहीं है। नेट आने पर फिर कोशिश करें।') + ' ' + callUs();
const loginError = c => c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request' ? ''
  : c === 'auth/popup-blocked' ? T('Your browser blocked the login window. Tap the button again.', 'ब्राउज़र ने लॉगिन विंडो रोक दी। बटन फिर दबाएँ।')
  : c === 'auth/operation-not-allowed' ? `${T('Online booking is not open yet. Please call', 'ऑनलाइन बुकिंग अभी शुरू नहीं हुई है। कृपया कॉल करें')} ${tel()}`
  : c === 'auth/network-request-failed' ? offline() : T('Login did not work. Try again.', 'लॉगिन नहीं हुआ। फिर कोशिश करें।') + ' ' + callUs();
const sendCode = () => run(async () => { S.sent = false; await db.sendOtp(S.phone, S.lang); S.sent = true; S.busy = false; form(true); },
  c => c === 'auth/network-request-failed' ? offline() : c === 'auth/invalid-phone-number' ? T('Check the mobile number.', 'मोबाइल नंबर जाँचें।')
    : T('OTP is not available right now. Continue with Google below.', 'अभी OTP नहीं जा रहा। नीचे Google से आगे बढ़ें।') + ' ' + callUs());

const bad = (id, text) => { $('err').textContent = text; $(id)?.focus(); };
const phoneOk = p => /^[6-9]\d{9}$/.test(p);
const phoneMsg = () => T('Enter a 10-digit mobile number.', '10 अंकों का मोबाइल नंबर डालें।');
const toTop = () => { if ($('card').getBoundingClientRect().top < 80) $('card').scrollIntoView(); };

$('card').addEventListener('submit', e => {
  e.preventDefault();
  if (S.busy) return;
  if (S.step === 0) {
    if (!S.svc) return bad('s-cctv', T('Choose one to continue.', 'आगे बढ़ने के लिए एक चुनें।'));
    S.step = S.user ? 2 : 1; form(true); return toTop();
  }
  if (S.step === 1 && !S.sent) return phoneOk(S.phone) ? sendCode() : bad('phone', phoneMsg());
  if (S.step === 1) {
    const otp = $('otp').value;
    if (otp.length !== 6) return bad('otp', T('Enter the 6-digit OTP.', '6 अंकों का OTP डालें।'));
    return run(() => db.checkOtp(otp), c => c === 'auth/invalid-verification-code' ? T('That OTP does not match. Try again.', 'OTP मेल नहीं खाता। फिर से डालें।')
      : c === 'auth/code-expired' ? T('That OTP has expired. Send a new one.', 'OTP पुराना हो गया। नया भेजें।') : loginError(c));
  }
  if (S.step === 2) {
    const r = { name: S.name.trim(), phone: S.phone, addr: S.addr.trim(), svc: S.svc, note: S.note.trim() };
    if (r.name.length < 2) return bad('name', T('Enter your name.', 'अपना नाम लिखें।'));
    if (!phoneOk(r.phone)) return bad('phone', phoneMsg());
    if (r.addr.length < 5) return bad('addr', T('Enter your address.', 'अपना पता लिखें।'));
    if (!navigator.onLine) return void ($('err').innerHTML = offline());
    run(async () => { S.just = await db.addRequest(r); Object.assign(S, { step: 3, note: '', svc: '', busy: false }); form(true); toTop(); },
      c => c === 'permission-denied' ? T('Please wait a minute before sending another request.', 'दूसरी रिक्वेस्ट भेजने से पहले एक मिनट रुकें।') + ' ' + callUs() : T('Not sent. Try again.', 'नहीं भेजी गई। फिर कोशिश करें।') + ' ' + callUs());
  }
});
$('card').addEventListener('input', ({ target: t }) => {
  if (t.name === 'svc') S.svc = t.value;
  else if (t.id === 'phone') S.phone = t.value = mobile(t.value);
  else if (t.id === 'otp') t.value = digits(t.value);
  else if (['name', 'addr', 'note'].includes(t.id)) S[t.id] = t.value;
  if ($('err')) $('err').textContent = '';
});
$('card').addEventListener('click', ({ target: { id } }) => {
  if (id === 'google') run(() => db.googleLogin(), loginError);
  else if (id === 'chg') { S.sent = false; form(true); }
  else if (id === 'again') sendCode();
  else if (id === 'chs') { S.step = 0; form(true); }
  else if (id === 'more') { Object.assign(S, { svc: '', just: '', step: 0 }); form(true); }
  else if (id === 'out') leave();
});

function toBook(step) {
  S.step = step; S.just = '';
  if (inPanel()) { history.replaceState(null, '', '#book'); route(); }
  form(true); $('book').scrollIntoView();
}
async function leave() {
  await db.logout();
  Object.assign(S, { step: 0, svc: '', name: '', phone: '', addr: '', note: '', just: '' });
  form(); if (location.hash === '#owner') go('#top');
}
$('tiles').addEventListener('click', e => { const b = e.target.closest('[data-svc]'); if (b) { S.svc = b.dataset.svc; toBook(S.user ? 2 : 1); } });
$('login').addEventListener('click', () => {
  if (!S.user) toBook(1);
  else if (!S.user.owner) toBook(3);
  else inPanel() ? leave() : go('#owner');
});
$('lang').addEventListener('click', () => { S.lang = T('hi', 'en'); memo.set('lang', S.lang); words(); form(); saleForm(); if (inPanel()) owner(); });

// ---------- owner panel
const inPanel = () => location.hash === '#owner' && !!S.user?.owner;
const who = p => S.cust.find(c => c.phone === p);
const tag = n => `<span class="tag ${n ? 'past' : 'first'}">${n ? T('Past customer', 'पुराना ग्राहक') : T('New customer', 'नया ग्राहक')}</span>`;
const newest = c => [...c.buys].sort((a, b) => b.at - a.at);
let watching = 0, known;

function watchPanel() {
  if (watching === S.count) return;
  const first = !watching; watching = S.count;
  const fail = e => { console.error(e); $('oErr').textContent = T('Could not load. Check the internet and open the page again.', 'लोड नहीं हुआ। इंटरनेट जाँचें और पेज फिर खोलें।'); };
  if (!first) unwatch.shift()?.();
  known = null;
  unwatch.unshift(db.watchRequests(S.count, list => {
    const fresh = known ? list.filter(r => r.status === 'new' && !known.has(r.id)).length : 0;
    known = new Set(list.map(r => r.id)); S.reqs = list; $('oErr').textContent = '';
    if (fresh) { S.fresh += fresh; ring(); }
    if (inPanel()) owner();
  }, fail));
  if (first) unwatch.push(db.watchCustomers(list => { S.cust = list; if (inPanel()) owner(); }, fail), () => { watching = 0; });
}

// Sound and a count in the tab title when a request comes in while the panel is open.
let sound;
addEventListener('pointerdown', () => { S.fresh = 0; title(); if (inPanel()) { sound ??= new (window.AudioContext || window.webkitAudioContext)(); sound.resume?.(); } });
const pageTitle = document.title, title = () => { document.title = (S.fresh ? `(${S.fresh}) ` : '') + pageTitle; };
function ring() {
  title(); navigator.vibrate?.([200, 100, 200]);
  if (!sound) return;
  [0, .22].forEach((at, i) => { const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime + at; o.frequency.value = i ? 1100 : 820; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g).connect(sound.destination); o.start(t); o.stop(t + .36); });
}

function owner() {
  const n = statuses(), R = S.tab === 'req', keep = document.activeElement?.id;
  $('tabs').innerHTML = [['req', T('Requests', 'रिक्वेस्ट')], ['cus', T('Customers', 'ग्राहक')]].map(t => `<button type="button" id="t-${t[0]}" data-t="${t[0]}" aria-pressed="${S.tab === t[0]}">${t[1]}</button>`).join('');
  $('vReq').hidden = !R; $('vCus').hidden = R;
  $('sum').innerHTML = Object.keys(n).map(k => `<button type="button" id="f-${k}" data-f="${k}" aria-pressed="${S.filter === k}">${n[k]}<b>${S.reqs.filter(r => r.status === k).length}</b></button>`).join('');
  $('list').innerHTML = S.reqs.filter(r => !S.filter || r.status === S.filter).map(r => {
    const b = who(r.phone) ? newest(who(r.phone)) : [];
    return `<div class="req"><div><b>${esc(r.name)}</b>${tag(b.length)}<small>${code(r.id)}, ${when(r.at)}${b.length ? `<br>${T('Bought', 'खरीदा')}: ${esc(b.map(x => x.item).join(', '))}` : ''}</small></div><div>${svcName(r.svc)}${r.note ? ': ' + esc(r.note) : ''}<small>${esc(r.addr)}</small></div><a class="btn" href="tel:+91${esc(r.phone)}">${T('Call', 'कॉल')} ${esc(fmt(r.phone))}</a><select id="st-${esc(r.id)}" data-id="${esc(r.id)}" aria-label="${T('Status', 'स्थिति')} ${code(r.id)}">${Object.keys(n).map(k => `<option value="${k}"${k === r.status ? ' selected' : ''}>${n[k]}</option>`).join('')}</select></div>`;
  }).join('') || `<p>${S.reqs.length ? T('Nothing here right now.', 'अभी यहाँ कुछ नहीं है।') : T('No requests yet. They show up here as soon as a customer sends one.', 'अभी कोई रिक्वेस्ट नहीं है। ग्राहक के भेजते ही यहाँ दिखेगी।')}</p>`;
  $('find').placeholder = T('Search name, number or item', 'नाम, नंबर या सामान खोजें'); $('find').setAttribute('aria-label', $('find').placeholder);
  $('addB').textContent = $('sale').hidden ? T('Add a sale', 'बिक्री जोड़ें') : T('Close', 'बंद करें');
  $('older').hidden = !R || S.reqs.length < S.count; $('older').textContent = T('Show older requests', 'पुरानी रिक्वेस्ट देखें');
  $('csv').textContent = T('Download backup (Excel)', 'बैकअप डाउनलोड करें (Excel)');
  customers();
  if (keep && document.activeElement?.id !== keep) $(keep)?.focus({ preventScroll: true });
}

// Saved customers, plus people who sent a request but have not bought anything yet.
function everyone() {
  const all = new Map(S.reqs.map(r => [r.phone, { phone: r.phone, name: r.name, addr: r.addr, buys: [], last: r.at }]).reverse());
  S.cust.forEach(c => all.set(c.phone, { ...c, last: Math.max(all.get(c.phone)?.last || 0, ...c.buys.map(b => b.at)) }));
  return [...all.values()].sort((a, b) => b.last - a.last);
}
function customers() {
  const q = S.q.trim().toLowerCase(), d = digits(q);
  const found = everyone().filter(c => !q || (c.name + ' ' + c.addr + ' ' + c.buys.map(b => b.item).join(' ')).toLowerCase().includes(q) || (d && c.phone.includes(d)));
  $('cus').innerHTML = found.slice(0, 100).map(c => `<div class="req cus"><div><b>${esc(c.name)}</b>${tag(c.buys.length)}<small>${esc(c.addr)}</small></div><ul class="buys">${newest(c).map(b => `<li><span>${esc(b.item)}</span><time>${day(b.at)}<button type="button" class="x" data-p="${esc(c.phone)}" data-item="${esc(b.item)}" data-at="${esc(b.at)}" aria-label="${T('Remove', 'हटाएँ')}: ${esc(b.item)}">✕</button></time></li>`).join('') || `<li>${T('No purchase yet', 'अभी कुछ नहीं खरीदा')}</li>`}</ul><div class="cus-end"><a class="btn line" href="tel:+91${esc(c.phone)}">${T('Call', 'कॉल')} ${esc(fmt(c.phone))}</a><button type="button" class="txt" data-del="${esc(c.phone)}">${T('Delete customer', 'ग्राहक हटाएँ')}</button></div></div>`).join('')
    + (found.length > 100 ? `<p>${T(`Showing 100 of ${found.length}. Search to find the rest.`, `${found.length} में से 100 दिख रहे हैं। बाकी के लिए खोजें।`)}</p>` : '')
    || `<p>${q ? T('No customer matches.', 'कोई ग्राहक नहीं मिला।') : T('No customers yet. Use "Add a sale" to enter old ones.', 'अभी कोई ग्राहक नहीं है। पुराने ग्राहक "बिक्री जोड़ें" से डालें।')}</p>`;
}
function saleForm() {
  $('sale').innerHTML = `<label>${T('Mobile number', 'मोबाइल नंबर')}<input id="sPh" type="tel" inputmode="numeric" maxlength="16"></label><label>${T('Name', 'नाम')}<input id="sNm" maxlength="60"></label><label class="wide">${T('Address', 'पता')}<input id="sAd" maxlength="200"></label><label>${T('What they bought', 'क्या खरीदा')}<input id="sIt" maxlength="120"></label><label>${T('Date (blank means today)', 'तारीख (खाली मतलब आज)')}<input id="sDt" type="date"></label><p class="bad wide" id="sEr" role="alert"></p><button class="btn wide">${T('Save', 'सेव करें')}</button>`;
}
const ownerJob = p => p.then(() => { $('oErr').textContent = ''; }, e => { console.error(e); $('oErr').textContent = T('Not saved. Check the internet and try again.', 'सेव नहीं हुआ। इंटरनेट जाँचें और फिर कोशिश करें।'); owner(); });
// The first tap asks, the second tap within 4 seconds deletes.
function sure(b) {
  if (b.classList.contains('sure')) return true;
  const old = b.textContent; b.classList.add('sure'); b.textContent = T('Tap again to delete', 'हटाने के लिए फिर दबाएँ');
  setTimeout(() => { b.classList.remove('sure'); b.textContent = old; }, 4000);
  return false;
}
// Cells that start like a formula get a quote in front, so Excel never runs what a customer typed.
const csv = lines => '\ufeff' + lines.map(l => l.map(v => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`).join(',')).join('\r\n');
function download(name, text) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type: 'text/csv' })), download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
async function backup() {
  const { requests, customers } = await db.allData(), d = new Date().toLocaleDateString('en-CA'), date = t => new Date(t).toLocaleString('en-IN');
  if (S.tab === 'req') download(`requests-${d}.csv`, csv([['Code', 'Date', 'Name', 'Phone', 'Address', 'Service', 'Problem', 'Status'], ...requests.map(r => [code(r.id), date(r.at), r.name, r.phone, r.addr, r.svc, r.note, r.status])]));
  else download(`customers-${d}.csv`, csv([['Phone', 'Name', 'Address', 'Bought', 'Date'], ...customers.flatMap(c => c.buys.length ? newest(c).map(b => [c.phone, c.name, c.addr, b.item, date(b.at)]) : [[c.phone, c.name, c.addr, '', '']])]));
}

$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { S.tab = b.dataset.t; owner(); } });
$('sum').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { S.filter = S.filter === b.dataset.f ? '' : b.dataset.f; owner(); } });
$('list').addEventListener('change', e => { if (e.target.dataset.id) ownerJob(db.setStatus(e.target.dataset.id, e.target.value)); });
$('older').addEventListener('click', () => { S.count += 200; watchPanel(); });
$('csv').addEventListener('click', () => ownerJob(backup()));
$('find').addEventListener('input', e => { S.q = e.target.value; customers(); });
$('addB').addEventListener('click', () => { $('sale').hidden = !$('sale').hidden; owner(); if (!$('sale').hidden) $('sPh').focus(); });
$('cus').addEventListener('click', e => {
  const x = e.target.closest('.x'), del = e.target.closest('[data-del]');
  if (x && sure(x)) ownerJob(db.removeSale(x.dataset.p, { item: x.dataset.item, at: +x.dataset.at }));
  if (del && sure(del)) ownerJob(db.removeCustomer(del.dataset.del));
});
$('sale').addEventListener('input', e => {
  $('sEr').textContent = '';
  if (e.target.id !== 'sPh') return;
  e.target.value = mobile(e.target.value);
  const c = e.target.value.length === 10 && everyone().find(c => c.phone === e.target.value);
  if (c) { $('sNm').value = c.name; $('sAd').value = c.addr; }
});
$('sale').addEventListener('submit', e => {
  e.preventDefault();
  const v = i => $(i).value.trim(), no = (i, t) => { $('sEr').textContent = t; $(i).focus(); };
  if (!/^\d{10}$/.test(v('sPh'))) return no('sPh', phoneMsg());
  if (!v('sNm')) return no('sNm', T('Enter the name.', 'नाम लिखें।'));
  if (!v('sIt')) return no('sIt', T('Enter what they bought.', 'क्या खरीदा, लिखें।'));
  ownerJob(db.addSale({ phone: v('sPh'), name: v('sNm'), addr: v('sAd'), item: v('sIt'), at: v('sDt') ? new Date(v('sDt') + 'T12:00').getTime() : Date.now() }));
  saleForm(); $('sale').hidden = true; S.q = $('find').value = ''; owner();
});

// ---------- which view to show
const go = h => { if (location.hash === h) route(); else location.hash = h; };
function route() {
  if (location.hash === '#owner' && !S.user?.owner && !loading) history.replaceState(null, '', '#top');
  if (location.hash === '#owner' && db && !S.user?.owner) history.replaceState(null, '', '#top');
  const o = inPanel(), was = !$('ownerV').hidden;
  $('site').hidden = o; $('ownerV').hidden = !o; $('bar').hidden = o; $('nav').style.visibility = o ? 'hidden' : '';
  document.body.classList.toggle('own', o); if (o !== was) words();
  if (o) { if (db) watchPanel(); owner(); if (!was) scrollTo(0, 0); }
  else if (was) (location.hash.length > 1 && $(location.hash.slice(1)) || $('top')).scrollIntoView();
}
addEventListener('hashchange', route);

// ---------- hero camera follows the finger or mouse
$('leds').innerHTML = [...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `<circle cx="${240 + 57 * Math.cos(a)}" cy="${282 + 57 * Math.sin(a)}" r="6"/>`; }).join('');
addEventListener('pointermove', e => {
  if (!$('hero').getBoundingClientRect().height) return;
  const b = $('leds').ownerSVGElement.getBoundingClientRect(), c = (v, a, z) => Math.max(a, Math.min(z, v));
  const x = (e.clientX - b.left - b.width / 2) / innerWidth * 2, y = (e.clientY - b.top - b.height * .62) / innerHeight * 2;
  $('hero').classList.remove('idle'); $('eye').style.transform = `translate(${c(x * 62, -62, 62)}px,${c(y * 40, -22, 34)}px)`;
}, { passive: true });
new IntersectionObserver(e => $('bar').classList.toggle('off', e[0].isIntersecting), { rootMargin: '0px 0px -25% 0px' }).observe($('card'));

// ---------- start
if (env.VITE_HOURS_EN) $('hoursT').hidden = $('hours').hidden = false;
words(); form(); saleForm();
if (memo.get('in') || location.hash === '#owner') load().catch(() => {});
route();
