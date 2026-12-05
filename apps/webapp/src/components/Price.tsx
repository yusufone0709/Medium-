import { useT } from '../i18n';
import { formatPrice } from '../lib/format';

export function Price({ price, oldPrice, size = 'md' }: { price: number; oldPrice?: number; size?: 'md' | 'lg' }) {
  const { lang } = useT();
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-semibold text-brand ${size === 'lg' ? 'text-xl' : 'text-sm'}`}>{formatPrice(price, lang)}</span>
      {oldPrice && <span className={`text-muted line-through ${size === 'lg' ? 'text-[13px]' : 'text-[11px]'}`}>{formatPrice(oldPrice, lang)}</span>}
    </div>
  );
}

export function discountPercent(price: number, oldPrice?: number) {
  return oldPrice ? Math.round((1 - price / oldPrice) * 100) : 0;
}
