import { Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getBanners, getCategories, getProducts, img } from '../data/api';
import { Logo } from '../components/Logo';
import { ProductGrid } from '../components/ProductCard';
import { discountPercent } from '../components/Price';
import { SectionTitle, Spinner } from '../components/ui';
import { useLang, useT } from '../i18n';
import { useAsync } from '../lib/useAsync';

export default function Home() {
  const { t, L, lang } = useT();
  const setLang = useLang((s) => s.setLang);
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);
  const cats = useAsync(getCategories, []);
  const banners = useAsync(getBanners, []).data ?? [];
  const fresh = useAsync(() => getProducts({ sort: 'new' }), []);
  const sale = useAsync(() => getProducts({ sale: true }), []);
  const maxOff = Math.max(0, ...(sale.data ?? []).map((p) => discountPercent(p.price, p.oldPrice)));

  return (
    <div className="pb-6">
      <header className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
        <button
          onClick={() => setLang(lang === 'uz' ? 'ru' : 'uz')}
          className="h-8 w-11 rounded border border-line text-xs font-semibold tracking-[0.08em] text-brand uppercase"
        >
          {lang}
        </button>
        <Logo className="h-10" />
        <span className="w-11" />
      </header>

      <form
        className="px-4 pb-3.5"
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

      <div
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 scroll-px-4"
        onScroll={(e) => {
          const el = e.currentTarget;
          setSlide(Math.round(el.scrollLeft / (el.firstElementChild as HTMLElement).offsetWidth));
        }}
      >
        {banners.map((b) => (
          <Link key={b.to} to={b.to} className="relative flex h-[440px] w-full flex-none snap-start flex-col justify-end overflow-hidden rounded-md bg-brand p-6 text-white">
            <img src={img(b.image)} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent from-45% to-ink/75" />
            <div className="relative flex flex-col gap-2.5">
              <div className="text-[11px] font-semibold tracking-[0.24em] uppercase">{L(b.kicker)}</div>
              <div className="text-[32px] leading-tight font-semibold tracking-wide uppercase">{L(b.title)}</div>
              <div className="text-[13px] leading-normal opacity-85">{L(b.subtitle)}</div>
              <span className="mt-2 flex h-11 self-start items-center rounded bg-white px-5.5 text-xs font-semibold tracking-[0.12em] text-brand uppercase">
                {t('common.view')}
              </span>
            </div>
          </Link>
        ))}
      </div>
      {banners.length > 1 && (
        <div className="flex justify-center gap-1.5 pt-3">
          {banners.map((_, i) => (
            <span key={i} className={`h-0.75 rounded-sm transition-all ${i === slide ? 'w-4.5 bg-brand' : 'w-1.5 bg-line'}`} />
          ))}
        </div>
      )}

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-4">
        {cats.data?.map((c) => (
          <Link key={c.id} to={`/catalog/${c.id}`} className="flex h-9.5 flex-none items-center rounded-full border border-line px-4 text-[13px] font-medium text-brand">
            {L(c.name)}
          </Link>
        ))}
      </div>

      <SectionTitle title={t('home.newArrivals')} to="/catalog/new" linkText={t('common.all')} />
      {fresh.loading ? <Spinner /> : <ProductGrid products={fresh.data!.slice(0, 4)} />}

      {maxOff > 0 && (
        <Link to="/catalog/sale" className="mx-4 mt-7 flex items-center justify-between gap-3 rounded-md border border-brand px-5 py-5.5">
          <div className="flex flex-col gap-1.5">
            <div className="text-[11px] font-semibold tracking-[0.22em] text-muted uppercase">{t('home.sale')}</div>
            <div className="text-[22px] font-semibold text-brand">{t('home.saleUpTo', { n: maxOff })}</div>
            <div className="text-xs text-muted">{t('home.saleSub')}</div>
          </div>
          <span className="flex h-11 items-center rounded bg-brand px-4.5 text-xs font-semibold tracking-widest text-white uppercase">{t('common.view')}</span>
        </Link>
      )}
    </div>
  );
}
