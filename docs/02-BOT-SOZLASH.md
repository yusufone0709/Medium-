# Telegram botni sozlash (qadam-baqadam)

Bu ishlarni 6-bosqichda (ishga tushirishda) birga qilamiz. Oldindan tanishib chiqishingiz uchun yozib qo‘yildi.

## 1. Bot yaratish — @BotFather

1. Telegram'da **@BotFather** ni oching va `/newbot` yozing.
2. Bot nomi: `MEDIUM Mens Wear`
3. Bot manzili (oxiri `bot` bilan tugashi shart), masalan: `mediummenswear_bot`
4. BotFather **token** beradi (masalan `7123456789:AAH...`). Bu — botning paroli. **Hech kimga bermang va chatga yozmang**; uni faqat serverning `BOT_TOKEN` sozlamasiga kiritamiz.

Qo‘shimcha (ixtiyoriy):
- `/setuserpic` — bot rasmi sifatida MEDIUM logotipini qo‘ying.
- `/setdescription` — “Erkaklar uchun sifatli kiyim va poyabzal. Buyurtma — 2 daqiqada.”

## 2. Buyurtmalar guruhi

1. Telegram'da yangi **guruh** yarating, masalan “MEDIUM — Buyurtmalar”.
2. Guruhga buyurtmalarni boshqaradigan xodimlarni va **botni** qo‘shing.
3. Guruhda `/chatid` yozing — bot guruh raqamini yuboradi (masalan `-1001234567890`). Bu `ADMIN_CHAT_ID` sozlamasi.

## 3. Adminlar

Guruhdagi tugmalarni (Tasdiqlash, Bekor qilish…) faqat adminlar bosa oladi.
Har bir adminning Telegram ID raqami kerak: admin botga shaxsiy chatda `/chatid` yozsa, bot uning ID'sini yuboradi.
Bu raqamlar vergul bilan `ADMIN_IDS` sozlamasiga yoziladi: `ADMIN_IDS=123456789,987654321`.

## 4. Bot qanday ishlaydi

**Mijoz:**
- `/start` → salomlashish va “🛍 Do‘konni ochish” tugmasi. Chat pastida doimiy “Do‘kon” tugmasi ham bo‘ladi.
- Buyurtma bergach → “Buyurtmangiz qabul qilindi — № 1001”.
- Har bir holat o‘zgarishida → xabar (BTS’ga topshirilganda trek raqami bilan).

**Adminlar guruhi:**
- Har bir yangi buyurtma kartochka ko‘rinishida keladi: mijoz, telefon, manzil, mahsulotlar, jami summa.
- Kartochka ostida faqat **hozir mumkin bo‘lgan** keyingi qadamlar tugmalari turadi:

| Holat | Tugmalar |
|---|---|
| Yangi | ✅ Tasdiqlash · ❌ Bekor qilish |
| Tasdiqlandi | 📦 Tayyorlanmoqda · ❌ Bekor qilish |
| Tayyorlanmoqda (BTS) | 🚚 BTS’ga topshirildi — bot trek raqamini so‘raydi |
| Tayyorlanmoqda (olib ketish) | 🛍 Olib ketishga tayyor |
| BTS’ga topshirildi | ✔️ Yetkazildi |
| Olib ketishga tayyor | ✔️ Topshirildi |

- **Trek raqami:** “🚚 BTS’ga topshirildi” bosilgach, bot xabar yuboradi — o‘sha xabarga **javob (reply)** qilib trek raqamini yozing. Trek bo‘lmasa `-` yuboring.
- **Bekor qilish** tasodifan bosilmasligi uchun “Ha, bekor qilinsin” deb qayta so‘raladi. Bekor qilingan buyurtmadagi mahsulotlar **omborga avtomatik qaytadi**.
- Kartochka har o‘zgarishda yangilanadi — guruhda har doim joriy holat ko‘rinadi. Ikki admin bir vaqtda bossa ham holat faqat bir marta o‘zgaradi.
