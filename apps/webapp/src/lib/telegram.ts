// Telegram Mini App bilan ishlash uchun yupqa qatlam.
// Ilova Telegram tashqarisida (oddiy brauzerda) ochilsa ham ishlayveradi.

type HapticStyle = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';

interface TgButton {
  setText(text: string): TgButton;
  show(): TgButton;
  hide(): TgButton;
  enable(): TgButton;
  disable(): TgButton;
  showProgress(leaveActive?: boolean): TgButton;
  hideProgress(): TgButton;
  onClick(cb: () => void): TgButton;
  offClick(cb: () => void): TgButton;
  setParams(p: { text?: string; color?: string; text_color?: string; is_active?: boolean; is_visible?: boolean }): TgButton;
}

interface TgWebApp {
  initData: string;
  initDataUnsafe: { user?: { id: number; first_name: string; last_name?: string; username?: string; language_code?: string } };
  platform: string;
  ready(): void;
  expand(): void;
  setHeaderColor(color: string): void;
  setBackgroundColor(color: string): void;
  setBottomBarColor?(color: string): void;
  disableVerticalSwipes?(): void;
  MainButton: TgButton;
  BackButton: { show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void };
  HapticFeedback: {
    impactOccurred(style: HapticStyle): void;
    notificationOccurred(type: 'error' | 'success' | 'warning'): void;
    selectionChanged(): void;
  };
  requestContact?(cb: (ok: boolean, res?: { responseUnsafe?: { contact?: { phone_number?: string } } }) => void): void;
  openTelegramLink(url: string): void;
  isVersionAtLeast(v: string): boolean;
}

declare global {
  interface Window { Telegram?: { WebApp: TgWebApp } }
}

const raw = typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;

/** Ilova haqiqatan Telegram ichida ochilganmi */
export const isTelegram = !!raw && raw.platform !== 'unknown' && !!raw.initData;
export const tg = isTelegram ? raw! : undefined;

export const BRAND = '#3F2320';

export function initTelegram() {
  if (!tg) return;
  tg.ready();
  tg.expand();
  try {
    tg.setHeaderColor('#FFFFFF');
    tg.setBackgroundColor('#FFFFFF');
    tg.setBottomBarColor?.('#FFFFFF');
    tg.disableVerticalSwipes?.();
  } catch {
    /* eski Telegram versiyalari */
  }
}

export const haptic = {
  tap: () => tg?.HapticFeedback.impactOccurred('light'),
  select: () => tg?.HapticFeedback.selectionChanged(),
  success: () => tg?.HapticFeedback.notificationOccurred('success'),
  error: () => tg?.HapticFeedback.notificationOccurred('error'),
};

export function telegramUser() {
  return tg?.initDataUnsafe.user;
}

/** Telegram'dan foydalanuvchi telefon raqamini so'rash */
export function requestPhone(): Promise<string | null> {
  return new Promise((resolve) => {
    if (!tg?.requestContact) return resolve(null);
    tg.requestContact((ok, res) => {
      const phone = res?.responseUnsafe?.contact?.phone_number;
      resolve(ok && phone ? (phone.startsWith('+') ? phone : '+' + phone) : null);
    });
  });
}
