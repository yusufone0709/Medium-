import type { Localized } from '../i18n';

export interface Banner { image: string; kicker: Localized; title: Localized; subtitle: Localized; to: string }

export const banners: Banner[] = [
  {
    image: '/demo/outfit-navy.jpg',
    kicker: { uz: 'Yangi kolleksiya', ru: 'Новая коллекция' },
    title: { uz: 'Qish 2026', ru: 'Зима 2026' },
    subtitle: { uz: 'Klassik va zamonaviy uslubdagi yangi modellar', ru: 'Новые модели в классическом и современном стиле' },
    to: '/catalog/new',
  },
  {
    image: '/demo/jacket-beige.jpg',
    kicker: { uz: 'Ustki kiyim', ru: 'Верхняя одежда' },
    title: { uz: 'Issiq va yengil', ru: 'Тепло и легко' },
    subtitle: { uz: 'Qishki kurtka va puxoviklar', ru: 'Зимние куртки и пуховики' },
    to: '/catalog/outerwear',
  },
];
