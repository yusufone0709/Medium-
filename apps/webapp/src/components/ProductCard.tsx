import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../data/types';
import { img } from '../data/api';
import { useT } from '../i18n';
import { haptic } from '../lib/telegram';
import { useFavorites } from '../store/favorites';
import { discountPercent, Price } from './Price';

export function ProductCard({ p }: { p: Product }) {
  const { L } = useT();
  const fav = useFavorites((s) => s.ids.includes(p.id));
  const toggle = useFavorites((s) => s.toggle);
  const off = discountPercent(p.price, p.oldPrice);
  return (
    <Link to={`/product/${p.id}`} className="flex flex-col gap-2">
      <div className="relative aspect-[3/4] overflow-hidden rounded bg-soft">
        <img src={img(p.colors[0]?.images[0])} alt={L(p.name)} loading="lazy" className="size-full object-cover" />
        {off > 0 && (
          <span className="absolute top-2 left-2 rounded-sm bg-brand px-1.5 py-1 text-[10px] font-semibold tracking-wide text-white">−{off}%</span>
        )}
        <button
          aria-label="♡"
          onClick={(e) => {
            e.preventDefault();
            haptic.tap();
            toggle(p.id);
          }}
          className="absolute top-1.5 right-1.5 flex size-8 items-center justify-center rounded-full bg-white text-brand"
        >
          <Heart size={16} strokeWidth={1.8} fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="text-[13px] leading-snug">{L(p.name)}</div>
      <Price price={p.price} oldPrice={p.oldPrice} />
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 px-4">
      {products.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  );
}
