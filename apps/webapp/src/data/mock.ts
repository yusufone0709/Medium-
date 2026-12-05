// VAQTINCHALIK sinov ma'lumotlari (2-bosqich).
// 3-bosqichda bular haqiqiy ma'lumotlar bazasi bilan almashtiriladi.
// Narxlar — namuna uchun.
import type { Category, Product } from './types';

export const CLOTHING_SIZES = ['M', 'L', 'XL', '2XL', '3XL', '4XL'];
export const SHOE_SIZES = ['39', '40', '41', '42', '43', '44'];

export const categories: Category[] = [
  { id: 'outerwear', name: { uz: 'Ustki kiyim', ru: 'Верхняя одежда' }, image: '/demo/jacket-beige.jpg' },
  { id: 'shoes', name: { uz: 'Poyabzal', ru: 'Обувь' }, image: '/demo/boots-brown.jpg' },
  { id: 'suits', name: { uz: 'Kostyumlar', ru: 'Костюмы' } },
  { id: 'shirts', name: { uz: 'Ko‘ylaklar', ru: 'Рубашки' } },
  { id: 'tshirts', name: { uz: 'Futbolka va polo', ru: 'Футболки и поло' } },
  { id: 'knitwear', name: { uz: 'Sviter va jemper', ru: 'Свитеры и джемперы' } },
  { id: 'trousers', name: { uz: 'Shim va jinsi', ru: 'Брюки и джинсы' } },
];

const fill = (colors: string[], sizes: string[], qty: (c: string, s: string) => number) =>
  Object.fromEntries(colors.flatMap((c) => sizes.map((s) => [`${c}|${s}`, qty(c, s)])));

export const products: Product[] = [
  {
    id: 'p1',
    name: { uz: 'Zamsh botinka, mo‘ynali', ru: 'Замшевые ботинки с мехом' },
    description: {
      uz: 'Yumshoq zamshdan tikilgan, ichi tabiiy mo‘yna bilan qoplangan qishki botinka. Yengil taglik — kun bo‘yi qulay.',
      ru: 'Зимние ботинки из мягкой замши с натуральным мехом внутри. Лёгкая подошва — удобно весь день.',
    },
    composition: { uz: 'Ustki qism: zamsh. Ichki qism: mo‘yna. Taglik: rezina.', ru: 'Верх: замша. Подкладка: мех. Подошва: резина.' },
    categoryId: 'shoes',
    price: 1290000,
    isNew: true,
    createdAt: '2026-12-01',
    colors: [
      { id: 'brown', name: { uz: 'Jigarrang', ru: 'Коричневый' }, hex: '#4A3128', images: ['/demo/boots-brown.jpg'] },
      { id: 'navy', name: { uz: 'To‘q ko‘k', ru: 'Тёмно-синий' }, hex: '#1F2A44', images: ['/demo/boots-navy.jpg'] },
    ],
    sizes: SHOE_SIZES,
    stock: fill(['brown', 'navy'], SHOE_SIZES, (c, s) => (s === '44' && c === 'navy' ? 0 : s === '39' ? 1 : 4)),
  },
  {
    id: 'p2',
    name: { uz: 'Puxovik kurtka, to‘q ko‘k', ru: 'Пуховая куртка, тёмно-синяя' },
    description: {
      uz: 'Tik yoqali yengil puxovik. Yeng va etak qismi rezinali, ichki cho‘ntaklari bor.',
      ru: 'Лёгкий пуховик с воротником-стойкой. Манжеты и низ на резинке, внутренние карманы.',
    },
    composition: { uz: 'Tashqi qism: poliamid. To‘ldirgich: par.', ru: 'Верх: полиамид. Наполнитель: пух.' },
    categoryId: 'outerwear',
    price: 1890000,
    oldPrice: 2390000,
    isNew: true,
    createdAt: '2026-11-28',
    colors: [
      { id: 'navy', name: { uz: 'To‘q ko‘k', ru: 'Тёмно-синий' }, hex: '#1F2A44', images: ['/demo/jacket-navy.jpg', '/demo/outfit-navy.jpg'] },
    ],
    sizes: CLOTHING_SIZES,
    stock: fill(['navy'], CLOTHING_SIZES, (_c, s) => (s === '4XL' ? 0 : 3)),
  },
  {
    id: 'p3',
    name: { uz: 'Qishki kurtka, kapyushonli', ru: 'Зимняя куртка с капюшоном' },
    description: {
      uz: 'Ikki qavatli qishki kurtka: tashqi qismi bej matodan, ichida yechiladigan kapyushonli jigarrang jilet.',
      ru: 'Двухслойная зимняя куртка: бежевый верх и съёмный коричневый жилет с капюшоном внутри.',
    },
    composition: { uz: 'Tashqi qism: jun aralash mato. Ichki jilet: poliamid.', ru: 'Верх: шерстяная смесь. Жилет: полиамид.' },
    categoryId: 'outerwear',
    price: 2490000,
    createdAt: '2026-11-20',
    colors: [
      { id: 'beige', name: { uz: 'Bej', ru: 'Бежевый' }, hex: '#A89C8C', images: ['/demo/jacket-beige.jpg'] },
    ],
    sizes: CLOTHING_SIZES,
    stock: fill(['beige'], CLOTHING_SIZES, (_c, s) => (s === 'M' ? 0 : 2)),
  },
];
