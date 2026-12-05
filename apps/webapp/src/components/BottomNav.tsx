import { Heart, Home, LayoutGrid, ShoppingBag, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useT } from '../i18n';
import { haptic } from '../lib/telegram';
import { useCartCount } from '../store/cart';

export function BottomNav() {
  const { t } = useT();
  const count = useCartCount();
  const items = [
    { to: '/', icon: Home, label: t('nav.home'), end: true },
    { to: '/catalog', icon: LayoutGrid, label: t('nav.catalog') },
    { to: '/cart', icon: ShoppingBag, label: t('nav.cart'), badge: count },
    { to: '/favorites', icon: Heart, label: t('nav.favorites') },
    { to: '/profile', icon: User, label: t('nav.profile') },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white px-1 pt-2 pb-safe">
      {items.map(({ to, icon: Icon, label, end, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => haptic.select()}
          className={({ isActive }) =>
            `relative flex flex-col items-center gap-1 text-[10px] ${isActive ? 'font-semibold text-brand' : 'font-medium text-muted'}`
          }
        >
          <Icon size={22} strokeWidth={1.7} />
          {!!badge && (
            <span className="absolute -top-1 left-[calc(50%+6px)] flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-semibold text-white">
              {badge}
            </span>
          )}
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
