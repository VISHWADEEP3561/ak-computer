// Everything that talks to Firebase. main.js loads this file only when it is needed,
// so the first page opens fast on a slow phone connection.
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithPhoneNumber, RecaptchaVerifier, signOut } from 'firebase/auth';
import { getFirestore, collection, doc, query, where, orderBy, limit, onSnapshot, getDoc, getDocs, writeBatch, updateDoc, setDoc, serverTimestamp, arrayUnion, arrayRemove } from 'firebase/firestore';

let auth, db, confirmation;

const rows = snap => snap.docs.map(d => {
  const v = d.data({ serverTimestamps: 'estimate' });
  return { ...v, id: d.id, at: v.at?.toMillis?.() ?? 0 };
});
const people = snap => snap.docs.map(d => ({ name: '', addr: '', buys: [], ...d.data(), phone: d.id }));

async function person(u) {
  if (!u) return null;
  const owner = await getDoc(doc(db, 'owners', u.uid)).then(d => d.exists(), () => false);
  return { uid: u.uid, name: u.displayName || '', phone: (u.phoneNumber || '').replace(/^\+91/, ''), owner };
}

// Firebase Hosting serves the project's own settings at this address, so no keys are kept in the code.
export async function start(onUser) {
  const res = await fetch('/__/firebase/init.json');
  if (!res.ok) throw new Error('no-firebase-config');
  const app = initializeApp(await res.json());
  auth = getAuth(app);
  db = getFirestore(app);
  await new Promise(done => onAuthStateChanged(auth, async u => { onUser(await person(u)); done(); }));
}

export async function googleLogin() {
  const google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, google);
}

export async function sendOtp(phone, lang) {
  auth.languageCode = lang;
  const box = document.createElement('div');
  document.getElementById('robot').replaceChildren(box);
  confirmation = await signInWithPhoneNumber(auth, '+91' + phone, new RecaptchaVerifier(auth, box, { size: 'invisible' }));
}
export const checkOtp = code => confirmation.confirm(code);
export const logout = () => signOut(auth);

export async function addRequest({ name, phone, addr, svc, note }) {
  const uid = auth.currentUser.uid, ref = doc(collection(db, 'requests')), batch = writeBatch(db);
  batch.set(ref, { uid, name, phone, addr, svc, note, status: 'new', at: serverTimestamp() });
  batch.set(doc(db, 'users', uid), { last: serverTimestamp(), req: ref.id });
  await batch.commit();
  return ref.id;
}
export const watchMine = (cb, fail) => onSnapshot(
  query(collection(db, 'requests'), where('uid', '==', auth.currentUser.uid)),
  s => cb(rows(s).sort((a, b) => b.at - a.at)), fail);

// ---- owner only (firestore.rules refuses these for everyone else)
export const watchRequests = (count, cb, fail) => onSnapshot(
  query(collection(db, 'requests'), orderBy('at', 'desc'), limit(count)), s => cb(rows(s)), fail);
export const watchCustomers = (cb, fail) => onSnapshot(collection(db, 'customers'), s => cb(people(s)), fail);
export const setStatus = (id, status) => updateDoc(doc(db, 'requests', id), { status });
export const addSale = ({ phone, name, addr, item, at }) => setDoc(doc(db, 'customers', phone),
  { name, addr, buys: arrayUnion({ item, at }), updated: serverTimestamp() }, { merge: true });
export const removeSale = (phone, buy) => updateDoc(doc(db, 'customers', phone), { buys: arrayRemove(buy) });
export async function removeCustomer(phone) {
  const found = (await getDocs(query(collection(db, 'requests'), where('phone', '==', phone)))).docs.map(d => d.ref);
  const refs = [doc(db, 'customers', phone), ...found];
  while (refs.length) {
    const batch = writeBatch(db);
    refs.splice(0, 400).forEach(r => batch.delete(r));
    await batch.commit();
  }
}
export const allData = async () => ({
  requests: rows(await getDocs(query(collection(db, 'requests'), orderBy('at', 'desc')))),
  customers: people(await getDocs(collection(db, 'customers'))),
});
