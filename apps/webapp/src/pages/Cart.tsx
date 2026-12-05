import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { img } from '../data/api';
import { MainButton } from '../components/telegramButtons';
import { Empty, OutlineLink, Spinner } from '../components/ui';
import { useT } from '../i18n';
import { formatPrice } from '../lib/format';
import { haptic } from '../lib/telegram';
import { useCartView } from '../lib/useCartView';
import { useCart } from '../store/cart';

export default function Cart() {
  const { t, L, lang } = useT();
  const navigate = useNavigate();
  const { rows, total, count, loading } = useCartView();
  const { setQty, remove } = useCart();

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex h-14 items-center justify-between border-b border-line px-4">
        <h1 className="text-[15px] font-semibold tracking-[0.16em] uppercase">{t('cart.title')}</h1>
        {count > 0 && <span className="text-xs text-muted">{t('common.items', { n: count })}</span>}
      </header>

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <Empty
          icon={<ShoppingBag size={26} strokeWidth={1.6} />}
          title={t('cart.empty')}
          sub={t('cart.emptySub')}
          action={<OutlineLink to="/catalog">{t('cart.toCatalog')}</OutlineLink>}
        />
      ) : (
        <>
          <div className="px-4">
            {rows.map((r) => {
              const key = { productId: r.productId, colorId: r.colorId, size: r.size };
              return (
                <div key={`${r.productId}|${r.colorId}|${r.size}`} className="flex gap-3.5 border-b border-line py-4">
                  <Link to={`/product/${r.productId}`} className="h-32 w-24 flex-none overflow-hidden rounded bg-soft">
                    <img src={img(r.item.image)} alt="" className="size-full object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-[13px] leading-snug">{L(r.product.name)}</span>
                      <button aria-label={t('cart.remove')} onClick={() => { haptic.tap(); remove(key); }} className="flex size-8 flex-none items-start justify-end text-muted">
                        <Trash2 size={18} strokeWidth={1.7} />
                      </button>
                    </div>
                    <span className="text-xs text-muted">{L(r.item.colorName)} · {r.size}</span>
                    <div className="flex-1" />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center rounded border border-line">
                        <button aria-label="−" onClick={() => { haptic.select(); setQty(key, r.qty - 1); }} className="flex size-9 items-center justify-center text-brand disabled:text-faint" disabled={r.qty <= 1}>
                          <Minus size={16} />
                        </button>
                        <span className="w-7 text-center text-[13px] font-semibold">{r.qty}</span>
                        <button aria-label="+" onClick={() => { haptic.select(); setQty(key, r.qty + 1); }} className="flex size-9 items-center justify-center text-brand disabled:text-faint" disabled={r.qty >= r.stock}>
                          <Plus size={16} />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-brand">{formatPrice(r.product.price * r.qty, lang)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex-1" />
          <div className="flex flex-col gap-2.5 px-4 pt-5 pb-4">
            <div className="flex justify-between text-[13px] text-muted"><span>{t('common.products')}</span><span>{formatPrice(total, lang)}</span></div>
            <div className="flex justify-between text-[13px] text-muted"><span>{t('cart.delivery')}</span><span>{t('cart.deliveryNext')}</span></div>
            <div className="flex justify-between pt-1 text-base font-semibold"><span>{t('common.total')}</span><span className="text-brand">{formatPrice(total, lang)}</span></div>
          </div>
          <MainButton text={t('cart.checkout')} onClick={() => navigate('/checkout')} />
        </>
      )}
    </div>
  );
}
