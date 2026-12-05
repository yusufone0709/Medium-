import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { admin, type AdminCategory } from '../../data/admin';
import { ApiError } from '../../data/api';
import { Spinner } from '../../components/ui';
import { toast } from '../../components/Toast';
import { useAsync } from '../../lib/useAsync';
import type { Localized } from '../../i18n';
import { Btn, Card, H2, ImagesInput, LocInput, Toggle } from './ui';

function CategoryCard({ c, onChange, onMove }: { c: AdminCategory; onChange: () => void; onMove: (dir: -1 | 1) => void }) {
  const [name, setName] = useState<Localized>(c.name);
  const [image, setImage] = useState(c.image ? [c.image] : []);
  const [active, setActive] = useState(c.isActive);
  const dirty = JSON.stringify([name, image, active]) !== JSON.stringify([c.name, c.image ? [c.image] : [], c.isActive]);

  const save = async () => {
    await admin.updateCategory(c.id, { name, image: image[0] ?? null, isActive: active });
    toast('Saqlandi ✔');
    onChange();
  };
  const remove = async () => {
    try {
      await admin.deleteCategory(c.id);
      onChange();
    } catch (e) {
      toast(e instanceof ApiError && e.code === 'HAS_PRODUCTS' ? 'Avval bu kategoriyadagi mahsulotlarni boshqa kategoriyaga o‘tkazing' : 'O‘chirib bo‘lmadi');
    }
  };

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">{c.productCount} ta mahsulot</span>
        <div className="flex">
          <button aria-label="Yuqoriga" onClick={() => onMove(-1)} className="flex size-9 items-center justify-center text-brand"><ArrowUp size={16} /></button>
          <button aria-label="Pastga" onClick={() => onMove(1)} className="flex size-9 items-center justify-center text-brand"><ArrowDown size={16} /></button>
          <button aria-label="O‘chirish" onClick={remove} className="flex size-9 items-center justify-center text-muted"><Trash2 size={16} /></button>
        </div>
      </div>
      <LocInput label="Nomi" value={name} onChange={setName} />
      <ImagesInput value={image} onChange={(v) => setImage(v.slice(-1))} max={1} />
      <Toggle label="Mijozlarga ko‘rinadi" checked={active} onChange={setActive} />
      {dirty && <Btn onClick={save}>Saqlash</Btn>}
    </Card>
  );
}

export default function AdminCategories() {
  const { data, loading, reload } = useAsync(admin.categories, []);
  const [name, setName] = useState<Localized>({ uz: '', ru: '' });

  const add = async () => {
    if (!name.uz.trim() || !name.ru.trim()) return toast('Nomini ikki tilda kiriting');
    await admin.createCategory({ name });
    setName({ uz: '', ru: '' });
    reload();
  };

  const move = async (i: number, dir: -1 | 1) => {
    if (!data) return;
    const list = [...data];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    await Promise.all(list.map((c, k) => (c.sort !== k ? admin.updateCategory(c.id, { name: c.name, image: c.image ?? null, sort: k }) : null)));
    reload();
  };

  return (
    <div className="px-3 pt-1">
      <H2>Yangi kategoriya</H2>
      <Card className="flex flex-col gap-3">
        <LocInput label="Nomi" value={name} onChange={setName} />
        <Btn onClick={add}>Qo‘shish</Btn>
      </Card>
      <H2>Kategoriyalar (tartib bo‘yicha)</H2>
      <div className="flex flex-col gap-2">
        {loading && !data ? <Spinner /> : data?.map((c, i) => <CategoryCard key={c.id + c.sort} c={c} onChange={reload} onMove={(d) => move(i, d)} />)}
      </div>
    </div>
  );
}
