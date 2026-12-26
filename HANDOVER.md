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

## Owner panel kaisa dikhta hai

26 December 2026 ko live site pe panel khol kar dekha gaya: asli login hua aur asli booking dikhi. Neeche ki photos demo data ki hain, kyunki ye repo public hai.

![Owner panel laptop pe](docs/owner-panel-laptop.png)

![Owner panel phone pe: Requests aur Customers](docs/owner-panel-phone.png)

- **Requests:** nayi booking, Call button, aur status (New, In progress, Done). Upar ke dabbe dabane se list filter hoti hai.
- **Customers:** kisne kya aur kab kharida. **Add a sale** se purane customer bhi daal sakte ho.
- **Past customer / New customer:** number se apne aap pata chalta hai.
- **Test booking hatana:** Customers me us naam ke neeche **Delete customer** do baar dabao. Uski saari bookings bhi hat jaati hain.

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

## Aage kya karna hai

### Pehle ye (zaroori)

- [ ] **Ashish ji ko owner banana.** Section 1.
- [ ] **Nayi booking ka email alert.** Abhi panel band ho to booking ka pata nahi chalta. Free tareeka Google Apps Script hai, abhi bana nahi hai:
  - Script project wale Google account me chalegi, har 5-10 minute me.
  - Wo Firestore me `requests` dekhegi. Pichhli baar ke baad koi nayi aayi to owner ko mail karegi (naam, number, service, address).
  - Aakhri dekhi hui booking ka time script ki Properties me rakhna, taaki ek booking ka mail do baar na jaye.
  - Owner ka email script me rakhna, is public repo me nahi.
- [ ] **Shop ka Gmail Firebase project me jodna.** Abhi sab kuch ek hi Google account pe tika hai. Wo account band hua to site bhi haath se jayegi. Project settings > Users and permissions > Add member, role **Owner**. Fir support email bhi badal do (section 6).
- [ ] **Google Maps listing aur Insta bio me site ka link.** Free hai, customers yahin se aayenge. Listing me number aur timings bhi site jaise hi rakho.

### Fir ye (site behtar banegi)

- [ ] **Asli products.** 8-10 second-hand laptops: photo, model, RAM/SSD, price, aur "bik gaya" ka nishan. Pehle tay karo ki list owner panel se badlegi ya code se.
- [ ] **Address me madad.** Test booking me address sirf "Maudaha" likha gaya tha, itne se ghar nahi milega. Form me "mohalla aur paas ki pehchaan" likhne ko bolna chahiye.
- [ ] **Panel me WhatsApp button.** Call ke saath, taaki owner seedha message kar sake.
- [ ] **"Done" karte hi bikri jodna.** Abhi "Add a sale" alag se bharna padta hai.
- [ ] **Customer ke asli Google reviews.** Sirf asli, unki ijazat se. Apne mann se kabhi nahi.

### Bharosa aur suraksha

- [ ] Live panel me ek baar ye dekhna: status badal kar page refresh karna, "Add a sale" se entry daalna, fir "Delete customer" se test entry hatana. Ye abhi sirf demo data pe test hua hai.
- [ ] `npm run test:rules` ek baar chalana (Java chahiye). Rules live hain aur bina login wale ko rokte hain, par ye poora test abhi tak nahi chala.
- [ ] Firebase App Check, taaki bots nakli booking na bhejein. Tab lagao jab spam aane lage.

### Paisa lagega, jaldi nahi hai

- [ ] Mobile OTP. Code ready hai par band hai, aur asli SMS ke saath test nahi hua. Steps `README.md` me.
- [ ] Apna domain (jaise shop ke naam ka `.in`). Har saal ka kharcha hai.

## Kuch kharab ho to

| Dikkat | Pehle ye dekho |
|---|---|
| Login nahi khulta | Authentication > Sign-in method me Google "Enabled" hai? |
| "Online booking is not open yet" | Google login band hai, wahi se on karo |
| Instagram ke andar login nahi | Normal hai, site khud "Open in Chrome" dikhati hai |
| Owner panel button nahi | `owners` me Document ID bilkul UID jaisa hai? |
| Doosri booking turant nahi jaati | Spam rokne ke liye 1 minute ka gap hai |
| Purani site dikh rahi | Deploy kiya? Fir page refresh karo |
