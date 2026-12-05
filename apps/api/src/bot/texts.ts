import type { OrderStatus } from '@prisma/client';

export type Lang = 'uz' | 'ru';

export const STATUS: Record<OrderStatus, { uz: string; ru: string }> = {
  new: { uz: 'Yangi', ru: 'Новый' },
  confirmed: { uz: 'Tasdiqlandi', ru: 'Подтверждён' },
  preparing: { uz: 'Tayyorlanmoqda', ru: 'Собирается' },
  shipped: { uz: 'BTS’ga topshirildi', ru: 'Передан в BTS' },
  ready: { uz: 'Olib ketishga tayyor', ru: 'Готов к выдаче' },
  delivered: { uz: 'Yetkazildi', ru: 'Доставлен' },
  received: { uz: 'Topshirildi', ru: 'Выдан' },
  cancelled: { uz: 'Bekor qilindi', ru: 'Отменён' },
};

/** Admin tugmalaridagi yozuvlar (adminlar guruhi o'zbekcha) */
export const ACTION: Partial<Record<OrderStatus, string>> = {
  confirmed: '✅ Tasdiqlash',
  preparing: '📦 Tayyorlanmoqda',
  shipped: '🚚 BTS’ga topshirildi',
  ready: '🛍 Olib ketishga tayyor',
  delivered: '✔️ Yetkazildi',
  received: '✔️ Topshirildi',
  cancelled: '❌ Bekor qilish',
};

export const T = {
  welcome: {
    uz: '<b>MEDIUM Mens Wear</b>ga xush kelibsiz!\n\nErkaklar uchun sifatli kiyim va poyabzal. Do‘konni ochish uchun pastdagi tugmani bosing.',
    ru: 'Добро пожаловать в <b>MEDIUM Mens Wear</b>!\n\nКачественная мужская одежда и обувь. Нажмите кнопку ниже, чтобы открыть магазин.',
  },
  openShop: { uz: '🛍 Do‘konni ochish', ru: '🛍 Открыть магазин' },
  menuButton: { uz: 'Do‘kon', ru: 'Магазин' },
  viewOrder: { uz: 'Buyurtmani ko‘rish', ru: 'Посмотреть заказ' },
  orderAccepted: {
    uz: (id: number) => `✅ Buyurtmangiz qabul qilindi — <b>№ ${id}</b>\n\nTez orada operatorimiz siz bilan bog‘lanadi.`,
    ru: (id: number) => `✅ Ваш заказ принят — <b>№ ${id}</b>\n\nНаш оператор скоро свяжется с вами.`,
  },
  statusChanged: {
    uz: (id: number, s: string) => `Buyurtma <b>№ ${id}</b> holati: <b>${s}</b>`,
    ru: (id: number, s: string) => `Статус заказа <b>№ ${id}</b>: <b>${s}</b>`,
  },
  track: { uz: 'BTS trek raqami', ru: 'Трек-номер BTS' },
  pickupReady: {
    uz: 'Buyurtmangizni MEDIUM Yunusobod do‘konidan olib ketishingiz mumkin.',
    ru: 'Заказ можно забрать в магазине MEDIUM Юнусабад.',
  },
};
