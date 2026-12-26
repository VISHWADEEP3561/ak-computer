# Notes for anyone (or any AI assistant) working on this code

Website of a small CCTV, laptop and computer shop in Maudaha, UP. Most visitors are on phones, many read Hindi.
Live at https://ak-computer-maudaha.web.app. How-to steps for the shop side are in `HANDOVER.md`; first-time setup is in `README.md`.

## Rules to keep

- **It must stay free.** The project is on Firebase's Spark plan with no card. Do not add anything that needs Blaze (Cloud Functions, Storage, SMS) without asking.
- **This repo is public.** Never commit an email address, a user UID, a key, or customer data. Commit with a GitHub noreply address.
- **The owner panel is owner-only.** The real lock is `firestore.rules`, not the UI. Any new collection needs its own rule; everything not listed is denied.
- **Every visible word needs English and Hindi.** In HTML use `data-hi="..."`; in JS use `T('English', 'हिंदी')`.
- **Phone first.** Check at 360px and 390px wide before laptop.
- Never invent reviews, prices, offers or claims for the shop.
- Deploying changes the public site. Ask first.

## Map

| File | What it does |
|---|---|
| `index.html`, `privacy.html` | Page text and structure. `%VITE_...%` comes from `.env` |
| `.env` | Phone, WhatsApp, timings, OTP switch. Public values, committed on purpose |
| `src/main.js` | Booking card (`form`), owner panel (`owner`, `customers`), language, routing (`route`, `#owner`) |
| `src/db.js` | The only file that talks to Firebase. Loaded on demand to keep the first page small |
| `src/db.demo.js` | Pretend database for `npm run demo`. Same exports as `db.js`; change both together |
| `src/style.css`, `src/art.js` | Styles; drawings on the service tiles |
| `firestore.rules` | Who can read and write what |
| `functions/` | Stops OTP SMS after 10 in 24 hours. Not deployed |
| `docs/` | Owner panel pictures for the guide, made with demo data |
| `photos/` | Source photos; `scripts/photos.mjs` copies them to `public/` at build |

## Data (Firestore)

- `requests/{id}`: `uid, name, phone, addr, svc, note, status (new | work | done), at`
- `customers/{10-digit phone}`: `name, addr, buys: [{ item, at }], updated`. Owner only.
- `owners/{uid}`: having a document here makes that login an owner. Can be written only from the Firebase console.
- `users/{uid}`: `last, req`. Written in the same batch as a request; the rules use it to allow one request a minute.

If you rename a field, change `db.js`, `db.demo.js` and `firestore.rules` together, and keep old records readable.

Planned work, in order, is in `HANDOVER.md` under "Aage kya karna hai".

## Commands

```
npm install
npm run demo        # try it without Firebase; /?owner opens the owner side; OTP 123456
npm run build
npm test            # OTP limit
npm run test:rules  # security rules on Google's emulator, needs Java
```

Deploy steps are in `HANDOVER.md`, section 5. A push to GitHub does not deploy.

## Things that look odd but are deliberate

- Firebase settings are fetched from `/__/firebase/init.json`, so login does not work under plain `vite dev`. Use `npm run demo`.
- Login uses a popup. A redirect would need extra domain setup on `web.app`.
- Google blocks its login inside Instagram and Facebook's in-app browsers, so the site shows "Open in Chrome" there.
- HTML is served with `no-cache` so a new phone number shows at once; hashed assets are cached for a year.
- Backup cells that start with `=`, `+`, `-` or `@` get a quote in front, so Excel does not run what a customer typed.

## Not verified yet (26 December 2026)

- `npm run test:rules` has never been run. Live checks showed that visitors without a login are refused, one real Google login and booking worked, and the owner panel opened and listed that booking.
- Changing a status, saving a sale, deleting and the backup download were tested with demo data only.
- OTP login and `functions/` have not been tried with real SMS.
