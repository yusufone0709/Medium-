# MEDIUM MENS WEAR — Telegram Mini App

Erkaklar kiyimlari do‘koni MEDIUM uchun Telegram Mini App internet-do‘kon.

- Loyiha rejasi: [docs/01-REJA.md](docs/01-REJA.md)
- Logotip: [assets/](assets/)
- Brend ranglari: shokolad `#3F2320`, oq `#FFFFFF`

## Tuzilma

```
apps/webapp/   ← Telegram Mini App (React + TypeScript + Vite + Tailwind)
assets/        ← logotip fayllari
docs/          ← reja va hujjatlar
```

## Ilovani kompyuterda ishga tushirish

Node.js 22+ kerak.

```bash
cd apps/webapp
npm install
npm run dev      # http://localhost:5173
npm run build    # tayyor fayllar → apps/webapp/dist
```

## Holat

- ✅ Mijoz sahifalari: bosh sahifa, katalog, qidiruv, mahsulot, savatcha, buyurtma berish, buyurtma holati, sevimlilar, profil
- ✅ O‘zbek / rus tillari, Telegram tugmalari (MainButton, BackButton), tebranish (haptic)
- ⏳ Hozircha **sinov ma’lumotlari** (`apps/webapp/src/data/mock.ts`) va buyurtmalar faqat telefon xotirasida saqlanadi
- ⏳ Keyingi bosqich: server, PostgreSQL baza, bot orqali adminga xabar
