# MEDIUM MENS WEAR — Telegram Mini App
## Loyiha rejasi (1-bosqich: rejalashtirish)

> Ushbu hujjat loyihaning asosiy rejasi. Kod yozishdan oldin har bir bo‘limni birga ko‘rib chiqamiz va tasdiqlaymiz.
> @One23uzbot faqat **tuzilma va qulaylik** bo‘yicha namuna. MEDIUM o‘z logotipi, ranglari va uslubiga ega bo‘ladi — dizayn, matnlar va rasmlar nusxa ko‘chirilmaydi.

---

## 1. Loyiha maqsadi

MEDIUM do‘konining haqiqiy mijozlari Telegram ichida:
- kolleksiyalarni ko‘rishi, mahsulot tanlashi (o‘lcham, rang),
- savatchaga qo‘shib buyurtma berishi,
- buyurtma holatini kuzatishi mumkin bo‘lgan

**premium, tez va sodda** internet-do‘kon yaratish. Do‘kon egasi esa shu ilova ichidagi **admin panel** orqali mahsulot, narx, ombor va buyurtmalarni boshqaradi.

---

## 2. Brend identifikatsiyasi

| Element | Qiymat |
|---|---|
| Logotip | `assets/logo-medium.jpg` (MEDIUM / MENS WEAR) — barcha sahifalarda |
| Asosiy rang (shokolad) | `#3F2320` — logotip fonidan aniq olingan |
| Ikkinchi asosiy rang | `#FFFFFF` — oq |

**Yordamchi neytral tuslar** (alohida “rang” emas, faqat matn, chegara va fon uchun — shokoladning och/to‘q variantlari):

| Vazifasi | Qiymat |
|---|---|
| Asosiy matn | `#1E1210` (deyarli qora-jigarrang) |
| Ikkinchi darajali matn | `#8A7B78` |
| Chiziqlar / chegaralar | `#EAE4E2` |
| Kartochka foni | `#F6F3F2` |
| Bosilgan holat (shokolad, to‘qroq) | `#2E1917` |

Xato (masalan, “omborda yo‘q”) va muvaffaqiyat holatlari uchun ham alohida qizil/yashil ishlatilmaydi — matn, ikonka va shokolad rangi orqali ko‘rsatiladi. Faqat juda zarur joyda (to‘lov xatosi) xira qizil ishlatilishi mumkin.

**Logotip qo‘llanilishi:**
- Yuqori sarlavha (header): oq fonda — shokolad rangli “MEDIUM” yozuvi.
- Splash (yuklanish) ekrani: shokolad fonda — oq logotip (aynan berilgan rasm).
- Logotipni SVG (vektor) ko‘rinishiga o‘tkazamiz — har qanday o‘lchamda tiniq chiqishi uchun. Asl fayl (agar dizaynerda bo‘lsa — `.ai`, `.svg`, `.pdf`) bo‘lsa, yuborishingizni so‘rayman.

---

## 3. Dizayn konsepsiyasi

**Kalit so‘zlar:** minimalizm · premium · ko‘p bo‘sh joy · yirik fotosuratlar · aniq tipografiya.

- **Shrift:** *Montserrat* (logotipdagi shriftga juda yaqin geometrik shrift) — sarlavhalar uchun, KATTA HARFLAR va keng harf oralig‘i bilan. Matn uchun ham Montserrat yoki *Inter*. Ikkalasi ham o‘zbek lotin yozuvini (o‘, g‘) to‘liq qo‘llaydi.
- **Fotosuratlar asosiy “bezak”:** gradient, soya va rang-barang ikonkalar yo‘q. Mahsulot suratlari 3:4 nisbatda, butun ekran kengligida.
- **Burchaklar:** kichik radius (4–8 px) — qat’iy, premium ko‘rinish.
- **Tugmalar:** asosiy — shokolad fon + oq matn; ikkinchi darajali — oq fon + shokolad chegara.
- **Ikonkalar:** ingichka chiziqli (outline), bir rangli (Lucide to‘plami).
- **Animatsiyalar:** faqat yumshoq o‘tishlar (sahifa almashishi, savatga qo‘shilganda kichik “tebranish” — Telegram haptic).
- **Qorong‘i rejim:** 1-versiyada ilova doim o‘z brend ranglarida (oq fon) ko‘rinadi — Telegram mavzusiga bog‘liq bo‘lmagan barqaror premium ko‘rinish. Keyinchalik shokolad-fonli qorong‘i rejim qo‘shish mumkin.

---

## 4. Sahifalar strukturasi (Sitemap)

```
Pastki navigatsiya (5 ta tab):
 ┌──────────┬──────────┬──────────┬────────────┬──────────┐
 │  Bosh    │ Katalog  │ Savatcha │ Sevimlilar │  Profil  │
 └──────────┴──────────┴──────────┴────────────┴──────────┘

Bosh sahifa
 ├── Katta banner-karusel (aksiya / yangi kolleksiya)
 ├── Tezkor kategoriyalar (gorizontal)
 ├── “Yangi kolleksiya” bloki
 ├── “Chegirmalar” bloki
 └── “Ommabop” bloki
Qidiruv (yuqoridagi qidiruv maydoni orqali)
Katalog
 ├── Kategoriyalar ro‘yxati (Ko‘ylaklar, Shimlar, Kostyumlar, Pidjaklar,
 │   Futbolkalar, Sviterlar, Ustki kiyim, Poyabzal, Aksessuarlar …)
 └── Kategoriya sahifasi → filtr (o‘lcham, rang, narx) + saralash
Mahsulot sahifasi
 ├── Rasmlar galereyasi (surish bilan)
 ├── Nomi, narxi (eski narx chizilgan holda — chegirma bo‘lsa)
 ├── Rang tanlash → O‘lcham tanlash (omborda yo‘qlari xira)
 ├── “O‘lchamlar jadvali” oynasi
 ├── Tavsif, tarkib, parvarish
 ├── ♡ sevimlilarga qo‘shish, ulashish
 └── “Savatga qo‘shish” (Telegram MainButton)
Savatcha
 ├── Mahsulotlar (miqdor +/−, o‘chirish, o‘lcham/rang ko‘rinadi)
 ├── Promokod (keyingi versiyada)
 └── Jami summa → “Rasmiylashtirish”
Buyurtma berish (Checkout) — 1 sahifa, 3 blok
 ├── Mijoz: ism, telefon (Telegram orqali bir tugmada olish)
 ├── Yetkazish: Yetkazib berish (manzil / xaritadan joy) yoki Do‘kondan olib ketish
 ├── To‘lov: Naqd / Karta orqali qabul qilishda  (keyin: Payme, Click)
 └── Izoh → “Buyurtmani tasdiqlash”
Buyurtma muvaffaqiyatli → buyurtma raqami
Sevimlilar — saqlangan mahsulotlar to‘ri
Profil
 ├── Ism, telefon, saqlangan manzillar
 ├── Buyurtmalarim → Buyurtma tafsiloti + holat kuzatuvi (timeline)
 ├── Til (O‘zbekcha / Русский)
 ├── Do‘kon haqida, manzil, aloqa, ish vaqti
 └── [Faqat adminlar uchun] Admin panel tugmasi
```

### Buyurtma holatlari (kuzatish uchun)
`Yangi` → `Tasdiqlandi` → `Tayyorlanmoqda` → `Yo‘lda` → `Yetkazildi`
(alohida: `Bekor qilindi`). Har o‘zgarishda mijozga bot orqali xabar boradi.

### Admin panel (Mini App ichida, faqat ruxsat berilgan Telegram ID’lar uchun)
```
Admin
 ├── Boshqaruv paneli: bugungi buyurtmalar, tushum, kam qolgan mahsulotlar
 ├── Buyurtmalar: ro‘yxat, filtr holat bo‘yicha, holatni o‘zgartirish, mijozga qo‘ng‘iroq
 ├── Mahsulotlar: qo‘shish / tahrirlash / yashirish, rasmlar yuklash,
 │   rang × o‘lcham variantlari, narx va chegirma narxi
 ├── Ombor: har bir variant (masalan “Ko‘ylak, oq, L”) bo‘yicha qoldiq
 ├── Kategoriyalar va bannerlar
 └── Sozlamalar: yetkazish narxi, do‘kon ma’lumotlari, adminlar ro‘yxati
```
Bundan tashqari, har bir yangi buyurtma **adminlar Telegram guruhiga** bot orqali darhol yuboriladi (tugmalar bilan: “Tasdiqlash” / “Bekor qilish”).

---

## 5. Texnologiyalar (tavsiya)

Tanlov mezonlari: ishonchli, keng tarqalgan (keyin boshqa dasturchi ham oson davom ettira olishi), arzon hosting, Payme/Click ulashga tayyor.

| Qism | Texnologiya | Nega |
|---|---|---|
| Frontend (Mini App) | **React + TypeScript + Vite** | Eng ommabop, tez, Telegram Mini App’lar uchun standart |
| Dizayn | **Tailwind CSS** | Brend ranglarini bir joyda belgilab, hamma joyda bir xil ishlatish |
| Telegram integratsiyasi | **@telegram-apps/sdk** | MainButton, BackButton, haptic, telefon raqamini so‘rash |
| Holat boshqaruvi | Zustand + TanStack Query | Savatcha, keshlash, tezkor ishlash |
| Backend (server) | **Node.js + Fastify + TypeScript** | Frontend bilan bir til; tez va yengil |
| Ma’lumotlar bazasi | **PostgreSQL** + Prisma ORM | Haqiqiy, ishonchli relyatsion baza; ombor va buyurtmalar uchun ideal |
| Telegram bot | **grammY** | Mini App’ni ochish, admin guruhiga xabar, mijozga holat xabarlari |
| Rasmlar | Cloudflare R2 (yoki Cloudinary) | Arzon, tez, rasmlarni avtomatik kichraytirish |
| Hosting | Frontend — Vercel/Cloudflare Pages; Backend + DB — Railway yoki VPS | Boshlanishiga oyiga ~$5–20 |
| To‘lovlar (keyin) | Payme Merchant API, Click Merchant API | Backend’da alohida “to‘lov moduli” sifatida tayyorlab qo‘yiladi |

**Xavfsizlik:** har bir so‘rovda Telegram `initData` imzosi server tomonida tekshiriladi — boshqa odam birovning nomidan buyurtma bera olmaydi yoki admin panelga kira olmaydi.

**Loyiha tuzilmasi (monorepo):**
```
Medium-/
 ├── apps/
 │   ├── webapp/   ← Telegram Mini App (React)
 │   ├── api/      ← Server (Fastify + Prisma)
 │   └── bot/      ← Telegram bot (grammY)
 ├── packages/shared/  ← umumiy turlar (types)
 ├── assets/       ← logotip va brend fayllari
 └── docs/         ← reja va hujjatlar
```

---

## 6. Ma’lumotlar bazasi modeli (soddalashtirilgan)

```
User            — telegram_id, ism, telefon, til, rol (mijoz / admin)
Address         — user, manzil matni, koordinata, izoh
Category        — nomi (uz/ru), rasm, tartib, ota-kategoriya
Product         — nomi, tavsif, tarkib, kategoriya, asosiy narx, chegirma narxi,
                  “yangi”/“ommabop” belgisi, faol/yashirin
ProductImage    — mahsulot, url, tartib, rang (ixtiyoriy)
ProductVariant  — mahsulot, rang, o‘lcham, SKU, ombordagi soni
Favorite        — user, mahsulot
Cart / CartItem — user, variant, miqdor
Order           — raqam, user, holat, yetkazish turi, manzil, telefon,
                  to‘lov turi, to‘lov holati, summa, izoh, sana
OrderItem       — buyurtma, variant, nomi va narx (buyurtma vaqtidagi nusxa), miqdor
OrderStatusLog  — buyurtma, holat, kim o‘zgartirdi, vaqt
Banner          — rasm, sarlavha, havola, tartib, faol
Payment (keyin) — buyurtma, tizim (payme/click), summa, holat, tranzaksiya ID
Settings        — yetkazish narxi, bepul yetkazish chegarasi, do‘kon ma’lumotlari
```
Buyurtma berilganda ombor qoldig‘i avtomatik kamayadi; bekor qilinsa — qaytadi.

---

## 7. Bosqichma-bosqich ish rejasi

| # | Bosqich | Natija |
|---|---|---|
| **0** | Rejalashtirish (hozir) | Ushbu hujjat tasdiqlanadi, ochiq savollarga javob |
| **1** | Dizayn prototipi | Asosiy ekranlarning interaktiv HTML-maketi (ko‘rib, fikr bildirasiz) |
| **2** | Frontend asosi | Loyiha sozlamalari, brend tizimi, navigatsiya, barcha sahifalar (sinov ma’lumotlari bilan) |
| **3** | Backend + baza | Server, PostgreSQL, API, Telegram autentifikatsiya |
| **4** | Savatcha → Buyurtma | Haqiqiy buyurtma, ombor hisobi, adminlarga bot xabari, mijozga holat xabarlari |
| **5** | Admin panel | Mahsulot/ombor/buyurtma/banner boshqaruvi, rasm yuklash |
| **6** | Ishga tushirish | Hosting, domen, BotFather sozlamalari, haqiqiy mahsulotlarni kiritish, sinov |
| **7** | To‘lovlar | Payme va Click ulash (merchant shartnoma tuzilgandan keyin) |

Har bosqich oxirida siz natijani ko‘rasiz va tasdiqlaysiz, keyin keyingisiga o‘tamiz.

---

## 8. Sizdan kerak bo‘ladigan ma’lumotlar (ochiq savollar)

1. **Tillar:** faqat o‘zbek (lotin) yoki o‘zbek + rus?
2. **Yetkazib berish:** faqat Toshkent bo‘ylabmi yoki viloyatlarga ham? Narxi qancha (qat’iy / hudud bo‘yicha / ma’lum summadan yuqori — bepul)?
3. **Do‘kondan olib ketish:** nechta filial bor, manzillari?
4. **To‘lov (Payme/Click’gacha):** naqd va karta orqali yetkazilganda to‘lash — to‘g‘rimi?
5. **Kategoriyalar ro‘yxati:** do‘koningizdagi aniq kategoriyalar.
6. **O‘lchamlar:** harfli (S–XXL), raqamli (46–58), shim uchun (W30/L32), poyabzal (40–45) — qaysilari ishlatiladi? O‘lchamlar jadvali bormi?
7. **Mahsulot suratlari:** professional suratlar bormi? (Premium ko‘rinish uchun eng muhim omil.)
8. **Adminlar:** nechta odam boshqaradi? Buyurtmalar qaysi Telegram guruhiga kelsin?
9. **Bot:** BotFather’da bot yaratilganmi? (Nomi, masalan, `@mediummenswear_bot`.)
10. **Mavjud tizim:** ombor hozir biror dasturda yuritiladimi (Excel, 1C, MoySklad, Billz)? Keyinchalik sinxronlash kerak bo‘lishi mumkin.
11. **Logotip fayli:** vektor ko‘rinishdagi asl fayl bormi?
