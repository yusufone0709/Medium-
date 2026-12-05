import { ChevronRight, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategories } from '../data/api';
import { Spinner } from '../components/ui';
import { useT } from '../i18n';
import { useAsync } from '../lib/useAsync';

export default function Catalog() {
  const { t, L } = useT();
  const navigate = useNavigate();
  const cats = useAsync(getCategories, []);
  return (
    <div className="pb-6">
      <header className="px-4 pt-5 pb-3">
        <h1 className="text-[15px] font-semibold tracking-[0.16em] uppercase">{t('catalog.title')}</h1>
      </header>
      <form
        className="px-4 pb-2"
        onSubmit={(e) => {
          e.preventDefault();
          const q = new FormData(e.currentTarget).get('q')?.toString().trim();
          if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
        }}
      >
        <label className="flex h-11.5 items-center gap-2.5 rounded-md bg-soft px-3.5 text-muted">
          <Search size={18} strokeWidth={1.8} />
          <input name="q" type="search" placeholder={t('common.search')} className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
        </label>
      </form>
      {cats.loading ? (
        <Spinner />
      ) : (
        <ul className="px-4">
          {[{ id: 'new', name: { uz: 'Yangi kelganlar', ru: 'Новинки' } }, { id: 'sale', name: { uz: 'Chegirmalar', ru: 'Скидки' } }, ...cats.data!].map((c) => (
            <li key={c.id} className="border-b border-line">
              <Link to={`/catalog/${c.id}`} className="flex h-15 items-center justify-between text-[15px] font-medium">
                {L(c.name)}
                <ChevronRight size={18} strokeWidth={1.6} className="text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
