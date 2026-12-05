# MEDIUM MENS WEAR — Telegram Mini App

Erkaklar kiyimlari do‘koni MEDIUM uchun Telegram Mini App internet-do‘kon.

- Loyiha rejasi: [docs/01-REJA.md](docs/01-REJA.md)
- Logotip: [assets/](assets/)
- Brend ranglari: shokolad `#3F2320`, oq `#FFFFFF`

## Tuzilma

```
apps/webapp/   ← Telegram Mini App (React + TypeScript + Vite + Tailwind)
apps/api/      ← Server (Node.js + Fastify + Prisma + PostgreSQL) va Telegram bot (grammY)
assets/        ← logotip fayllari
docs/          ← reja va hujjatlar
```

## Kompyuterda ishga tushirish

Node.js 22+ va PostgreSQL 16 kerak.

**1. Server (API)**

```bash
cd apps/api
cp .env.example .env        # DATABASE_URL va boshqa sozlamalarni to‘ldiring
npm install
npx prisma migrate deploy   # jadvallarni yaratish
npm run db:seed             # boshlang‘ich kategoriyalar + namuna mahsulotlar (faqat kompyuterda sinash uchun)
npm run dev                 # http://localhost:3000 (BOT_TOKEN berilsa, bot ham shu yerda ishga tushadi)
npm test                    # testlar (ular bazaga sinov buyurtmalari yozadi — faqat sinov bazasida ishlating)
```

**2. Mini App (frontend)**

```bash
cd apps/webapp
npm install
VITE_API_URL=http://localhost:3000 npm run dev   # serverga ulangan holda
npm run dev                                      # serversiz, sinov ma’lumotlari bilan
```

## Holat

- ✅ Mijoz sahifalari: bosh sahifa, katalog, qidiruv, mahsulot, savatcha, buyurtma berish, buyurtma holati, sevimlilar, profil
- ✅ O‘zbek / rus tillari, Telegram tugmalari (MainButton, BackButton), tebranish (haptic)
- ✅ Server va PostgreSQL baza: katalog, buyurtmalar, ombor hisobi (rang × o‘lcham)
- ✅ Xavfsizlik: Telegram initData imzosi tekshiriladi, narx faqat bazadan olinadi, oxirgi donani ikki kishi ololmaydi
- ✅ Telegram bot: yangi buyurtma adminlar guruhiga tugmalar bilan keladi, holat o‘zgarsa mijozga xabar boradi, BTS trek raqami, bekor qilinganda ombor tiklanadi — sozlash: [docs/02-BOT-SOZLASH.md](docs/02-BOT-SOZLASH.md)
- ✅ Admin panel (Profil → Admin panel, faqat adminlarga ko‘rinadi): buyurtmalar va holatlar, mahsulot qo‘shish/tahrirlash (rasm yuklash bilan), ombor, kategoriyalar, bannerlar, do‘kon sozlamalari
- ✅ Vercel'da bepul ishga tushirishga tayyor (server serverless funksiya, bot webhook, Neon baza, rasmlar bazada) — qo‘llanma: [docs/03-ISHGA-TUSHIRISH.md](docs/03-ISHGA-TUSHIRISH.md). Muqobil: server Railway'da — [docs/05-RAILWAY.md](docs/05-RAILWAY.md) yoki Render'da — [docs/04-RENDER-VARIANTI.md](docs/04-RENDER-VARIANTI.md)
- ⏳ Keyin (7): Payme va Click to‘lovlari
