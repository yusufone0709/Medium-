import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { BRAND, isTelegram, tg } from '../lib/telegram';

/** Telegram'ning tizim "Orqaga" tugmasini ko'rsatadi */
export function useBackButton(enabled = true) {
  const navigate = useNavigate();
  useEffect(() => {
    const app = tg;
    if (!app || !enabled) return;
    const back = () => (window.history.length > 1 ? navigate(-1) : navigate('/'));
    app.BackButton.show();
    app.BackButton.onClick(back);
    return () => {
      app.BackButton.offClick(back);
      app.BackButton.hide();
    };
  }, [enabled, navigate]);
}

interface MainButtonProps {
  text: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}

/**
 * Asosiy harakat tugmasi. Telegram ichida — Telegram'ning pastki katta tugmasi (MainButton),
 * oddiy brauzerda — sahifa pastidagi o'zimizning tugma.
 */
export function MainButton({ text, onClick, disabled, loading }: MainButtonProps) {
  const cb = useRef(onClick);
  cb.current = onClick;

  useEffect(() => {
    const app = tg;
    if (!app) return;
    const handler = () => cb.current();
    app.MainButton.onClick(handler);
    return () => {
      app.MainButton.offClick(handler);
      app.MainButton.hideProgress();
      app.MainButton.hide();
    };
  }, []);

  useEffect(() => {
    if (!tg) return;
    tg.MainButton.setParams({
      text: text.toUpperCase(),
      color: disabled ? '#C4B8B5' : BRAND,
      text_color: '#FFFFFF',
      is_active: !disabled && !loading,
      is_visible: true,
    });
    if (loading) tg.MainButton.showProgress(false);
    else tg.MainButton.hideProgress();
  }, [text, disabled, loading]);

  if (isTelegram) return null;
  return (
    <div className="sticky z-20 border-t border-line bg-white px-4 pt-3 pb-safe" style={{ bottom: 'var(--nav-h, 0px)' }}>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        className="flex h-13 w-full items-center justify-center rounded-md bg-brand text-[13px] font-semibold tracking-[0.14em] text-white uppercase transition active:bg-brand-dark disabled:bg-faint"
      >
        {loading ? '…' : text}
      </button>
    </div>
  );
}
