import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { isTelegram } from '../lib/telegram';
import { useT } from '../i18n';
import { useBackButton } from './telegramButtons';

/** Ichki sahifalar sarlavhasi. Telegram'da "Orqaga" — tizim tugmasi, brauzerda — chapdagi strelka. */
export function PageHeader({ title, back = true, right }: { title: string; back?: boolean; right?: ReactNode }) {
  const navigate = useNavigate();
  const { t } = useT();
  useBackButton(back);
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-line bg-white px-2">
      {back && !isTelegram ? (
        <button aria-label={t('common.back')} onClick={() => navigate(-1)} className="flex size-11 items-center justify-center text-brand">
          <ChevronLeft size={22} strokeWidth={1.8} />
        </button>
      ) : (
        <span className="w-2" />
      )}
      <h1 className="flex-1 truncate text-[15px] font-semibold tracking-[0.16em] uppercase">{title}</h1>
      {right && <div className="pr-2">{right}</div>}
    </header>
  );
}
