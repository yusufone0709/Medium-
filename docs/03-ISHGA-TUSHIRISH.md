# MEDIUM Mini App'ni Vercel'da BEPUL ishga tushirish

Hammasi bitta joyda — **Vercel**'da. Ro‘yxatdan bir marta o‘tasiz:

| Vercel'dagi qism | Vazifasi |
|---|---|
| `medium-api` loyihasi | Server va Telegram bot |
| **Storage → Neon** | Ma’lumotlar bazasi: mahsulotlar, rasmlar, buyurtmalar |
| `medium-shop` loyihasi | Mini App sahifalari, ya’ni mijoz ko‘radigan do‘kon |

- **Narxi:** Vercel *Hobby* tarifi va Neon *Free* — bepul, karta so‘ralmaydi.
- **Server uxlamaydi:** do‘kon va bot doim tez javob beradi.

> ⚠️ **Muhim shart:** Vercel'ning bepul *Hobby* tarifi rasman **faqat shaxsiy, notijorat** foydalanish uchun. Sinash va mahsulot joylash uchun foydalanasiz. Haqiqiy mijozlarga sotishni boshlashdan oldin pullik tarifga o‘tiladi (oxirgi bo‘limga qarang). Ma’lumotlar saqlanib qoladi.

> 🔒 **Bot tokeni** — botning paroli. Uni **faqat** Vercel'dagi `BOT_TOKEN` maydoniga kiriting. Chatga, menga yoki boshqa joyga yozmang.
>
> Har qadam oxirida ✅ tekshiruv bor. O‘tmasa, keyingi qadamga o‘tmang: menga skrinshot yuboring (tokenni ko‘rsatmasdan). Tugma nomlari biroz farq qilishi mumkin.

---

## 1-qadam. Telegram bot yaratish

1. Telegram'da **@BotFather** → `/newbot`.
2. Nom bering: `MEDIUM Mens Wear`.
3. Manzil bering, masalan `mediummenswear_bot`. Oxiri `bot` bilan tugashi shart.
4. BotFather token beradi (`7123456789:AAH...`). U 3-qadamda kerak bo‘ladi.
5. Ixtiyoriy: `/setuserpic` buyrug‘i bilan MEDIUM logotipini qo‘ying.

---

## 2-qadam. Vercel'da ro‘yxatdan o‘tish

**vercel.com** → **Sign Up** → **Hobby** → **Continue with GitHub**. GitHub so‘rasa, `Medium-` repozitoriyasiga ruxsat bering.

---

## 3-qadam. Server: `medium-api`

1. **Add New… → Project** → `Medium-` → **Import**.
2. **Project Name:** `medium-api`.
3. **Root Directory:** **Edit** → `apps/api` → **Continue**.
4. **Framework Preset:** `Other`. Build sozlamalariga tegmang, ular kodda tayyor.
5. **Environment Variables** bo‘limiga qo‘shing:

   | Key | Value |
   |---|---|
   | `BOT_TOKEN` | BotFather bergan token |

6. **Deploy** tugmasini bosing. Tayyor bo‘lgach, loyiha manzilini nusxalab oling, masalan `https://medium-api.vercel.app`.
   - Bu safar logda "DATABASE_URL hali yo‘q" ogohlantirishi chiqadi. Bu normal: baza keyingi qadamda ulanadi.

---

## 4-qadam. Ma’lumotlar bazasi (Neon) — Vercel ichida

1. `medium-api` loyihasi → yuqoridagi **Storage** bo‘limi → **Create Database** → **Neon** → **Continue**.
2. **Region:** *Frankfurt* (yoki Yevropadagi eng yaqini). **Plan:** **Free**. Nomi: `medium-db` → **Create**.
3. "Connect to project" oynasida `medium-api` tanlangan bo‘lsin, **Production** belgilangan bo‘lsin → **Connect**.
   - Vercel bazaga ulanish uchun `DATABASE_URL` va `DATABASE_URL_UNPOOLED` sozlamalarini o‘zi qo‘shadi. Ularni nusxalash shart emas.
4. **Deployments** → oxirgi deploy yonidagi **⋯** → **Redeploy**.

✅ **Tekshiruv:**
- `https://medium-api.vercel.app/health` sahifasi `{"ok":true}` ko‘rsatadi.
- `https://medium-api.vercel.app/api/categories` sahifasida kategoriyalar ro‘yxati chiqadi.
- Botga `/start` yozsangiz, salomlashish keladi. "Do‘konni ochish" tugmasi hali yo‘q, bu normal.

---

## 5-qadam. Do‘kon sahifalari: `medium-shop`

1. Vercel bosh sahifasi → **Add New… → Project** → yana `Medium-` → **Import**.
2. **Project Name:** `medium-shop`.
3. **Root Directory:** `apps/webapp`. **Framework:** `Vite`, odatda o‘zi aniqlaydi.
4. **Environment Variables** bo‘limiga qo‘shing:

   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://medium-api.vercel.app` (3-qadamdagi manzil, oxirida `/` belgisisiz) |

5. **Deploy**. Tayyor bo‘lgach, manzilni nusxalab oling, masalan `https://medium-shop.vercel.app`.

✅ **Tekshiruv:** bu manzil brauzerda ochiladi, MEDIUM logotipi va kategoriyalar ko‘rinadi.

---

## 6-qadam. Bot va do‘konni bog‘lash

`medium-api` → **Settings → Environment Variables** bo‘limiga qo‘shing:

| Key | Value |
|---|---|
| `WEBAPP_URL` | `https://medium-shop.vercel.app` (5-qadamdagi manzil) |
| `CORS_ORIGINS` | xuddi shu manzil |

Keyin **Deployments → ⋯ → Redeploy**. Vercel'da sozlama o‘zgarsa, kuchga kirishi uchun har safar Redeploy qilinadi.

✅ **Tekshiruv:** botda `/start` yozing → **"🛍 Do‘konni ochish"** tugmasi chiqadi, chat pastida **"Do‘kon"** tugmasi paydo bo‘ladi. Bossangiz, do‘kon Telegram ichida ochiladi.

---

## 7-qadam. Adminlar va buyurtmalar guruhi

1. Botga shaxsiy chatda `/chatid` yozing → bot **sizning ID raqamingizni** yuboradi, masalan `123456789`.
2. Telegram'da guruh oching, masalan "MEDIUM — Buyurtmalar". Xodimlarni va **botni** qo‘shing. Guruhda `/chatid` yozing → bot guruh raqamini yuboradi (`-100...`).
3. `medium-api` → **Settings → Environment Variables** bo‘limiga qo‘shing:

   | Key | Value |
   |---|---|
   | `ADMIN_IDS` | `123456789` (bir nechta admin bo‘lsa, vergul bilan ajrating) |
   | `ADMIN_CHAT_ID` | `-100...` |

4. **Redeploy**.

✅ **Tekshiruv:** Mini App'ni yopib, qayta oching → **Profil** → **"Admin panel"** tugmasi ko‘rinadi.

---

## 8-qadam. Do‘konni to‘ldirish va sinash

Admin panelda:
1. **Sozlamalar** — manzil, mo‘ljal, ish vaqti, telefon.
2. **Kategoriyalar** — ro‘yxatni tekshiring, keraksizlarini yashiring.
3. **Mahsulotlar** — suratlar (telefondan yuklash mumkin, ular avtomatik kichraytiriladi), narx, ranglar, o‘lchamlar, ombordagi soni.
4. **Bannerlar** — bosh sahifa bannerlarini o‘z suratlaringizga almashtiring.

Sinov ro‘yxati:
- [ ] O‘zingiz buyurtma bering → guruhga buyurtma kartochkasi, sizga esa "qabul qilindi" xabari keladi.
- [ ] Guruhda **Tasdiqlash → Tayyorlanmoqda → BTS’ga topshirildi** tugmalarini ketma-ket bosing. Trek raqamini reply qilib yuboring. Har bosqichda sizga xabar keladi.
- [ ] Profil → buyurtma holati to‘g‘ri ko‘rinadi.
- [ ] Sinov buyurtmasini **bekor qiling** → ombordagi son qaytadi.
- [ ] O‘zbekcha / Русский tillari almashadi.

---

## Haqiqiy mijozlarga ochishdan oldin

Vercel qoidasiga ko‘ra, savdo boshlanganda bepul tarifdan chiqish kerak. Mahsulotlar, rasmlar va buyurtmalar **Neon bazasida qoladi**, ularni qayta kiritish shart emas. Ikki yo‘l bor:
- **Vercel Pro** — oyiga taxminan $20. Hech narsa ko‘chirilmaydi, faqat tarif almashtiriladi.
- **Arzonroq yo‘l:** serverni **Railway**'ga ko‘chirish (*Hobby*, oyiga taxminan $5). Do‘kon sahifalari Vercel'da qoladi. Qo‘llanma: [05-RAILWAY.md](05-RAILWAY.md). Yana bir variant — Render, oyiga taxminan $7: [04-RENDER-VARIANTI.md](04-RENDER-VARIANTI.md).

Kod GitHub'da yangilansa, Vercel saytni **avtomatik** yangilaydi.
