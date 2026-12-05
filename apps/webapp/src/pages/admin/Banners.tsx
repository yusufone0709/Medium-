import { useState } from 'react';
import { admin, type AdminBanner } from '../../data/admin';
import { Spinner } from '../../components/ui';
import { toast } from '../../components/Toast';
import { useAsync } from '../../lib/useAsync';
import { Btn, Card, H2, ImagesInput, Label, LocInput, Toggle, inputCls } from './ui';

type Draft = Omit<AdminBanner, 'id'> & { id?: number };
const blank = (): Draft => ({
  image: '', kicker: { uz: '', ru: '' }, title: { uz: '', ru: '' }, subtitle: { uz: '', ru: '' }, to: '/catalog/new', sort: 0, isActive: true,
});

function BannerForm({ initial, links, onDone }: { initial: Draft; links: { to: string; label: string }[]; onDone: () => void }) {
  const [b, setB] = useState(initial);
  const [saving, setSaving] = useState(false);
  const upd = (p: Partial<Draft>) => setB({ ...b, ...p });

  const save = async () => {
    if (!b.image) return toast('Rasm yuklang');
    if (!b.title.uz.trim() || !b.title.ru.trim()) return toast('Sarlavhani ikki tilda kiriting');
    setSaving(true);
    try {
      const { id, ...body } = b;
      if (id) await admin.updateBanner(id, body);
      else await admin.createBanner(body);
      toast('Saqlandi ✔');
      onDone();
    } catch {
      toast('Saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="flex flex-col gap-3.5">
      <Label label="Rasm (tik, 3:4 nisbatda yaxshi ko‘rinadi)">
        <ImagesInput value={b.image ? [b.image] : []} onChange={(v) => upd({ image: v[v.length - 1] ?? '' })} max={1} />
      </Label>
      <LocInput label="Kichik yozuv (masalan: Yangi kolleksiya)" value={b.kicker} onChange={(kicker) => upd({ kicker })} />
      <LocInput label="Sarlavha" value={b.title} onChange={(title) => upd({ title })} />
      <LocInput label="Qisqa matn" value={b.subtitle} onChange={(subtitle) => upd({ subtitle })} />
      <Label label="Bosilganda qayerga o‘tsin">
        <select value={b.to} onChange={(e) => upd({ to: e.target.value })} className={inputCls}>
          {links.map((l) => <option key={l.to} value={l.to}>{l.label}</option>)}
        </select>
      </Label>
      <Label label="Tartib raqami (kichigi birinchi)">
        <input inputMode="numeric" value={String(b.sort)} onChange={(e) => upd({ sort: Number(e.target.value.replace(/\D/g, '')) || 0 })} className={inputCls} />
      </Label>
      <Toggle label="Ko‘rsatilsin" checked={b.isActive} onChange={(isActive) => upd({ isActive })} />
      <div className="flex gap-2">
        <Btn onClick={save} disabled={saving} className="flex-1">Saqlash</Btn>
        {b.id && (
          <Btn variant="ghost" onClick={async () => { await admin.deleteBanner(b.id!); onDone(); }}>O‘chirish</Btn>
        )}
      </div>
    </Card>
  );
}

export default function AdminBanners() {
  const { data, loading, reload } = useAsync(admin.banners, []);
  const cats = useAsync(admin.categories, []);
  const [adding, setAdding] = useState(false);
  const links = [
    { to: '/catalog/new', label: 'Yangi kelganlar' },
    { to: '/catalog/sale', label: 'Chegirmalar' },
    ...(cats.data ?? []).map((c) => ({ to: `/catalog/${c.id}`, label: `Kategoriya: ${c.name.uz}` })),
  ];
  return (
    <div className="px-3 pt-1">
      <H2>Bosh sahifa bannerlari</H2>
      <div className="flex flex-col gap-3">
        {loading && !data ? <Spinner /> : data?.map((b) => <BannerForm key={b.id + b.image} initial={b} links={links} onDone={reload} />)}
        {adding ? (
          <BannerForm initial={{ ...blank(), sort: data?.length ?? 0 }} links={links} onDone={() => { setAdding(false); reload(); }} />
        ) : (
          <Btn variant="outline" onClick={() => setAdding(true)}>+ Yangi banner</Btn>
        )}
      </div>
    </div>
  );
}
