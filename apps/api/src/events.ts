// Ichki hodisalar. 4-bosqichda Telegram bot shu hodisalarga obuna bo'lib,
// adminlarga va mijozga xabar yuboradi.
import { EventEmitter } from 'node:events';

export interface AppEvents {
  'order.created': { orderId: number };
  'order.status': { orderId: number; status: string };
}

class TypedEmitter extends EventEmitter {
  emitEvent<K extends keyof AppEvents>(name: K, payload: AppEvents[K]) {
    return this.emit(name, payload);
  }
  onEvent<K extends keyof AppEvents>(name: K, fn: (p: AppEvents[K]) => void | Promise<void>) {
    return this.on(name, (p) => {
      Promise.resolve(fn(p)).catch((e) => console.error(`[event ${name}]`, e));
    });
  }
}

export const events = new TypedEmitter();
