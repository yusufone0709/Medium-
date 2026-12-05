// Boshlang'ich ma'lumotlar: kategoriyalar, bannerlar, do'kon sozlamalari (+ ixtiyoriy namuna mahsulotlar).
// Server har ishga tushganda chaqiriladi, lekin FAQAT baza bo'sh bo'lsa (birinchi marta) ishlaydi —
// admin o'chirgan narsalar qayta paydo bo'lmaydi.
// Namuna mahsulotlar: SEED_DEMO=1. Bo'sh bo'lmagan bazaga majburan: SEED_FORCE=1.
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CLOTHING = ['M', 'L', 'XL', '2XL', '3XL', '4XL'];
const SHOES = ['39', '40', '41', '42', '43', '44'];

const categories = [
  { id: 'outerwear', nameUz: 'Ustki kiyim', nameRu: 'Верхняя одежда', image: '/demo/jacket-beige.jpg' },
  { id: 'shoes', nameUz: 'Poyabzal', nameRu: 'Обувь', image: '/demo/boots-brown.jpg' },
  { id: 'suits', nameUz: 'Kostyumlar', nameRu: 'Костюмы' },
  { id: 'shirts', nameUz: 'Ko‘ylaklar', nameRu: 'Рубашки' },
  { id: 'tshirts', nameUz: 'Futbolka va polo', nameRu: 'Футболки и поло' },
  { id: 'knitwear', nameUz: 'Sviter va jemper', nameRu: 'Свитеры и джемперы' },
  { id: 'trousers', nameUz: 'Shim va jinsi', nameRu: 'Брюки и джинсы' },
];

// Narxlar — namuna. Haqiqiylari admin paneldan kiritiladi.
const products = [
  {
    id: 'p1', categoryId: 'shoes', price: 1290000, isNew: true, sizes: SHOES,
    nameUz: 'Zamsh botinka, mo‘ynali', nameRu: 'Замшевые ботинки с мехом',
    descUz: 'Yumshoq zamshdan tikilgan, ichi tabiiy mo‘yna bilan qoplangan qishki botinka. Yengil taglik — kun bo‘yi qulay.',
    descRu: 'Зимние ботинки из мягкой замши с натуральным мехом внутри. Лёгкая подошва — удобно весь день.',
    compUz: 'Ustki qism: zamsh. Ichki qism: mo‘yna. Taglik: rezina.', compRu: 'Верх: замша. Подкладка: мех. Подошва: резина.',
    colors: [
      { code: 'brown', nameUz: 'Jigarrang', nameRu: 'Коричневый', hex: '#4A3128', images: ['/demo/boots-brown.jpg'], stock: { '39': 1, '40': 4, '41': 4, '42': 4, '43': 4, '44': 4 } },
      { code: 'navy', nameUz: 'To‘q ko‘k', nameRu: 'Тёмно-синий', hex: '#1F2A44', images: ['/demo/boots-navy.jpg'], stock: { '39': 1, '40': 4, '41': 4, '42': 4, '43': 4, '44': 0 } },
    ],
  },
  {
    id: 'p2', categoryId: 'outerwear', price: 1890000, oldPrice: 2390000, isNew: true, sizes: CLOTHING,
    nameUz: 'Puxovik kurtka, to‘q ko‘k', nameRu: 'Пуховая куртка, тёмно-синяя',
    descUz: 'Tik yoqali yengil puxovik. Yeng va etak qismi rezinali, ichki cho‘ntaklari bor.',
    descRu: 'Лёгкий пуховик с воротником-стойкой. Манжеты и низ на резинке, внутренние карманы.',
    compUz: 'Tashqi qism: poliamid. To‘ldirgich: par.', compRu: 'Верх: полиамид. Наполнитель: пух.',
    colors: [
      { code: 'navy', nameUz: 'To‘q ko‘k', nameRu: 'Тёмно-синий', hex: '#1F2A44', images: ['/demo/jacket-navy.jpg', '/demo/outfit-navy.jpg'], stock: { M: 3, L: 3, XL: 3, '2XL': 3, '3XL': 3, '4XL': 0 } },
    ],
  },
  {
    id: 'p3', categoryId: 'outerwear', price: 2490000, sizes: CLOTHING,
    nameUz: 'Qishki kurtka, kapyushonli', nameRu: 'Зимняя куртка с капюшоном',
    descUz: 'Ikki qavatli qishki kurtka: tashqi qismi bej matodan, ichida yechiladigan kapyushonli jigarrang jilet.',
    descRu: 'Двухслойная зимняя куртка: бежевый верх и съёмный коричневый жилет с капюшоном внутри.',
    compUz: 'Tashqi qism: jun aralash mato. Ichki jilet: poliamid.', compRu: 'Верх: шерстяная смесь. Жилет: полиамид.',
    colors: [
      { code: 'beige', nameUz: 'Bej', nameRu: 'Бежевый', hex: '#A89C8C', images: ['/demo/jacket-beige.jpg'], stock: { M: 0, L: 2, XL: 2, '2XL': 2, '3XL': 2, '4XL': 2 } },
    ],
  },
];

const banners = [
  { image: '/demo/outfit-navy.jpg', kickerUz: 'Yangi kolleksiya', kickerRu: 'Новая коллекция', titleUz: 'Qish 2026', titleRu: 'Зима 2026',
    subtitleUz: 'Klassik va zamonaviy uslubdagi yangi modellar', subtitleRu: 'Новые модели в классическом и современном стиле', link: '/catalog/new', sort: 0 },
  { image: '/demo/jacket-beige.jpg', kickerUz: 'Ustki kiyim', kickerRu: 'Верхняя одежда', titleUz: 'Issiq va yengil', titleRu: 'Тепло и легко',
    subtitleUz: 'Qishki kurtka va puxoviklar', subtitleRu: 'Зимние куртки и пуховики', link: '/catalog/outerwear', sort: 1 },
];

async function main() {
  if ((await prisma.category.count()) > 0 && process.env.SEED_FORCE !== '1') {
    console.log('Seed: baza bo‘sh emas — o‘tkazib yuborildi');
    return;
  }
  for (const [i, c] of categories.entries()) {
    await prisma.category.upsert({ where: { id: c.id }, create: { ...c, sort: i }, update: {} });
  }

  for (const [i, { colors, ...p }] of process.env.SEED_DEMO === '1' ? products.entries() : []) {
    if (await prisma.product.findUnique({ where: { id: p.id } })) continue; // mavjudini o'zgartirmaymiz
    await prisma.product.create({
      data: {
        ...p,
        sort: i,
        createdAt: new Date(Date.now() - i * 86400000),
        colors: {
          create: colors.map(({ stock, ...c }, ci) => ({
            ...c,
            sort: ci,
            variants: { create: Object.entries(stock).map(([size, qty]) => ({ size, stock: qty })) },
          })),
        },
      },
    });
  }

  if ((await prisma.banner.count()) === 0) await prisma.banner.createMany({ data: banners });

  await prisma.setting.upsert({
    where: { key: 'shop' },
    create: {
      key: 'shop',
      value: {
        pickupPoint: { uz: 'MEDIUM Yunusobod, Toshkent', ru: 'MEDIUM Юнусабад, Ташкент' },
        address: { uz: '[Aniq manzil va mo‘ljal]', ru: '[Точный адрес и ориентир]' },
        hours: { uz: '[Ish vaqti]', ru: '[Часы работы]' },
        phone: '[+998 __ ___ __ __]',
      },
    },
    update: {},
  });
  console.log('Seed tayyor ✔');
}

main().finally(() => prisma.$disconnect());
