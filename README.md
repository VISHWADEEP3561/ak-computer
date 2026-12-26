# A.K Computer & Enterprises, Maudaha

Website for a CCTV, laptop and computer shop in Maudaha, Uttar Pradesh.

**Live site:** https://ak-computer-maudaha.web.app

![Owner panel on a phone, with sample data](docs/owner-panel-phone.png)

## Features

- Shop services, contact details, timings and location, in English and Hindi
- Service booking with Google login
- Private owner panel for requests, customers and past purchases
- One-click data backup that opens in Excel
- Designed for phones first, and works on laptops

## Documentation

| Guide | Read it to |
|---|---|
| [HANDOVER.md](HANDOVER.md) | Manage owners, change the phone number or timings, deploy, and see the roadmap |
| [CLAUDE.md](CLAUDE.md) | Understand the code, the data and the project rules |

## Built with

Vite and Firebase (Hosting, Authentication and Firestore), on Firebase's free plan. Requires Node.js 22 or later.

## Run it locally

No Firebase account is needed. The demo uses sample data and saves nothing.

```
npm install
npm run demo
```

- Customer view: `http://localhost:5173`
- Owner view: `http://localhost:5173/?owner`

If mobile OTP is switched on in `.env`, the demo code is `123456`.

## Deploy

See [HANDOVER.md, section 7](HANDOVER.md#7-deploy). Pushing to GitHub does not update the live site.

## Set up a new Firebase project

This is already done for the live site. Follow these steps only if the project has to be created again. No payment card is needed.

1. Create a project in the [Firebase console](https://console.firebase.google.com). The site address will be `https://PROJECT-ID.web.app`. If the project ID is not `ak-computer-maudaha`, update it in `.firebaserc` and in `VITE_SITE` in `.env`.
2. In **Authentication > Sign-in method**, enable Google.
3. In **Firestore Database**, create a database in `asia-south1 (Mumbai)` in production mode.
4. In **Project settings > Your apps**, add a web app and tick **Firebase Hosting**. There are no keys to copy.
5. Deploy from a terminal:

```
npx firebase-tools@16 login
npm run deploy
```

6. Create the first owner. The `owners` collection does not exist in a new project, so choose **Start collection** in Firestore and name it `owners`. Then follow [HANDOVER.md, section 3](HANDOVER.md#3-give-someone-owner-access).

## Turn on mobile OTP login

OTP login is built but switched off, and has not been tested with real SMS messages. It needs Firebase's Blaze plan and a billing account. Google does not bill the first 10 SMS messages each day, and the code in `functions/` stops sending after 10 in any 24 hours.

1. Upgrade the project to **Blaze** and set a budget alert.
2. In **Authentication > Settings**, upgrade to Identity Platform. Under **SMS region policy**, allow India only.
3. In **Authentication > Sign-in method**, enable Phone.
4. Run `npm run deploy:otp`. Confirm that `smsLimit` appears under **Authentication > Settings > Blocking functions**. If it does not, stop here, because the daily limit is not active.
5. Set `VITE_OTP=true` in `.env` and run `npm run deploy`.
6. An owner who logs in by OTP gets a new User UID. Add that UID to `owners` as well.

## Tests

| Command | What it checks |
|---|---|
| `npm test` | The daily OTP limit |
| `npm run test:rules` | The database security rules, on Google's emulator (requires Java) |
