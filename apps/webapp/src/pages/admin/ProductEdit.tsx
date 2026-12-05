import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { admin, type ProductInput } from '../../data/admin';
import { ApiError } from '../../data/api';
import { Spinner } from '../../components/ui';
import { toast } from '../../components/Toast';
import { haptic } from '../../lib/telegram';
import { useAsync } from '../../lib/useAsync';
import { Btn, Card, H2, ImagesInput, Input, Label, LocInput, Toggle, inputCls } from './ui';

const PRESETS = [
  { label: 'Kiyim (M–4XL)', sizes: ['M', 'L', 'XL', '2XL', '3XL', '4XL'] },
  { label: 'Poyabzal (39–44)', sizes: ['39', '40', '41', '42', '43', '44'] },
];

const empty = (): ProductInput => ({
  name: { uz: '', ru: '' },
  description: { uz: '', ru: '' },
  composition: { uz: '', ru: '' },
  categoryId: '',
  price: 0,
  oldPrice: null,
  isNew: true,
  isActive: true,
  sizes: PRESETS[0].sizes,
  colors: [{ name: { uz: '', ru: '' }, hex: '#3F2320', images: [], stock: {} }],
});

const digits = (v: string) => Number(v.replace(/\D/g, '')) || 0;
const fmt = (n: number | null) => (n ? n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '');

export default function AdminProductEdit() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const cats = useAsync(admin.categories, []);
  const [p, setP] = useState<ProductInput | null>(isNew ? empty() : null);
  const [sizesText, setSizesText] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isNew) return;
    admin.product(id!).then((x) => {
      setP({
        name: x.name, description: x.description, composition: x.composition, categoryId: x.categoryId,
        price: x.price, oldPrice: x.oldPrice ?? null, isNew: !!x.isNew, isActive: x.isActive, sizes: x.sizes,
        colors: x.colors.map((c) => ({
          id: c.id, name: c.name, hex: c.hex, images: c.images,
          stock: Object.fromEntries(x.sizes.map((s) => [s, x.stock[`${c.id}|${s}`] ?? 0])),
        })),
      });
    });
  }, [id, isNew]);

  useEffect(() => {
    if (p) setSizesText(p.sizes.join(', '));
    // faqat yuklanganda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p === null]);

  if (!p) return <Spinner />;
  const upd = (patch: Partial<ProductInput>) => setP({ ...p, ...patch });
  const updColor = (i: number, patch: Partial<ProductInput['colors'][number]>) =>
    upd({ colors: p.colors.map((c, j) => (j === i ? { ...c, ...patch } : c)) });

  const applySizes = (sizes: string[]) => {
    upd({ sizes });
    setSizesText(sizes.join(', '));
  };

  const validate = () => {
    if (!p.name.uz.trim() || !p.name.ru.trim()) return 'Nomini ikki tilda kiriting';
    if (!p.categoryId) return 'Kategoriyani tanlang';
    if (p.price <= 0) return 'Narxni kiriting';
    if (p.oldPrice && p.oldPrice <= p.price) return 'Eski narx yangi narxdan katta bo‘lishi kerak';
    if (!p.sizes.length) return 'O‘lchamlarni kiriting';
    for (const c of p.colors) {
      if (!c.name.uz.trim() || !c.name.ru.trim()) return 'Rang nomini ikki tilda kiriting';
      if (!c.images.length) return `“${c.name.uz}” rangi uchun kamida bitta rasm yuklang`;
    }
    return null;
  };

  const save = async () => {
    const err = validate();
    if (err) {
      haptic.error();
      return toast(err);
    }
    setSaving(true);
    try {
      const body = { ...p, oldPrice: p.oldPrice || null };
      const saved = isNew ? await admin.createProduct(body) : await admin.updateProduct(id!, body);
      haptic.success();
      toast('Saqlandi ✔');
      if (isNew) navigate(`/admin/products/${saved.id}`, { replace: true });
    } catch (e) {
      haptic.error();
      toast(e instanceof ApiError && e.status === 400 ? 'Ma’lumotlarni tekshiring' : 'Saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    await admin.deleteProduct(id!);
    toast('Mahsulot o‘chirildi');
    navigate('/admin/products', { replace: true });
  };

  return (
    <div className="px-3 pt-1">
      <H2>{isNew ? 'Yangi mahsulot' : 'Mahsulotni tahrirlash'}</H2>
      <Card className="flex flex-col gap-4">
        <LocInput label="Nomi" value={p.name} onChange={(name) => upd({ name })} />
        <Label label="Kategoriya">
          <select value={p.categoryId} onChange={(e) => upd({ categoryId: e.target.value })} className={inputCls}>
            <option value="">Tanlang</option>
            {cats.data?.map((c) => <option key={c.id} value={c.id}>{c.name.uz}</option>)}
          </select>
        </Label>
        <div className="grid grid-cols-2 gap-3">
          <Label label="Narx, so‘m">
            <Input inputMode="numeric" value={fmt(p.price)} onChange={(e) => upd({ price: digits(e.target.value) })} />
          </Label>
          <Label label="Eski narx (chegirma)" hint="Chegirma bo‘lmasa bo‘sh qoldiring">
            <Input inputMode="numeric" value={fmt(p.oldPrice)} onChange={(e) => upd({ oldPrice: digits(e.target.value) || null })} />
          </Label>
        </div>
        <div className="flex flex-col">
          <Toggle label="“Yangi kelganlar”da ko‘rsatish" checked={p.isNew} onChange={(isNew) => upd({ isNew })} />
          <Toggle label="Mijozlarga ko‘rinadi (sotuvda)" checked={p.isActive} onChange={(isActive) => upd({ isActive })} />
        </div>
      </Card>

      <H2>Tavsif</H2>
      <Card className="flex flex-col gap-4">
        <LocInput label="Tavsif" multiline value={p.description} onChange={(description) => upd({ description })} />
        <LocInput label="Tarkib va parvarish" multiline value={p.composition} onChange={(composition) => upd({ composition })} />
      </Card>

      <H2>O‘lchamlar</H2>
      <Card className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((pr) => (
            <button key={pr.label} onClick={() => applySizes(pr.sizes)} className={`h-9 rounded-full border px-3 text-xs font-medium ${p.sizes.join() === pr.sizes.join() ? 'border-brand bg-brand text-white' : 'border-line text-brand'}`}>
              {pr.label}
            </button>
          ))}
        </div>
        <Label label="Yoki o‘zingiz yozing (vergul bilan)">
          <Input
            value={sizesText}
            onChange={(e) => setSizesText(e.target.value)}
            onBlur={() => applySizes([...new Set(sizesText.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean))])}
          />
        </Label>
      </Card>

      <H2>Ranglar, rasmlar va ombor</H2>
      <div className="flex flex-col gap-2">
        {p.colors.map((c, i) => (
          <Card key={i} className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold">Rang {i + 1}</span>
              {p.colors.length > 1 && (
                <button aria-label="Rangni o‘chirish" onClick={() => upd({ colors: p.colors.filter((_, j) => j !== i) })} className="flex size-9 items-center justify-center text-muted">
                  <Trash2 size={17} />
                </button>
              )}
            </div>
            <LocInput label="Rang nomi" value={c.name} onChange={(name) => updColor(i, { name })} />
            <Label label="Rang namunasi">
              <div className="flex items-center gap-3">
                <input type="color" value={c.hex} onChange={(e) => updColor(i, { hex: e.target.value.toUpperCase() })} className="h-11 w-16 rounded border border-line" />
                <span className="text-xs text-muted">{c.hex}</span>
              </div>
            </Label>
            <Label label="Rasmlar" hint="Birinchi rasm — asosiy. Rasmga bossangiz, u asosiy bo‘ladi.">
              <ImagesInput value={c.images} onChange={(images) => updColor(i, { images })} />
            </Label>
            <Label label="Ombordagi soni (dona)">
              <div className="grid grid-cols-3 gap-2">
                {p.sizes.map((s) => (
                  <div key={s} className="flex items-center gap-1.5">
                    <span className="w-8 text-right text-xs font-semibold">{s}</span>
                    <Input
                      inputMode="numeric"
                      value={String(c.stock[s] ?? 0)}
                      onChange={(e) => updColor(i, { stock: { ...c.stock, [s]: digits(e.target.value) } })}
                      className="h-10 px-2 text-center"
                    />
                  </div>
                ))}
              </div>
            </Label>
          </Card>
        ))}
        <Btn variant="outline" onClick={() => upd({ colors: [...p.colors, { name: { uz: '', ru: '' }, hex: '#000000', images: [], stock: {} }] })}>
          <Plus size={16} /> Rang qo‘shish
        </Btn>
      </div>

      <div className="sticky bottom-0 z-10 -mx-3 mt-5 border-t border-line bg-white px-3 pt-3 pb-safe">
        <Btn onClick={save} disabled={saving} className="w-full">{saving ? 'Saqlanmoqda…' : 'SAQLASH'}</Btn>
      </div>

      {!isNew && (
        <div className="mt-6 flex flex-col items-center gap-2">
          {confirmDelete ? (
            <>
              <span className="text-center text-xs text-muted">Mahsulot butunlay o‘chiriladi. Vaqtincha yashirish uchun “Mijozlarga ko‘rinadi”ni o‘chiring.</span>
              <div className="flex gap-2">
                <Btn variant="outline" onClick={remove}>Ha, o‘chirilsin</Btn>
                <Btn variant="ghost" onClick={() => setConfirmDelete(false)}>Yo‘q</Btn>
              </div>
            </>
          ) : (
            <Btn variant="ghost" onClick={() => setConfirmDelete(true)}>Mahsulotni o‘chirish</Btn>
          )}
        </div>
      )}
    </div>
  );
}
