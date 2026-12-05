import { ChevronRight, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { admin } from '../../data/admin';
import { Spinner } from '../../components/ui';
import { formatDate } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';
import { Card, money, STATUS_UZ } from './ui';

const FILTERS = [
  { key: 'active', label: 'Faol' },
  { key: 'new', label: 'Yangi' },
  { key: 'all', label: 'Hammasi' },
  { key: 'cancelled', label: 'Bekor' },
];

export default function AdminOrders() {
  const [filter, setFilter] = useState('active');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const stats = useAsync(admin.stats, []);
  const q = filter === 'active' ? { active: '1' } : filter === 'all' ? {} : { status: filter };
  const list = useAsync(() => admin.orders({ ...q, search, page }), [filter, search, page]);

  const tiles = [
    { label: 'Yangi', value: stats.data?.newOrders },
    { label: 'Bugun', value: stats.data && `${stats.data.todayOrders} ta` },
    { label: 'Bugungi tushum', value: stats.data && money(stats.data.todayRevenue) },
    { label: 'Kam qolgan', value: stats.data?.lowStock, to: '/admin/stock' },
  ];

  return (
    <div className="px-3 pt-3.5">
      <div className="grid grid-cols-2 gap-2">
        {tiles.map((t) => {
          const body = (
            <>
              <span className="text-[11px] text-muted">{t.label}</span>
              <span className="text-lg font-semibold text-brand">{t.value ?? '—'}</span>
            </>
          );
          return t.to ? (
            <Link key={t.label} to={t.to} className="flex flex-col gap-1 rounded-md bg-white p-3">{body}</Link>
          ) : (
            <div key={t.label} className="flex flex-col gap-1 rounded-md bg-white p-3">{body}</div>
          );
        })}
      </div>

      <form
        className="mt-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setSearch(new FormData(e.currentTarget).get('q')?.toString() ?? '');
        }}
      >
        <label className="flex h-11 items-center gap-2 rounded-md bg-white px-3 text-muted">
          <Search size={17} />
          <input name="q" type="search" placeholder="№, ism yoki telefon" className="flex-1 bg-transparent text-sm text-ink outline-none" />
        </label>
      </form>

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => { setFilter(f.key); setPage(1); }}
            className={`h-9 flex-none rounded-full border px-4 text-[13px] font-medium ${filter === f.key ? 'border-brand bg-brand text-white' : 'border-line bg-white text-brand'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {list.loading && !list.data ? (
          <Spinner />
        ) : list.data?.items.length ? (
          list.data.items.map((o) => (
            <Link key={o.id} to={`/admin/orders/${o.id}`}>
              <Card className="flex items-center gap-3">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">№ {o.id}</span>
                    <span className={`rounded-sm border border-brand px-2 py-0.5 text-[11px] font-semibold ${o.status === 'new' ? 'bg-brand text-white' : 'text-brand'}`}>
                      {STATUS_UZ[o.status]}
                    </span>
                  </div>
                  <span className="truncate text-xs text-body">{o.customer.name} · {o.customer.phone}</span>
                  <span className="text-xs text-muted">
                    {o.delivery.type === 'bts' ? `BTS · ${o.delivery.region}` : 'Olib ketish'} · {formatDate(o.createdAt, 'uz')}
                  </span>
                  <span className="text-sm font-semibold text-brand">{money(o.total)}</span>
                </div>
                <ChevronRight size={18} className="flex-none text-muted" />
              </Card>
            </Link>
          ))
        ) : (
          <div className="py-10 text-center text-[13px] text-muted">Buyurtmalar yo‘q</div>
        )}
      </div>

      {list.data && list.data.pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4 text-[13px]">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="h-10 px-3 font-semibold text-brand disabled:text-faint">← Oldingi</button>
          <span className="text-muted">{page} / {list.data.pages}</span>
          <button disabled={page >= list.data.pages} onClick={() => setPage(page + 1)} className="h-10 px-3 font-semibold text-brand disabled:text-faint">Keyingi →</button>
        </div>
      )}
    </div>
  );
}
