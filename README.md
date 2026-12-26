# A.K Computer & Enterprises, Maudaha

Shop ki website: services, login, service booking, aur sirf owner ke liye panel (requests, customers, purani kharid).

**Site live hai:** https://ak-computer-maudaha.web.app

- Roz ke kaam (owner badalna, number badalna, deploy): [HANDOVER.md](HANDOVER.md)
- Code samajhna: [CLAUDE.md](CLAUDE.md)

Vite + Firebase (Hosting, Authentication, Firestore). Node.js 22 ya naya chahiye.

## Pehle try karo (bina Firebase)

```
npm install
npm run demo
```

- Customer: `http://localhost:5173`
- Owner: `http://localhost:5173/?owner`
- Demo me kuch save nahi hota. Demo OTP `123456` hai.

## Naye Firebase project pe shuru se lagana

Ye ho chuka hai. Sirf tab chahiye jab project dobara banana pade. Naya project ID ho to `.firebaserc` me bhi badlo.

1. [Firebase console](https://console.firebase.google.com) me project banao. Project ID `ak-computer-maudaha` rakho; website ka address `https://PROJECT-ID.web.app` hoga. Doosri ID mile to `.env` me `VITE_SITE` badlo.
2. **Authentication > Sign-in method:** Google ko enable karo.
3. **Firestore Database > Create database:** location `asia-south1 (Mumbai)`, production mode.
4. **Project settings > Your apps:** Web app (`</>`) banao aur "Firebase Hosting" pe tick karo. Koi key copy nahi karni.
5. Terminal me:

```
npx firebase-tools@16 login
npm run deploy
```

## Owner ko panel dena

1. Owner live site pe ek baar login kare.
2. **Authentication > Users** me uska **User UID** copy karo.
3. **Firestore** me collection `owners` banao, Document ID = wahi UID. Ek field daal do, jaise `name: Ashish`.
4. Owner page refresh kare. Upar "Owner panel" button aa jayega.

Sirf `owners` me jo hai wahi panel ka data padh sakta hai. Ye `firestore.rules` me lock hai.

## Shop ki details badalna

`.env` kholo: phone, WhatsApp, timings. Fir `npm run deploy`.
Photo badalni ho to `photos/` me nayi `owner.webp`, `shop.webp` ya `og.jpg` rakh do.

## Mobile OTP chalu karna (baad me)

SMS ke liye Firebase ka Blaze plan aur billing account chahiye. Google roz ke pehle 10 SMS ka paisa nahi leta. `functions/` ka code 24 ghante me 10 SMS ke baad OTP rok deta hai.

1. Project ko **Blaze** pe upgrade karo aur ek budget alert lagao.
2. **Authentication > Settings:** Identity Platform pe upgrade karo. **SMS region policy** me sirf India allow karo.
3. **Authentication > Sign-in method:** Phone enable karo.
4. `npm run deploy:otp` chalao. **Authentication > Settings > Blocking functions** me `smsLimit` dikhna chahiye. Na dikhe to aage mat badho.
5. `.env` me `VITE_OTP=true` karo, fir `npm run deploy`.
6. Owner OTP se login karega to uska UID naya hoga. Use bhi `owners` me daalo.

## Backup

Owner panel me "Download backup (Excel)" hai, Requests aur Customers dono me. Hafte me ek baar download kar lo.

## Tests

- `npm test`: OTP limit
- `npm run test:rules`: database ke rules, Google ke emulator pe (Java chahiye)
