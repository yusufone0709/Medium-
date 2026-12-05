// Ichki hodisalar: Telegram bot shu hodisalarga obuna bo'lib, adminlarga va mijozga xabar yuboradi.
// emitEvent barcha ishlovchilar tugashini kutadi — serverless (Vercel) muhitida javob qaytgach
// jarayon to'xtatilishi mumkin, shuning uchun xabarlar javobdan oldin yuborilishi kerak.

export interface AppEvents {
  'order.created': { orderId: number };
  'order.status': { orderId: number; status: string };
}

type Handler<K extends keyof AppEvents> = (p: AppEvents[K]) => void | Promise<void>;

class Events {
  private handlers: { [K in keyof AppEvents]?: Handler<K>[] } = {};

  onEvent<K extends keyof AppEvents>(name: K, fn: Handler<K>) {
    ((this.handlers[name] ??= []) as Handler<K>[]).push(fn);
  }

  /** Xatolar yutiladi (logga yoziladi) — buyurtmaga ta'sir qilmaydi */
  async emitEvent<K extends keyof AppEvents>(name: K, payload: AppEvents[K]) {
    const list = (this.handlers[name] ?? []) as Handler<K>[];
    await Promise.all(list.map((fn) => Promise.resolve().then(() => fn(payload)).catch((e) => console.error(`[event ${name}]`, e))));
  }
}

export const events = new Events();
