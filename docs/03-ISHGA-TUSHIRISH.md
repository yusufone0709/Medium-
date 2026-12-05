# MEDIUM Mini App'ni ishga tushirish (qadam-baqadam)

Natijada:
- **Railway** — server, ma’lumotlar bazasi, Telegram bot va yuklangan rasmlar (~$5–10/oy)
- **Vercel** — Mini App sahifalari (bepul)

Ishni shu tartibda bajaring. Har bir bosqich oxirida ✅ tekshiruv bor — u o‘tmasa, keyingisiga o‘tmang va menga yozing (xato matni yoki skrinshot bilan).

> ⚠️ **Bot tokeni** — botning paroli. Uni faqat Railway'dagi `BOT_TOKEN` maydoniga kiriting. Chatga, menga yoki boshqa joyga yozmang.
>
> Xizmatlarning tugma nomlari vaqt o‘tishi bilan biroz o‘zgarishi mumkin. Topa olmasangiz, skrinshot yuboring.

---

## 1-qadam. Telegram bot yaratish

1. Telegram'da **@BotFather** ni oching → `/newbot`
2. Nomi: `MEDIUM Mens Wear`
3. Manzili: masalan `mediummenswear_bot` (oxiri `bot` bilan tugashi shart; band bo‘lsa boshqasini tanlang)
4. BotFather token beradi (`7123456789:AAH...`). **Hozircha shu chatda qoldiring** — 2-qadamda kerak bo‘ladi.
5. Ixtiyoriy: `/setuserpic` → botga MEDIUM logotipini qo‘ying.

---

## 2-qadam. Railway — server va baza

1. **railway.com** → **Login** → **GitHub** orqali kiring. Hobby tarifini tanlang va karta qo‘shing.
2. **New Project** → **Deploy from GitHub repo** → `Medium-` repozitoriyasini tanlang.
   Agar ro‘yxatda bo‘lmasa: **Configure GitHub App** → shu repozitoriyaga ruxsat bering.
3. Paydo bo‘lgan servisni bosing → **Settings**:
   - **Source → Root Directory:** `apps/api`
   - **Source → Branch:** `claude/medium-mens-wear-mini-app-9zes69`
   - **Config-as-code → Railway Config File:** `apps/api/railway.json`
4. Ma’lumotlar bazasi: loyiha oynasida **+ Create** (yoki **New**) → **Database** → **PostgreSQL**.
5. Rasmlar uchun doimiy disk: server servisini o‘ng tugma bilan bosing (yoki **Settings**) → **Volume / Attach Volume** → **Mount path:** `/data`
6. Server servisi → **Variables** → quyidagilarni qo‘shing:

   | Nomi | Qiymati |
   |---|---|
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (aynan shunday yozing) |
   | `UPLOAD_DIR` | `/data/uploads` |
   | `BOT_TOKEN` | BotFather bergan token |

7. **Settings → Networking → Generate Domain** (port so‘ralsa: `3000`). Manzil chiqadi, masalan `medium-api-production.up.railway.app` — **uni nusxalab oling**.
8. **Deployments** bo‘limida yashil **Active / Success** chiqishini kuting (3–5 daqiqa).

✅ **Tekshiruv:** brauzerda `https://<railway-manzil>/health` ni oching → `{"ok":true}` chiqishi kerak.
✅ Telegram'da botingizni oching → `/start` → salomlashish xabari kelishi kerak (tugma hali bo‘lmasligi normal).

---

## 3-qadam. Vercel — Mini App sahifalari

1. **vercel.com** → **Sign Up** → **Continue with GitHub** (Hobby — bepul).
2. **Add New… → Project** → `Medium-` → **Import**.
3. **Root Directory:** **Edit** → `apps/webapp` ni tanlang. Framework: **Vite** (o‘zi aniqlaydi).
4. **Environment Variables:**

   | Nomi | Qiymati |
   |---|---|
   | `VITE_API_URL` | `https://<railway-manzil>` (oxirida `/` bo‘lmasin) |

5. **Deploy**. Tugagach manzil beriladi, masalan `medium-mens-wear.vercel.app` — **nusxalab oling**.

✅ **Tekshiruv:** Vercel manzilini brauzerda oching → MEDIUM logotipi va bannerlar ko‘rinishi kerak.

---

## 4-qadam. Railway'ga Mini App manzilini qo‘shish

Railway → server servisi → **Variables** → qo‘shing:

| Nomi | Qiymati |
|---|---|
| `WEBAPP_URL` | `https://<vercel-manzil>` |
| `CORS_ORIGINS` | `https://<vercel-manzil>` |

Railway o‘zi qayta ishga tushiradi (1–3 daqiqa).

✅ **Tekshiruv:** botda `/start` → endi **“🛍 Do‘konni ochish”** tugmasi bor; chat pastida **“Do‘kon”** tugmasi paydo bo‘ladi. Bosing — do‘kon Telegram ichida ochiladi.

---

## 5-qadam. Adminlar va buyurtmalar guruhi

1. **Sizning ID'ingiz:** botga shaxsiy chatda `/chatid` yozing → raqam keladi (masalan `123456789`).
   Boshqa adminlar ham shunday qiladi.
2. **Guruh:** Telegram'da yangi guruh oching (masalan “MEDIUM — Buyurtmalar”), xodimlarni va **botni** qo‘shing. Guruhda `/chatid` yozing → minus bilan boshlanadigan raqam keladi (masalan `-1001234567890`).
3. Railway → **Variables** → qo‘shing:

   | Nomi | Qiymati |
   |---|---|
   | `ADMIN_IDS` | adminlar ID'lari, vergul bilan: `123456789,987654321` |
   | `ADMIN_CHAT_ID` | guruh raqami: `-1001234567890` |

✅ **Tekshiruv:** Mini App'ni yopib qayta oching → **Profil** → **“Admin panel”** tugmasi ko‘rinadi.

---

## 6-qadam. Do‘konni to‘ldirish

Admin panelda:
1. **Sozlamalar** — Yunusobod do‘koni manzili, mo‘ljal, ish vaqti, telefon.
2. **Kategoriyalar** — keraksizini yashiring yoki o‘chiring, nomlarini tekshiring.
3. **Mahsulotlar** — haqiqiy mahsulotlar: suratlar, narx, ranglar, o‘lchamlar, ombor soni.
4. **Bannerlar** — bosh sahifa bannerlarini o‘z suratlaringizga almashtiring.

---

## 7-qadam. Yakuniy sinov (mijozlarga e’lon qilishdan oldin)

- [ ] Boshqa telefondan (yoki o‘zingizdan) mahsulot tanlab, **buyurtma bering** (BTS).
- [ ] Guruhga buyurtma kartochkasi keldi.
- [ ] Mijozga “Buyurtmangiz qabul qilindi” xabari keldi.
- [ ] Guruhda **Tasdiqlash** → **Tayyorlanmoqda** → **BTS’ga topshirildi** (trek raqamini reply qilib yuboring) — har qadamda mijozga xabar keladi, kartochka yangilanadi.
- [ ] Mini App → Profil → buyurtma holati to‘g‘ri ko‘rinadi.
- [ ] Ikkinchi sinov buyurtmasini **bekor qiling** → ombordagi soni qaytganini tekshiring.
- [ ] Til almashtirish (O‘zbekcha / Русский) ishlaydi.

Hammasi ✅ bo‘lsa — do‘kon tayyor! Bot manzilini (`t.me/<bot-manzili>`) Instagram, do‘kon vitrinasi va mijozlarga yuborishingiz mumkin.

---

## Keyin: yangilanishlar

Kod GitHub'da yangilansa, Railway va Vercel **avtomatik** qayta ishga tushadi — siz hech narsa qilishingiz shart emas.
