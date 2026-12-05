import { Check, Package } from 'lucide-react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getOrder, img } from '../data/api';
import type { Order, OrderStatus } from '../data/types';
import { Logo } from '../components/Logo';
import { PageHeader } from '../components/PageHeader';
import { useBackButton } from '../components/telegramButtons';
import { Empty, OutlineLink, Spinner } from '../components/ui';
import { useT } from '../i18n';
import { formatDate, formatPrice } from '../lib/format';
import { useAsync } from '../lib/useAsync';

export function statusFlow(o: Pick<Order, 'delivery'>): OrderStatus[] {
  return o.delivery.type === 'bts'
    ? ['new', 'confirmed', 'preparing', 'shipped', 'delivered']
    : ['new', 'confirmed', 'preparing', 'ready', 'received'];
}

export default function OrderPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const isNew = params.get('new') === '1';
  const { t, L, lang } = useT();
  const { data: o, loading } = useAsync(() => getOrder(Number(id)), [id]);
  useBackButton(!isNew);

  if (loading) return <Spinner />;
  if (!o) return <Empty icon={<Package size={26} strokeWidth={1.6} />} title="404" />;

  const flow = statusFlow(o);
  const cur = flow.indexOf(o.status);
  const at = (s: OrderStatus) => o.history.find((h) => h.status === s)?.at;

  return (
    <div className="flex min-h-full flex-col">
      {isNew ? (
        <div className="flex flex-col items-center gap-2.5 bg-brand px-5 pt-7 pb-6.5 text-center text-white">
          <Logo variant="white" className="h-11" />
          <div className="mt-2.5 flex size-12 items-center justify-center rounded-full border-[1.5px] border-white">
            <Check size={22} strokeWidth={2} />
          </div>
          <h1 className="text-lg font-semibold">{t('success.title')}</h1>
          <div className="text-xs opacity-80">{t('order.number', { n: o.id })} · {formatDate(o.createdAt, lang)}</div>
          <div className="text-xs opacity-80">{t('success.sub')}</div>
        </div>
      ) : (
        <PageHeader title={t('order.number', { n: o.id })} />
      )}

      <section className="px-5 pt-6">
        <h2 className="mb-4.5 text-xs font-semibold tracking-[0.18em] text-muted uppercase">{t('order.status')}</h2>
        {o.status === 'cancelled' ? (
          <div className="rounded-md bg-soft p-4 text-sm font-semibold">{t('status.cancelled')}</div>
        ) : (
          flow.map((s, i) => (
            <div key={s} className="flex gap-3.5">
              <div className="flex w-5 flex-col items-center">
                <span className={`flex size-5 flex-none items-center justify-center rounded-full border-[1.5px] text-white ${i <= cur ? 'border-brand' : 'border-faint'} ${i < cur || (i === cur && i === flow.length - 1) ? 'bg-brand' : 'bg-white'}`}>
                  {(i < cur || (i === cur && i === flow.length - 1)) && <Check size={12} strokeWidth={3} />}
                </span>
                {i < flow.length - 1 && <span className={`min-h-7 w-[1.5px] flex-1 ${i < cur ? 'bg-brand' : 'bg-line'}`} />}
              </div>
              <div className="flex flex-col gap-0.5 pb-4.5">
                <span className={`text-sm ${i === cur ? 'font-semibold' : 'font-medium'} ${i <= cur ? 'text-ink' : 'text-faint'}`}>{t(`status.${s}`)}</span>
                {at(s) && <span className="text-xs text-muted">{formatDate(at(s)!, lang)}</span>}
              </div>
            </div>
          ))
        )}
      </section>

      {o.delivery.type === 'bts' && (
        <section className="mx-5 mt-2 flex flex-col gap-1 rounded-md bg-soft px-4 py-3.5">
          <span className="text-[11px] tracking-[0.08em] text-muted uppercase">{t('order.track')}</span>
          <span className="text-sm font-semibold">{o.delivery.trackNumber ?? t('order.trackPending')}</span>
        </section>
      )}

      <section className="flex flex-col gap-2.5 px-5 pt-5.5">
        <h2 className="text-xs font-semibold tracking-[0.18em] text-muted uppercase">{t('order.details')}</h2>
        {o.items.map((it, i) => (
          <div key={i} className="flex items-center gap-3">
            <img src={img(it.image)} alt="" className="h-16 w-12 flex-none rounded bg-soft object-cover" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[13px]">{L(it.name)}</span>
              <span className="text-xs text-muted">{L(it.colorName)} · {it.size} · ×{it.qty}</span>
            </div>
            <span className="text-[13px] font-semibold">{formatPrice(it.price * it.qty, lang)}</span>
          </div>
        ))}
        <div className="mt-2 flex justify-between text-[13px]">
          <span className="text-muted">{t('order.receive')}</span>
          <span className="text-right">{o.delivery.type === 'bts' ? `BTS · ${o.delivery.region}` : t('checkout.pickupSub')}</span>
        </div>
        <div className="flex justify-between text-[13px]">
          <span className="text-muted">{t('order.payment')}</span>
          <span>{t('checkout.payOnReceive')}</span>
        </div>
        <div className="flex justify-between pt-1 text-[15px] font-semibold">
          <span>{t('common.total')}</span>
          <span className="text-brand">{formatPrice(o.total, lang)}</span>
        </div>
      </section>

      <div className="flex-1" />
      <div className="flex flex-col gap-2 px-5 pt-6 pb-6">
        <div className="text-center text-[11px] leading-normal text-muted">{t('order.notify')}</div>
        {isNew && <OutlineLink to="/">{t('success.continue')}</OutlineLink>}
      </div>
    </div>
  );
}
