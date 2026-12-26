# Handover Guide

How to run, change and extend the A.K Computer & Enterprises website.

| | |
|---|---|
| Live site | https://ak-computer-maudaha.web.app |
| Firebase project | `ak-computer-maudaha` (free Spark plan, database in Mumbai) |
| Code | https://github.com/VISHWADEEP3561/ak-computer |
| Last updated | 26 December 2026 |

> **This repository is public.** Never commit a personal email address, a User UID, a password or any customer data.

## Contents

1. [Access](#1-access)
2. [The owner panel](#2-the-owner-panel)
3. [Give someone owner access](#3-give-someone-owner-access)
4. [Remove owner access](#4-remove-owner-access)
5. [Change the phone number, WhatsApp number or timings](#5-change-the-phone-number-whatsapp-number-or-timings)
6. [Change photos or text](#6-change-photos-or-text)
7. [Deploy](#7-deploy)
8. [Change the support email on the login screen](#8-change-the-support-email-on-the-login-screen)
9. [Monthly checks](#9-monthly-checks)
10. [Roadmap](#10-roadmap)
11. [Troubleshooting](#11-troubleshooting)

## 1. Access

| Where | Used for | Who has access |
|---|---|---|
| Firebase console | Database, login settings, owner access | The Google account that created the project |
| GitHub repository | Code changes | `VISHWADEEP3561` |
| Owner panel on the site | Bookings and customers | Accounts listed in the `owners` collection |

These three are independent. Disconnecting GitHub does not affect the live site or the owner panel.

## 2. The owner panel

The panel was opened on the live site on 26 December 2026 with a real login, and it listed a real booking. The pictures below use sample data because this repository is public.

![Owner panel on a laptop](docs/owner-panel-laptop.png)

![Owner panel on a phone, showing Requests and Customers](docs/owner-panel-phone.png)

- **Requests** lists bookings with a Call button and a status: New, In progress or Done. Select a status box at the top to filter the list.
- **Customers** shows who bought what, and when. Use **Add a sale** to record a purchase, including past ones.
- **Past customer** and **New customer** labels are set automatically by matching the phone number.
- **To delete a test booking**, open Customers and select **Delete customer** twice under that name. This also deletes all of that person's bookings.

## 3. Give someone owner access

1. Ask the person to log in once on the site with **Login > Continue with Google**.
2. Open [Authentication > Users](https://console.firebase.google.com/project/ak-computer-maudaha/authentication/users), find their email address and copy the **User UID**.
3. Open [Firestore > Data](https://console.firebase.google.com/project/ak-computer-maudaha/firestore), select the `owners` collection and choose **Add document**.
4. Set **Document ID** to the UID. Add a field called `name`, type string, with the person's name. Save.
5. Ask them to refresh the site. An **Owner panel** button appears at the top.

An owner can see every customer's name, phone number and address, and can delete records. Give access only to people you trust.

## 4. Remove owner access

Delete that person's document from the `owners` collection. Customer and booking data is not affected.

When replacing an owner, confirm that the new owner can open the panel before you remove the old one.

## 5. Change the phone number, WhatsApp number or timings

1. Edit the `.env` file:
   - Main phone: `VITE_PHONE` (10 digits only) and `VITE_PHONE_TEXT` (as displayed). Change both.
   - Second phone: `VITE_PHONE2` and `VITE_PHONE2_TEXT`. Change both.
   - WhatsApp: `VITE_WHATSAPP` (10 digits only).
   - Timings: `VITE_HOURS_EN`, `VITE_HOURS_HI` and `VITE_HOURS_CODE` (used by Google Search). Change all three.
2. Deploy the site (section 7).

The address is in `index.html` in two places: the visible address, in English and Hindi, and `streetAddress`, which Google Search reads.

## 6. Change photos or text

- **Photos:** replace the file in `photos/` and keep the same name: `owner.webp`, `shop.webp` or `og.jpg` (the preview shown when the link is shared).
- **Services:** edit the `services` list in `src/main.js`. Each line holds the English and Hindi text.
- **All other text:** edit `index.html`. The Hindi version is in the `data-hi="..."` attribute.

Deploy the site afterwards (section 7).

## 7. Deploy

Pushing to GitHub does **not** update the live site. Deploying is a separate step.

The simplest way needs no installation. Open [Cloud Shell](https://shell.cloud.google.com/?project=ak-computer-maudaha&show=terminal) with the Google account that owns the project, and run:

```
cd ~ && ([ -d ak-computer ] || git clone https://github.com/VISHWADEEP3561/ak-computer)
cd ak-computer && git pull && npm ci && npm run build
firebase deploy --only hosting,firestore --project ak-computer-maudaha
```

To undo a bad release, open Hosting in the Firebase console and choose **Rollback** on an earlier version. This restores the site files only, not the database rules or data.

## 8. Change the support email on the login screen

Google shows a support email on its login screen. It is currently a Google Group address, so that no personal address is visible.

1. In the Firebase console, open Project settings > Users and permissions and add the shop's Gmail account with the **Owner** role.
2. Log in to the console with the shop's account.
3. Open Project settings > General and select the shop's address under **Support email**.

## 9. Monthly checks

- **Back up the data.** In the owner panel, use **Download backup (Excel)** on both the Requests and Customers tabs. The free plan has no automatic backups.
- **Test a booking.** Log in, send a request and confirm that it appears in the panel.
- **Watch for emails from Google about unused OAuth clients.** If nobody logs in for six months, Google may delete the login configuration.

## 10. Roadmap

### Priority

- [ ] **Give Ashish Gupta owner access.** See section 3.
- [ ] **Email alert for new bookings.** At present, the owner learns of a booking only while the panel is open. This can be done at no cost with Google Apps Script. Not built yet. Suggested design:
  - Run the script every 5 to 10 minutes under the Google account that owns the project.
  - Read `requests` from Firestore and email the owner about anything new, with the name, phone number, service and address.
  - Store the time of the last booking processed in the script's properties, so that no alert is sent twice.
  - Keep the owner's email address in the script, not in this repository.
- [ ] **Add the shop's Gmail account to the Firebase project.** Everything currently depends on one Google account. If that account is lost, so is control of the site. Follow section 8, which also changes the support email.
- [ ] **Link the site from Google Maps and Instagram.** Both are free and are where customers already look. Keep the phone number and timings the same everywhere.

### Improvements

- [ ] **Ask for a fuller address.** A test booking contained only "Maudaha", which is not enough to find a home. The form should ask for the mohalla and a nearby landmark.
- [ ] **WhatsApp button in the panel.** Place it beside Call, so the owner can message a customer directly.
- [ ] **Record a sale when a request is marked Done.** At present, **Add a sale** has to be filled in separately.
- [ ] **Real product listings.** Start with 8 to 10 second-hand laptops, each with a photo, model, RAM, storage, price and a "Sold" label. First decide whether the list will be managed from the owner panel or in the code.
- [ ] **Genuine Google reviews.** Publish only real reviews, with the customer's permission.

### Reliability and security

- [ ] **Check the remaining panel actions on the live site.** Change a status and refresh the page, add a sale, then delete the test customer. These have been tested only with sample data.
- [ ] **Run `npm run test:rules` once** (requires Java). The database rules are live and block visitors who are not logged in, but this full test has not been run.
- [ ] **Firebase App Check.** Turn it on if automated or fake bookings start to appear.

### Paid options

- [ ] **Login by mobile OTP.** The code is ready but switched off, and has not been tested with real SMS messages. It needs a billing account. See `README.md`.
- [ ] **Custom domain**, such as a `.in` address. This has a yearly cost.

## 11. Troubleshooting

| Problem | What to check |
|---|---|
| Login does not open | In Authentication > Sign-in method, is Google set to Enabled? |
| "Online booking is not open yet" appears | Google login is switched off. Enable it on the same page. |
| Login does not work inside Instagram | Expected. Google blocks this, and the site offers **Open in Chrome** or asks the visitor to use their browser. |
| The Owner panel button is missing | Does the Document ID in `owners` match the UID exactly? |
| A second booking is refused | Each account can send one request a minute, to limit spam. |
| The site shows old content | Confirm that the change was deployed, then refresh the page. |
