import type { Order, OrderItem, User } from '@prisma/client';
import { InlineKeyboard } from 'grammy';
import { allowedNext } from '../services/orderStatus.js';
import { ACTION, STATUS } from './texts.js';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const money = (n: number) => `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`;

const fmtDate = (d: Date) =>
  d.toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export type FullOrder = Order & { items: OrderItem[]; user: User };

/** Adminlar guruhiga yuboriladigan buyurtma kartochkasi */
export function adminOrderText(o: FullOrder) {
  const head = o.status === 'new' ? '🆕' : o.status === 'cancelled' ? '❌' : '📋';
  const lines = [
    `${head} <b>Buyurtma № ${o.id}</b>`,
    `Holat: <b>${STATUS[o.status].uz}</b>`,
    '',
    `👤 ${esc(o.customerName)}${o.user.username ? ` (@${esc(o.user.username)})` : ''}`,
    `📞 ${esc(o.phone)}`,
    o.deliveryType === 'bts'
      ? `🚚 BTS: ${esc([o.region, o.district, o.branch].filter(Boolean).join(', '))}`
      : '🛍 Olib ketish: MEDIUM Yunusobod',
    `💳 ${o.payment === 'on_receive' ? 'Qabul qilganda (naqd / karta)' : o.payment}`,
  ];
  if (o.trackNumber) lines.push(`🔢 Trek: <code>${esc(o.trackNumber)}</code>`);
  if (o.comment) lines.push(`💬 ${esc(o.comment)}`);
  lines.push('');
  for (const i of o.items) lines.push(`• ${esc(i.nameUz)} — ${esc(i.colorUz)}, ${esc(i.size)} × ${i.qty} = ${money(i.price * i.qty)}`);
  lines.push('', `<b>Jami: ${money(o.total)}</b>`, `🕒 ${fmtDate(o.createdAt)}`);
  return lines.join('\n');
}

/** Admin uchun keyingi holat tugmalari */
export function adminKeyboard(o: Pick<Order, 'id' | 'status' | 'deliveryType'>) {
  const kb = new InlineKeyboard();
  const next = allowedNext(o.status, o.deliveryType);
  for (const s of next.filter((s) => s !== 'cancelled')) {
    // BTS'ga topshirishda avval trek raqami so'raladi
    kb.text(ACTION[s]!, s === 'shipped' ? `trk:${o.id}` : `st:${o.id}:${s}`).row();
  }
  if (next.includes('cancelled')) kb.text(ACTION.cancelled!, `cx:${o.id}`);
  return kb;
}

export const TRACK_PROMPT = (id: number) =>
  `🚚 Buyurtma № ${id} — BTS trek raqamini shu xabarga JAVOB (reply) qilib yuboring.\nTrek raqami bo‘lmasa, “-” yuboring.`;
export const TRACK_PROMPT_RE = /Buyurtma № (\d+) — BTS trek raqamini/;
