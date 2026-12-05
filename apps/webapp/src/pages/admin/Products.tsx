import { ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { admin } from '../../data/admin';
import { img } from '../../data/api';
import { Spinner } from '../../components/ui';
import { useAsync } from '../../lib/useAsync';
import { Card, money } from './ui';

export default function AdminProducts() {
  const { data, loading } = useAsync(admin.products, []);
  return (
    <div className="px-3 pt-3.5">
      <Link to="/admin/products/new" className="flex h-12 items-center justify-center gap-2 rounded-md bg-brand text-[13px] font-semibold tracking-wider text-white uppercase">
        <Plus size={18} /> Yangi mahsulot
      </Link>
      <div className="mt-3 flex flex-col gap-2">
        {loading && !data ? (
          <Spinner />
        ) : (
          data?.map((p) => {
            const total = Object.values(p.stock).reduce((a, b) => a + b, 0);
            return (
              <Link key={p.id} to={`/admin/products/${p.id}`}>
                <Card className={`flex items-center gap-3 ${p.isActive ? '' : 'opacity-60'}`}>
                  <img src={img(p.colors[0]?.images[0])} alt="" className="h-20 w-15 flex-none rounded bg-soft object-cover" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate text-[13px] font-medium">{p.name.uz}</span>
                    <span className="text-[13px] font-semibold text-brand">
                      {money(p.price)} {p.oldPrice && <span className="text-[11px] font-normal text-muted line-through">{money(p.oldPrice)}</span>}
                    </span>
                    <span className="text-xs text-muted">
                      Omborda: {total} dona · {p.colors.length} rang
                      {!p.isActive && ' · YASHIRIN'}
                    </span>
                  </div>
                  <ChevronRight size={18} className="flex-none text-muted" />
                </Card>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
