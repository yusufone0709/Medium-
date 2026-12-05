import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getMe, getMyOrders, getShop } from '../data/api';
import { useLang, useT, type Lang } from '../i18n';
import { formatDate, formatPrice } from '../lib/format';
import { haptic, telegramUser } from '../lib/telegram';
import { useAsync } from '../lib/useAsync';
import { useCustomer } from '../store/customer';

export default function Profile() {
  const { t, L, lang } = useT();
  const setLang = useLang((s) => s.setLang);
  const user = telegramUser();
  const saved = useCustomer();
  const orders = useAsync(getMyOrders, []);
  const shop = useAsync(getShop, []).data;
  const me = useAsync(getMe, []).data;
  const name = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || saved.name || t('profile.guest');

  return (
    <div className="pb-8">
      <div className="flex items-center gap-4 border-b border-line px-4 pt-6 pb-5">
        <div className="flex size-14 items-center justify-center rounded-full bg-brand text-xl font-semibold text-white">{name[0]?.toUpperCase()}</div>
        <div className="flex flex-col gap-1">
          <span className="text-base font-semibold">{name}</span>
          <span className="text-xs text-muted">{saved.phone || (user?.username ? '@' + user.username : '')}</span>
        </div>
      </div>

      {me?.isAdmin && (
        <Link to="/admin" className="mx-4 mt-5 flex h-12 items-center justify-between rounded-md bg-brand px-4 text-[13px] font-semibold tracking-wider text-white uppercase">
          Admin panel
          <ChevronRight size={18} />
        </Link>
      )}

      <h2 className="px-4 pt-6 pb-2 text-xs font-semibold tracking-[0.18em] text-muted uppercase">{t('profile.orders')}</h2>
      <div className="px-4">
        {orders.data?.length ? (
          orders.data.map((o) => (
            <Link key={o.id} to={`/order/${o.id}`} className="flex items-center gap-3 border-b border-line py-3.5">
              <div className="flex flex-1 flex-col gap-1">
                <span className="text-sm font-semibold">{t('order.number', { n: o.id })}</span>
                <span className="text-xs text-muted">{formatDate(o.createdAt, lang)} · {formatPrice(o.total, lang)}</span>
              </div>
              <span className="rounded-sm border border-brand px-2 py-1 text-[11px] font-semibold text-brand">{t(`status.${o.status}`)}</span>
              <ChevronRight size={18} strokeWidth={1.6} className="text-muted" />
            </Link>
          ))
        ) : (
          <div className="py-4 text-[13px] text-muted">{t('profile.noOrders')}</div>
        )}
      </div>

      <h2 className="px-4 pt-6 pb-3 text-xs font-semibold tracking-[0.18em] text-muted uppercase">{t('profile.language')}</h2>
      <div className="mx-4 grid grid-cols-2 rounded-md border border-line p-1">
        {(['uz', 'ru'] as Lang[]).map((l) => (
          <button
            key={l}
            onClick={() => { haptic.select(); setLang(l); }}
            className={`h-10 rounded text-[13px] font-semibold ${lang === l ? 'bg-brand text-white' : 'text-brand'}`}
          >
            {l === 'uz' ? 'O‘zbekcha' : 'Русский'}
          </button>
        ))}
      </div>

      <h2 className="px-4 pt-7 pb-2 text-xs font-semibold tracking-[0.18em] text-muted uppercase">{t('profile.about')}</h2>
      <div className="flex flex-col gap-3 px-4 text-[13px] leading-relaxed">
        <p className="text-body">{t('profile.aboutText')}</p>
        {shop && (
          <>
            <div><span className="text-muted">{t('profile.address')}: </span>{L(shop.pickupPoint)}, {L(shop.address)}</div>
            <div><span className="text-muted">{t('profile.contact')}: </span>{shop.phone}</div>
          </>
        )}
      </div>
    </div>
  );
}
