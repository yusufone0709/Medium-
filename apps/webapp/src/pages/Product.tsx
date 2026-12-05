import { Heart, Minus, Plus, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProduct, img } from '../data/api';
import { clothingChart, shoeChart } from '../data/sizeCharts';
import { stockKey } from '../data/types';
import { useBackButton, MainButton } from '../components/telegramButtons';
import { discountPercent, Price } from '../components/Price';
import { Sheet, Spinner } from '../components/ui';
import { toast } from '../components/Toast';
import { useT } from '../i18n';
import { haptic, isTelegram, tg } from '../lib/telegram';
import { useAsync } from '../lib/useAsync';
import { useCart } from '../store/cart';
import { useFavorites } from '../store/favorites';
import { ChevronLeft } from 'lucide-react';

function Accordion({ title, children, open: initial = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="border-b border-line">
      <button onClick={() => setOpen(!open)} className="flex h-13 w-full items-center justify-between text-[13px] font-semibold tracking-[0.06em] uppercase">
        {title}
        {open ? <Minus size={16} className="text-muted" /> : <Plus size={16} className="text-muted" />}
      </button>
      {open && <div className="pb-4 text-[13px] leading-relaxed text-body">{children}</div>}
    </div>
  );
}

export default function ProductPage() {
  const { id = '' } = useParams();
  const { t, L, lang } = useT();
  const navigate = useNavigate();
  const { data: p, loading } = useAsync(() => getProduct(id), [id]);
  const [colorId, setColorId] = useState<string>();
  const [size, setSize] = useState<string>();
  const [slide, setSlide] = useState(0);
  const [chartOpen, setChartOpen] = useState(false);
  const fav = useFavorites((s) => s.ids.includes(id));
  const toggleFav = useFavorites((s) => s.toggle);
  const add = useCart((s) => s.add);
  useBackButton();

  useEffect(() => {
    if (p) setColorId(p.colors[0]?.id);
  }, [p]);

  if (loading || !p) return <Spinner />;
  const color = p.colors.find((c) => c.id === colorId) ?? p.colors[0];
  const qtyOf = (s: string) => p.stock[stockKey(color.id, s)] ?? 0;
  const soldOut = p.sizes.every((s) => qtyOf(s) === 0);
  const left = size ? qtyOf(size) : 0;
  const isShoes = p.categoryId === 'shoes';
  const chart = isShoes ? shoeChart : clothingChart;
  const off = discountPercent(p.price, p.oldPrice);

  const addToCart = () => {
    if (!size) {
      haptic.error();
      toast(t('product.chooseSize'));
      return;
    }
    add({ productId: p.id, colorId: color.id, size });
    haptic.success();
    toast(t('product.added'));
  };

  const share = () => {
    const url = window.location.href;
    if (navigator.share) navigator.share({ title: L(p.name), url }).catch(() => {});
    else if (tg) tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(L(p.name))}`);
  };

  return (
    <div className="pb-4">
      <div className="relative">
        <div
          className="no-scrollbar flex aspect-[3/4] snap-x snap-mandatory overflow-x-auto bg-soft"
          onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.offsetWidth))}
        >
          {color.images.map((src) => (
            <img key={src} src={img(src)} alt={L(p.name)} className="size-full flex-none snap-start object-cover" />
          ))}
        </div>
        {!isTelegram && (
          <button aria-label={t('common.back')} onClick={() => navigate(-1)} className="absolute top-3.5 left-3.5 flex size-10 items-center justify-center rounded-full bg-white text-brand">
            <ChevronLeft size={20} strokeWidth={1.8} />
          </button>
        )}
        <div className="absolute top-3.5 right-3.5 flex flex-col gap-2">
          <button aria-label="♡" onClick={() => { haptic.tap(); toggleFav(p.id); }} className="flex size-10 items-center justify-center rounded-full bg-white text-brand">
            <Heart size={20} strokeWidth={1.8} fill={fav ? 'currentColor' : 'none'} />
          </button>
          <button aria-label="Share" onClick={share} className="flex size-10 items-center justify-center rounded-full bg-white text-brand">
            <Share2 size={18} strokeWidth={1.8} />
          </button>
        </div>
        {off > 0 && <span className="absolute bottom-4 left-4 rounded-sm bg-brand px-2 py-1 text-[11px] font-semibold text-white">−{off}%</span>}
        {color.images.length > 1 && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
            {color.images.map((_, i) => (
              <span key={i} className={`h-0.75 rounded-sm ${i === slide ? 'w-4.5 bg-brand' : 'w-1.5 bg-white/80'}`} />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 px-4 pt-5">
        <h1 className="text-xl leading-snug font-semibold">{L(p.name)}</h1>
        <Price price={p.price} oldPrice={p.oldPrice} size="lg" />
      </div>

      {p.colors.length > 0 && (
        <div className="flex flex-col gap-3 px-4 pt-5.5">
          <div className="text-[13px] font-medium">
            {t('product.color')}: <span className="text-muted">{L(color.name)}</span>
          </div>
          <div className="flex gap-3">
            {p.colors.map((c) => (
              <button
                key={c.id}
                aria-label={L(c.name)}
                onClick={() => { haptic.select(); setColorId(c.id); setSize(undefined); setSlide(0); }}
                className={`flex size-10 rounded-full border-[1.5px] p-[3px] ${c.id === color.id ? 'border-brand' : 'border-transparent'}`}
              >
                <span className="flex-1 rounded-full border border-line" style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 px-4 pt-5.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[13px] font-medium">{t('product.size')}</span>
          <button onClick={() => setChartOpen(true)} className="text-xs text-brand underline">{t('product.sizeChart')}</button>
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {p.sizes.map((s) => {
            const none = qtyOf(s) === 0;
            const on = s === size;
            return (
              <button
                key={s}
                disabled={none}
                onClick={() => { haptic.select(); setSize(s); }}
                className={`h-11 rounded border text-[13px] font-semibold ${on ? 'border-brand bg-brand text-white' : none ? 'border-line text-faint line-through' : 'border-line text-ink'}`}
              >
                {s}
              </button>
            );
          })}
        </div>
        <div className="text-xs text-muted">
          {soldOut ? t('product.soldOut') : size && left <= 2 ? t('product.left', { n: left }) : p.sizes.some((s) => qtyOf(s) === 0) ? t('product.outOfStock') : ' '}
        </div>
      </div>

      <div className="mx-4 mt-4 border-t border-line">
        <Accordion title={t('product.description')} open>{L(p.description)}</Accordion>
        <Accordion title={t('product.composition')}>{L(p.composition)}</Accordion>
        <Accordion title={t('product.delivery')}>{t('product.deliveryText')}</Accordion>
      </div>

      <MainButton text={soldOut ? t('product.soldOut') : t('product.addToCart')} disabled={soldOut} onClick={addToCart} />

      <Sheet open={chartOpen} onClose={() => setChartOpen(false)} title={t('product.sizeChart')}>
        <table className="mb-4 w-full text-left text-[13px]">
          <thead>
            <tr className="text-muted">{chart.head[lang].map((h) => <th key={h} className="pb-2 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {chart.rows.map((r) => (
              <tr key={r[0]} className="border-t border-line">{r.map((c, i) => <td key={i} className={`py-2.5 ${i === 0 ? 'font-semibold' : ''}`}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </Sheet>
    </div>
  );
}
