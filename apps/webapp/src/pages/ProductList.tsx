import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { getCategories, getProducts, type SortKey } from '../data/api';
import { PageHeader } from '../components/PageHeader';
import { ProductGrid } from '../components/ProductCard';
import { Empty, Sheet, Spinner } from '../components/ui';
import { useT } from '../i18n';
import { useAsync } from '../lib/useAsync';

/** Kategoriya, "Yangi", "Chegirmalar" va qidiruv natijalari sahifasi */
export default function ProductList({ mode }: { mode: 'category' | 'search' }) {
  const { t, L } = useT();
  const { categoryId = '' } = useParams();
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const [sort, setSort] = useState<SortKey>('new');
  const [sortOpen, setSortOpen] = useState(false);
  const cats = useAsync(getCategories, []);

  const query =
    mode === 'search' ? { search: q } : categoryId === 'new' ? { isNew: true } : categoryId === 'sale' ? { sale: true } : { categoryId };
  const list = useAsync(() => getProducts({ ...query, sort }), [mode, categoryId, q, sort]);

  const title =
    mode === 'search'
      ? `«${q}»`
      : categoryId === 'new'
        ? t('home.newArrivals')
        : categoryId === 'sale'
          ? t('home.sale')
          : L(cats.data?.find((c) => c.id === categoryId)?.name ?? { uz: '', ru: '' });

  const sorts: SortKey[] = ['new', 'cheap', 'expensive'];
  return (
    <div className="pb-6">
      <PageHeader
        title={title}
        right={
          <button aria-label={t('catalog.sort')} onClick={() => setSortOpen(true)} className="flex size-10 items-center justify-center text-brand">
            <SlidersHorizontal size={19} strokeWidth={1.7} />
          </button>
        }
      />
      <div className="px-4 pt-3 pb-4 text-xs text-muted">{list.data && t('common.items', { n: list.data.length })}</div>
      {list.loading ? (
        <Spinner />
      ) : list.data!.length ? (
        <ProductGrid products={list.data!} />
      ) : (
        <Empty icon={<Search size={26} strokeWidth={1.6} />} title={mode === 'search' ? t('search.empty') : t('catalog.empty')} />
      )}
      <Sheet open={sortOpen} onClose={() => setSortOpen(false)} title={t('catalog.sort')}>
        {sorts.map((s) => (
          <button
            key={s}
            onClick={() => {
              setSort(s);
              setSortOpen(false);
            }}
            className={`flex h-13 w-full items-center justify-between border-b border-line text-left text-sm ${s === sort ? 'font-semibold text-brand' : ''}`}
          >
            {t(`sort.${s}`)}
            {s === sort && <span className="size-2 rounded-full bg-brand" />}
          </button>
        ))}
      </Sheet>
    </div>
  );
}
