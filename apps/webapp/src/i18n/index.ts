import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { uz, type DictKey } from './uz';
import { ru } from './ru';
import { telegramUser } from '../lib/telegram';

export type Lang = 'uz' | 'ru';
export type Localized = { uz: string; ru: string };

const dicts = { uz, ru };

function detectLang(): Lang {
  const code = telegramUser()?.language_code ?? navigator.language;
  return code?.startsWith('ru') ? 'ru' : 'uz';
}

export const useLang = create<{ lang: Lang; setLang: (l: Lang) => void }>()(
  persist((set) => ({ lang: detectLang(), setLang: (lang) => set({ lang }) }), { name: 'medium-lang' }),
);

/** Tarjima: t('cart.title'), t('common.items', { n: 3 }); L(obj) — {uz, ru} matndan joriy tilni oladi */
export function useT() {
  const lang = useLang((s) => s.lang);
  const t = (key: DictKey, vars?: Record<string, string | number>) => {
    let s: string = dicts[lang][key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
  const L = (v: Localized) => v[lang];
  return { t, L, lang };
}
