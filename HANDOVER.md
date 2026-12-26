# Handover: aage kaam kaise karna hai

Site: https://ak-computer-maudaha.web.app
Firebase project: `ak-computer-maudaha` (free Spark plan, database Mumbai me)
Aakhri update: 26 December 2026

Ye repo public hai. Isme kisi ka Gmail, User UID, password ya customer ka data kabhi mat daalna.

## Kaun kya kar sakta hai

| Jagah | Kisliye | Kaun |
|---|---|---|
| Firebase console | database, login, owner access | jis Google account se project bana |
| GitHub repo | code badalna | `VISHWADEEP3561` |
| Site ka Owner panel | bookings aur customers | `owners` list wale log |

Teeno alag hain. GitHub disconnect karne se site ya panel band nahi hota.

## 1. Kisi Gmail ko owner banana

1. Wo insaan site pe **Login > Continue with Google** se ek baar login kare.
2. [Authentication > Users](https://console.firebase.google.com/project/ak-computer-maudaha/authentication/users) kholo. Uske email ki line me **User UID** copy karo.
3. [Firestore > Data](https://console.firebase.google.com/project/ak-computer-maudaha/firestore) me collection `owners` kholo, **Add document** dabao.
4. **Document ID** = wahi UID. Field `name`, type string, value uska naam. Save.
5. Wo page refresh kare. Upar **Owner panel** button aa jayega.

Owner saare customers ka naam, number, address dekh sakta hai aur delete bhi kar sakta hai. Sirf bharose wale ko do.

## 2. Owner access hatana

`owners` me uska document delete karo. Customers aur bookings ka data waise hi rahega.
Pehle naye owner ka panel khol kar dekh lo, tab purane ko hatao.

## 3. Phone, WhatsApp, timings badalna

1. `.env` file me badlo. `VITE_PHONE` (sirf 10 digit) aur `VITE_PHONE_TEXT` (dikhne wala) dono badalne hain.
2. Timings me teen line hain: `VITE_HOURS_EN`, `VITE_HOURS_HI`, `VITE_HOURS_CODE`.
3. Deploy karo (section 5).

Address `index.html` me hai: ek jagah page pe (English aur Hindi), ek jagah Google search ke liye (`streetAddress`).

## 4. Photo ya likha hua badalna

- Photo: `photos/` me `owner.webp`, `shop.webp`, `og.jpg` (WhatsApp preview) isi naam se badlo.
- Services ke naam aur details: `src/main.js` me `services` list. Har line me English aur Hindi dono hain.
- Baaki page: `index.html`. Hindi `data-hi="..."` me hoti hai.

## 5. Live karna (deploy)

GitHub pe push karne se site apne aap update **nahi** hoti. Deploy alag se karna hai.

Sabse aasan, bina kuch install kiye: [Cloud Shell](https://shell.cloud.google.com/?project=ak-computer-maudaha&show=terminal) kholo (project wale Google account se) aur ye chalao:

```
cd ~ && ([ -d ak-computer ] || git clone https://github.com/VISHWADEEP3561/ak-computer)
cd ak-computer && git pull && npm ci && npm run build
firebase deploy --only hosting,firestore --project ak-computer-maudaha
```

Galti ho jaye to Firebase console > Hosting me purane version pe **Rollback** kar sakte ho.

## 6. Login screen ka support email badalna

Abhi ek Google Group ka address laga hai, taaki kisi ka personal Gmail na dikhe.

1. Firebase console > Project settings > Users and permissions me shop ka Gmail jodo (Owner role).
2. Shop ke Gmail se console me login karo.
3. Project settings > General > **Support email** me shop ka Gmail chuno.

## 7. Mahine me ek baar

- Owner panel > **Download backup (Excel)**, Requests aur Customers dono. Free plan me automatic backup nahi hota.
- Site pe ek baar login karke dekho ki booking ja rahi hai.
- Google ka koi "unused OAuth client" mail aaye to ignore mat karo. 6 mahine tak kisi ne login nahi kiya to Google login ki setting delete kar sakta hai.

## Kya baaki hai

- [ ] Ashish ji ko owner banana (section 1)
- [ ] Nayi booking ka alert. Abhi sirf tab awaaz aati hai jab Owner panel khula ho.
- [ ] `npm run test:rules` ek baar chalana (Java chahiye). Database ke rules live hain aur bina login wale ko rokte hain, par ye poora test abhi tak nahi chala.
- [ ] Mobile OTP. Code ready hai par band hai aur asli SMS ke saath test nahi hua. Card/billing chahiye. Steps `README.md` me.
- [ ] Shop ka email support email banana (section 6)

## Kuch kharab ho to

| Dikkat | Pehle ye dekho |
|---|---|
| Login nahi khulta | Authentication > Sign-in method me Google "Enabled" hai? |
| "Online booking is not open yet" | Google login band hai, wahi se on karo |
| Instagram ke andar login nahi | Normal hai, site khud "Open in Chrome" dikhati hai |
| Owner panel button nahi | `owners` me Document ID bilkul UID jaisa hai? |
| Doosri booking turant nahi jaati | Spam rokne ke liye 1 minute ka gap hai |
| Purani site dikh rahi | Deploy kiya? Fir page refresh karo |
