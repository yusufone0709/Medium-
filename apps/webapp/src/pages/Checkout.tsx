import { useState, type ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ApiError, createOrder, getShop } from '../data/api';
import { REGIONS } from '../data/regions';
import type { DeliveryType } from '../data/types';
import { PageHeader } from '../components/PageHeader';
import { MainButton } from '../components/telegramButtons';
import { toast } from '../components/Toast';
import { useT } from '../i18n';
import { formatPrice } from '../lib/format';
import { haptic, isTelegram, requestPhone, telegramUser } from '../lib/telegram';
import { useCartView } from '../lib/useCartView';
import { useAsync } from '../lib/useAsync';
import { useCart } from '../store/cart';
import { useCustomer } from '../store/customer';

const inputCls = 'h-11.5 rounded-md border px-3.5 text-sm text-ink outline-none focus:border-brand bg-white';

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs text-body">
      {label}
      {children}
      {error && <span className="text-[11px] text-brand">{error}</span>}
    </label>
  );
}

/** +998 XX XXX XX XX ko'rinishiga keltiradi */
function formatPhone(v: string) {
  let d = v.replace(/\D/g, '');
  if (!d.startsWith('998')) d = '998' + d.replace(/^998?/, '');
  d = d.slice(0, 12);
  const p = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean);
  return '+' + p.join(' ');
}

export default function Checkout() {
  const { t, L, lang } = useT();
  const navigate = useNavigate();
  const { rows, total, count, orderLines, loading } = useCartView();
  const shop = useAsync(getShop, []).data;
  const clear = useCart((s) => s.clear);
  const saved = useCustomer();
  const tgUser = telegramUser();

  const [name, setName] = useState(saved.name || [tgUser?.first_name, tgUser?.last_name].filter(Boolean).join(' '));
  const [phone, setPhone] = useState(saved.phone || '+998 ');
  const [type, setType] = useState<DeliveryType>('bts');
  const [region, setRegion] = useState(saved.region);
  const [district, setDistrict] = useState(saved.district);
  const [branch, setBranch] = useState(saved.branch);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  if (!loading && rows.length === 0 && !sending) return <Navigate to="/cart" replace />;

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = t('checkout.errName');
    if (phone.replace(/\D/g, '').length !== 12) e.phone = t('checkout.errPhone');
    if (type === 'bts') {
      if (!region) e.region = t('checkout.errRegion');
      if (district.trim().length < 2) e.district = t('checkout.errDistrict');
      if (branch.trim().length < 3) e.branch = t('checkout.errBranch');
    }
    setErrors(e);
    return e;
  };

  const submit = async () => {
    const firstError = Object.values(validate())[0];
    if (firstError) {
      haptic.error();
      toast(firstError);
      return;
    }
    setSending(true);
    try {
      const order = await createOrder({
        customer: { name: name.trim(), phone },
        delivery: type === 'bts' ? { type, region, district: district.trim(), branch: branch.trim() } : { type },
        payment: 'on_receive',
        comment: comment.trim() || undefined,
        items: orderLines,
      });
      saved.save({ name: name.trim(), phone, region, district: district.trim(), branch: branch.trim() });
      clear();
      haptic.success();
      navigate(`/order/${order.id}?new=1`, { replace: true });
    } catch (e) {
      haptic.error();
      setSending(false);
      toast(
        e instanceof ApiError && e.code === 'OUT_OF_STOCK'
          ? t('checkout.errStock')
          : e instanceof ApiError && e.status === 401
            ? t('checkout.errTelegram')
            : t('checkout.errNetwork'),
      );
      if (e instanceof ApiError && e.code === 'OUT_OF_STOCK') navigate('/cart');
    }
  };

  const err = (k: string) => (errors[k] ? 'border-brand' : 'border-line');
  const card = (on: boolean) => `flex min-h-16 flex-col gap-1 rounded-md border-[1.5px] p-2.5 text-left ${on ? 'border-brand' : 'border-line'}`;

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader title={t('checkout.title')} />

      <section className="flex flex-col gap-3 px-4 pt-5">
        <h2 className="text-xs font-semibold tracking-[0.18em] text-muted uppercase">1 · {t('checkout.customer')}</h2>
        <Field label={t('checkout.name')} error={errors.name}>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={`${inputCls} ${err('name')}`} />
        </Field>
        <Field label={t('checkout.phone')} error={errors.phone}>
          <input value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} inputMode="tel" autoComplete="tel" className={`${inputCls} ${err('phone')}`} />
        </Field>
        {isTelegram && (
          <button
            type="button"
            onClick={async () => { const p = await requestPhone(); if (p) setPhone(formatPhone(p)); }}
            className="h-10 rounded-md border border-dashed border-brand text-xs font-semibold text-brand"
          >
            {t('checkout.sharePhone')}
          </button>
        )}
      </section>

      <section className="flex flex-col gap-3 px-4 pt-6.5">
        <h2 className="text-xs font-semibold tracking-[0.18em] text-muted uppercase">2 · {t('checkout.receive')}</h2>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { haptic.select(); setType('bts'); }} className={card(type === 'bts')}>
            <span className="text-[13px] font-semibold">{t('checkout.bts')}</span>
            <span className="text-[11px] text-muted">{t('checkout.btsSub')}</span>
          </button>
          <button type="button" onClick={() => { haptic.select(); setType('pickup'); }} className={card(type === 'pickup')}>
            <span className="text-[13px] font-semibold">{t('checkout.pickup')}</span>
            <span className="text-[11px] text-muted">{t('checkout.pickupSub')}</span>
          </button>
        </div>
        {type === 'bts' ? (
          <>
            <Field label={t('checkout.region')} error={errors.region}>
              <select value={region} onChange={(e) => setRegion(e.target.value)} className={`${inputCls} ${err('region')} px-2.5`}>
                <option value="">{t('checkout.chooseRegion')}</option>
                {REGIONS.map((r) => <option key={r.uz} value={r.uz}>{L(r)}</option>)}
              </select>
            </Field>
            <Field label={t('checkout.district')} error={errors.district}>
              <input value={district} onChange={(e) => setDistrict(e.target.value)} className={`${inputCls} ${err('district')}`} />
            </Field>
            <Field label={t('checkout.btsBranch')} error={errors.branch}>
              <input value={branch} onChange={(e) => setBranch(e.target.value)} placeholder={t('checkout.btsBranchPh')} className={`${inputCls} ${err('branch')} placeholder:text-faint`} />
            </Field>
            <div className="rounded-md bg-soft px-3 py-2.5 text-xs leading-normal text-muted">{t('checkout.btsNote')}</div>
          </>
        ) : (
          <div className="rounded-md bg-soft px-3.5 py-3 text-[13px] leading-relaxed">
            {shop && L(shop.pickupPoint)}
            <br />
            {shop && <span className="text-muted">{L(shop.address)} · {L(shop.hours)}</span>}
            <br />
            <span className="text-muted">{t('checkout.pickupNote')}</span>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-2.5 px-4 pt-6.5">
        <h2 className="text-xs font-semibold tracking-[0.18em] text-muted uppercase">3 · {t('checkout.payment')}</h2>
        <div className="flex items-center gap-3 rounded-md border-[1.5px] border-brand p-3.5">
          <span className="size-4.5 rounded-full border-[5px] border-brand" />
          <span className="text-[13px] font-medium">{t('checkout.payOnReceive')}</span>
        </div>
        <div className="flex items-center gap-3 rounded-md border border-line p-3.5 text-faint">
          <span className="size-4.5 rounded-full border-[1.5px] border-line" />
          <span className="flex-1 text-[13px]">{t('checkout.payOnline')}</span>
          <span className="text-[11px]">{t('checkout.soon')}</span>
        </div>
        <Field label={t('checkout.comment')}>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} className="resize-none rounded-md border border-line px-3.5 py-2.5 text-sm outline-none focus:border-brand" />
        </Field>
      </section>

      <div className="flex-1" />
      <div className="mt-5 flex flex-col gap-2 border-t border-line px-4 pt-4 pb-4">
        <div className="flex justify-between text-[13px] text-muted"><span>{t('common.products')} ({count})</span><span>{formatPrice(total, lang)}</span></div>
        <div className="flex justify-between text-base font-semibold"><span>{t('common.total')}</span><span className="text-brand">{formatPrice(total, lang)}</span></div>
      </div>
      <MainButton text={t('checkout.confirm')} onClick={submit} loading={sending} />
    </div>
  );
}
