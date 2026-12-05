# Muqobil yo‘l: server Render'da (asosiy yo‘l — [03-ISHGA-TUSHIRISH.md](03-ISHGA-TUSHIRISH.md), hammasi Vercel'da)

Maqsad: hech qanday to‘lovsiz do‘konni Telegram'da to‘liq ishlatib ko‘rish, admin panelga mahsulotlarni joylash. Keyinroq pullik tarifga o‘tilganda **kiritilgan ma’lumotlar saqlanib qoladi**.

| Xizmat | Vazifasi | Narxi |
|---|---|---|
| **Neon** (neon.com) | Ma’lumotlar bazasi: mahsulotlar, rasmlar, buyurtmalar | Bepul (1 GB gacha) |
| **Render** (render.com) | Server va Telegram bot | Bepul |
| **Vercel** (vercel.com) | Mini App sahifalari | Bepul |

Rasmiy sahifalariga ko‘ra uchalasining bepul tarifi bank kartasini talab qilmaydi (shartlar o‘zgarishi mumkin — ro‘yxatdan o‘tishda o‘zingiz ko‘rasiz).

**Bepul tarifning yagona noqulayligi:** server 15 daqiqa ishlatilmasa “uxlaydi”. Shundan keyin do‘konni birinchi ochganda yoki botga birinchi yozganda **~1 daqiqa kutiladi**, keyin odatdagidek tez ishlaydi. Sinash va mahsulot joylash uchun bu muammo emas. Haqiqiy mijozlarga ochishdan oldin pullik tarifga o‘tiladi (oxirida).

> ⚠️ **Bot tokeni** — botning paroli. Uni faqat Render'dagi `BOT_TOKEN` maydoniga kiriting. Chatga, menga yoki boshqa joyga yozmang.
>
> Har bir qadam oxirida ✅ tekshiruv bor. O‘tmasa — keyingisiga o‘tmang, menga skrinshot yuboring (tokenni ko‘rsatmasdan).
> Tugma nomlari vaqt o‘tishi bilan biroz o‘zgarishi mumkin.

---

## 1-qadam. Telegram bot yaratish

1. Telegram'da **@BotFather** → `/newbot`
2. Nomi: `MEDIUM Mens Wear`
3. Manzili: masalan `mediummenswear_bot` (oxiri `bot` bilan tugashi shart)
4. BotFather token beradi (`7123456789:AAH...`) — 3-qadamda kerak bo‘ladi.
5. Ixtiyoriy: `/setuserpic` → MEDIUM logotipi.

---

## 2-qadam. Neon — ma’lumotlar bazasi

1. **neon.com** → **Sign up** → GitHub yoki Google orqali.
2. Yangi loyiha: nomi `medium`, **Region:** *Europe (Frankfurt)* — O‘zbekistonga eng yaqini, Postgres versiyasi — taklif qilingani.
3. Loyiha ochilgach **Connect** tugmasi → ulanish satrini ko‘rsatadi.
   - **Connection pooling** tugmasini **o‘chiring** (oddiy, to‘g‘ridan-to‘g‘ri ulanish kerak).
   - `postgresql://...neon.tech/neondb?sslmode=require` ko‘rinishidagi satrni **nusxalab oling**. (Bu ham maxfiy — chatga yozmang.)

---

## 3-qadam. Render — server va bot

1. **render.com** → **Get Started** → **GitHub** orqali kiring.
2. **New +** → **Web Service** → GitHub'dan `Medium-` repozitoriyasini tanlang (ko‘rinmasa: **Configure account** → ruxsat bering).
3. Sozlamalar:
   - **Name:** `medium-api`
   - **Branch:** `claude/medium-mens-wear-mini-app-9zes69`
   - **Root Directory:** `apps/api`
   - **Language / Runtime:** `Docker`
   - **Region:** *Frankfurt (EU Central)*
   - **Instance Type:** **Free**
4. **Environment Variables** (Add Environment Variable):

   | Nomi | Qiymati |
   |---|---|
   | `DATABASE_URL` | Neon'dan nusxalangan satr |
   | `BOT_TOKEN` | BotFather bergan token |

5. **Advanced → Health Check Path:** `/health`
6. **Deploy Web Service**. Birinchi yig‘ish 5–10 daqiqa davom etadi. Yuqorida manzil ko‘rinadi, masalan `https://medium-api.onrender.com` — **nusxalab oling**.

✅ **Tekshiruv:** `https://medium-api.onrender.com/health` → `{"ok":true}`.
✅ Botga `/start` yozing → salomlashish keladi (tugma hali bo‘lmasligi normal).

---

## 4-qadam. Vercel — Mini App sahifalari

1. **vercel.com** → **Sign Up** → **Continue with GitHub** (Hobby — bepul).
2. **Add New… → Project** → `Medium-` → **Import**.
3. **Root Directory:** **Edit** → `apps/webapp`. Framework: **Vite** (o‘zi aniqlaydi).
4. **Environment Variables:** `VITE_API_URL` = `https://medium-api.onrender.com` (sizning Render manzilingiz, oxirida `/` siz).
5. **Deploy** → manzil beriladi, masalan `https://medium-mens-wear.vercel.app` — **nusxalab oling**.

✅ **Tekshiruv:** Vercel manzilini brauzerda oching → MEDIUM logotipi va bannerlar.

---

## 5-qadam. Render'ga Mini App manzilini qo‘shish

Render → `medium-api` → **Environment** → qo‘shing va **Save, rebuild and deploy**:

| Nomi | Qiymati |
|---|---|
| `WEBAPP_URL` | `https://medium-mens-wear.vercel.app` (sizning Vercel manzilingiz) |
| `CORS_ORIGINS` | xuddi shu manzil |

✅ **Tekshiruv:** botda `/start` → **“🛍 Do‘konni ochish”** tugmasi; chat pastida **“Do‘kon”** tugmasi. Bosing — do‘kon Telegram ichida ochiladi.

---

## 6-qadam. Adminlar va buyurtmalar guruhi

1. Botga shaxsiy chatda `/chatid` → **sizning ID** keladi (masalan `123456789`).
2. Telegram'da guruh oching (“MEDIUM — Buyurtmalar”), xodimlarni va **botni** qo‘shing, guruhda `/chatid` → guruh raqami (`-100...`).
3. Render → **Environment** → qo‘shing va saqlang:

   | Nomi | Qiymati |
   |---|---|
   | `ADMIN_IDS` | `123456789` (bir nechta bo‘lsa vergul bilan) |
   | `ADMIN_CHAT_ID` | `-100...` |

✅ **Tekshiruv:** Mini App'ni yopib qayta oching → **Profil** → **“Admin panel”**.

---

## 7-qadam. Do‘konni to‘ldirish va sinash

Admin panelda:
1. **Sozlamalar** — manzil, mo‘ljal, ish vaqti, telefon.
2. **Kategoriyalar** — tekshiring, keraksizini yashiring.
3. **Mahsulotlar** — haqiqiy mahsulotlar: suratlar (telefondan), narx, ranglar, o‘lchamlar, ombor.
4. **Bannerlar** — bosh sahifa bannerlarini o‘z suratlaringizga almashtiring.

Sinov:
- [ ] O‘zingiz buyurtma bering → guruhga kartochka keldi, sizga “qabul qilindi” xabari keldi.
- [ ] Guruhda **Tasdiqlash → Tayyorlanmoqda → BTS’ga topshirildi** (trekni reply qilib yuboring) — har safar xabar keladi.
- [ ] Profil → buyurtma holati to‘g‘ri.
- [ ] Sinov buyurtmasini **bekor qiling** → ombor soni qaytdi.
- [ ] O‘zbekcha / Русский almashadi.

---

## Keyin: haqiqiy mijozlarga ochishdan oldin

Server “uxlamasligi” uchun pullik tarifga o‘tasiz — **ma’lumotlar (mahsulotlar, rasmlar, buyurtmalar) Neon bazasida qoladi, qayta kiritish shart emas**:
- **Eng oddiy yo‘l:** Render → `medium-api` → **Instance Type** → *Starter* (~$7/oy). Boshqa hech narsa o‘zgarmaydi.
- Neon bepul 1 GB bir necha ming mahsulot rasmi uchun yetadi; to‘lsa — Neon'ning pullik tarifiga o‘tiladi.

Kod GitHub'da yangilansa, Render va Vercel **avtomatik** yangilanadi.
