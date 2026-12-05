import { useState } from 'react';
import { admin, type AdminProduct } from '../../data/admin';
import { img } from '../../data/api';
import { Spinner } from '../../components/ui';
import { toast } from '../../components/Toast';
import { haptic } from '../../lib/telegram';
import { useAsync } from '../../lib/useAsync';
import { Btn, Card } from './ui';

function StockCard({ p }: { p: AdminProduct }) {
  const [stock, setStock] = useState(p.stock);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(stock) !== JSON.stringify(p.stock);

  const save = async () => {
    setSaving(true);
    try {
      const r = await admin.setStock(p.id, stock);
      p.stock = r.stock;
      setStock(r.stock);
      haptic.success();
      toast('Ombor yangilandi ✔');
    } catch {
      toast('Saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className={`flex flex-col gap-3 ${p.isActive ? '' : 'opacity-60'}`}>
      <div className="flex items-center gap-3">
        <img src={img(p.colors[0]?.images[0])} alt="" className="h-12 w-9 flex-none rounded bg-soft object-cover" />
        <span className="text-[13px] font-semibold">{p.name.uz}</span>
      </div>
      {p.colors.map((c) => (
        <div key={c.id} className="flex flex-col gap-1.5">
          <span className="flex items-center gap-2 text-xs text-body">
            <span className="size-3 rounded-full border border-line" style={{ background: c.hex }} /> {c.name.uz}
          </span>
          <div className="grid grid-cols-6 gap-1">
            {p.sizes.map((s) => {
              const k = `${c.id}|${s}`;
              const v = stock[k] ?? 0;
              return (
                <label key={k} className="flex flex-col items-center gap-0.5">
                  <span className="text-[10px] text-muted">{s}</span>
                  <input
                    inputMode="numeric"
                    value={String(v)}
                    onChange={(e) => setStock({ ...stock, [k]: Number(e.target.value.replace(/\D/g, '')) || 0 })}
                    className={`h-10 w-full rounded border text-center text-sm font-semibold outline-none focus:border-brand ${v <= 1 ? 'border-brand bg-soft' : 'border-line'}`}
                  />
                </label>
              );
            })}
          </div>
        </div>
      ))}
      {dirty && <Btn onClick={save} disabled={saving}>{saving ? 'Saqlanmoqda…' : 'Saqlash'}</Btn>}
    </Card>
  );
}

export default function AdminStock() {
  const { data, loading } = useAsync(admin.products, []);
  return (
    <div className="flex flex-col gap-2 px-3 pt-3.5">
      <p className="mx-1 text-xs leading-relaxed text-muted">Ramkasi to‘q bo‘lgan kataklar — 1 dona yoki tugagan. Raqamni o‘zgartiring va “Saqlash”ni bosing.</p>
      {loading && !data ? <Spinner /> : data?.map((p) => <StockCard key={p.id} p={p} />)}
    </div>
  );
}
