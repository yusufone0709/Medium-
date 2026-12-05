# Server va botni Railway'da ishlatish

Railway — server uchun pullik, lekin arzon joy. Narxlari:
- **Hobby** tarifi oyiga **$5** turadi. Shu $5 ichiga server va baza ishlatilishi kiradi.
- Yangi akkauntga **30 kunlik sinov** va bir martalik **$5 kredit** beriladi.
- Sinovdan keyingi bepul tarif oyiga atigi $1 beradi. Bu server va bazani doimiy ishlatishga yetmaydi.

Server uxlamaydi, bazasi ham shu yerda bo‘lishi mumkin. Do‘kon sahifalari (`medium-shop`) Vercel'da bepul qoladi.

> 🔒 Bot tokeni faqat Railway'dagi `BOT_TOKEN` maydoniga kiritiladi. Chatga yozmang.

---

## A yo‘l. To‘g‘ridan-to‘g‘ri Railway'da boshlash

1. **railway.com** → **Login** → **GitHub** orqali kiring.
2. **New Project** → **Deploy from GitHub repo** → `Medium-`.
3. Paydo bo‘lgan servisni bosing → **Settings**:
   - **Root Directory:** `apps/api`
   - **Branch:** `claude/medium-mens-wear-mini-app-9zes69`
4. Loyiha oynasida: **+ Create** (yoki **New**) → **Database** → **PostgreSQL**.
5. Servis → **Variables** bo‘limiga qo‘shing:

   | Nomi | Qiymati |
   |---|---|
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (yozishni boshlasangiz, Railway o‘zi taklif qiladi) |
   | `BOT_TOKEN` | BotFather bergan token |

6. Servis → **Settings → Networking → Generate Domain**. Manzilni nusxalab oling, masalan `https://medium-api.up.railway.app`.

✅ **Tekshiruv:** `…up.railway.app/health` sahifasi `{"ok":true}` ko‘rsatadi.

Keyin asosiy qo‘llanmaning ([03-ISHGA-TUSHIRISH.md](03-ISHGA-TUSHIRISH.md)) quyidagi qadamlarini bajaring. Hamma joyda `medium-api.vercel.app` o‘rniga Railway manzilini ishlating:
- **5-qadam** — do‘kon sahifalari Vercel'da. `VITE_API_URL` = Railway manzili.
- **6–7-qadamlar** — `WEBAPP_URL`, `CORS_ORIGINS`, `ADMIN_IDS`, `ADMIN_CHAT_ID`. Ularni Railway → **Variables** bo‘limiga qo‘shasiz. Railway saqlagandan keyin serverni o‘zi qayta ishga tushiradi.
- **8-qadam** — mahsulotlarni joylash.

---

## B yo‘l. Vercel'dan Railway'ga ko‘chish (savdo boshlanganda)

Mahsulotlar va rasmlar Vercel'dagi Neon bazasida qoladi, faqat server ko‘chadi:

1. Vercel → **Storage** → `medium-db` → **.env.local** yoki **Quickstart** bo‘limi. `DATABASE_URL_UNPOOLED` qiymatini nusxalab oling. Bu maxfiy, chatga yozmang.
2. Railway'da A yo‘lning 1–3-bandlarini bajaring. PostgreSQL **qo‘shmang**.
3. **Variables** bo‘limiga Vercel'dagi `medium-api` sozlamalarini ko‘chiring:
   - `DATABASE_URL` = 1-bandda nusxalangan qiymat;
   - `BOT_TOKEN`, `WEBAPP_URL`, `CORS_ORIGINS`, `ADMIN_IDS`, `ADMIN_CHAT_ID`.
4. **Generate Domain**, so‘ng `/health` sahifasini tekshiring.
5. Vercel → `medium-shop` → `VITE_API_URL` = Railway manzili → **Redeploy**.
6. Vercel → `medium-api` → **Settings → Environment Variables** → `BOT_TOKEN`ni **o‘chiring**. Aks holda Vercel keyingi yangilanishda botni o‘ziga qaytarib oladi.

✅ **Tekshiruv:** botda `/start` yozing, do‘kon ochiladi, mahsulotlar joyida turadi. Sinov buyurtmasi guruhga keladi.

Kod GitHub'da yangilansa, Railway ham **avtomatik** yangilanadi.
