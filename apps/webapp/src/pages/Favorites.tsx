import { Heart } from 'lucide-react';
import { getProducts } from '../data/api';
import { ProductGrid } from '../components/ProductCard';
import { Empty, OutlineLink, Spinner } from '../components/ui';
import { useT } from '../i18n';
import { useAsync } from '../lib/useAsync';
import { useFavorites } from '../store/favorites';

export default function Favorites() {
  const { t } = useT();
  const ids = useFavorites((s) => s.ids);
  const all = useAsync(() => getProducts({ ids }), [ids.join(',')]);
  const list = ids.map((id) => all.data?.find((p) => p.id === id)).filter((p) => !!p);
  return (
    <div className="pb-6">
      <header className="flex h-14 items-center border-b border-line px-4">
        <h1 className="text-[15px] font-semibold tracking-[0.16em] uppercase">{t('fav.title')}</h1>
      </header>
      {all.loading ? (
        <Spinner />
      ) : list.length ? (
        <div className="pt-4"><ProductGrid products={list} /></div>
      ) : (
        <Empty icon={<Heart size={26} strokeWidth={1.6} />} title={t('fav.empty')} sub={t('fav.emptySub')} action={<OutlineLink to="/catalog">{t('cart.toCatalog')}</OutlineLink>} />
      )}
    </div>
  );
}
