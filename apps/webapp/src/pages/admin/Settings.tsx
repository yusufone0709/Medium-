import { useEffect, useState } from 'react';
import { admin } from '../../data/admin';
import { getShop } from '../../data/api';
import type { ShopInfo } from '../../data/types';
import { Spinner } from '../../components/ui';
import { toast } from '../../components/Toast';
import { Btn, Card, H2, Input, Label, LocInput } from './ui';

export default function AdminSettings() {
  const [s, setS] = useState<ShopInfo | null>(null);
  useEffect(() => {
    getShop().then(setS);
  }, []);
  if (!s) return <Spinner />;

  const save = async () => {
    try {
      setS(await admin.saveShop(s));
      toast('Saqlandi ✔');
    } catch {
      toast('Saqlab bo‘lmadi. Barcha maydonlarni tekshiring');
    }
  };

  return (
    <div className="px-3 pt-1">
      <H2>Do‘kon ma’lumotlari</H2>
      <Card className="flex flex-col gap-4">
        <LocInput label="Olib ketish joyi" value={s.pickupPoint} onChange={(pickupPoint) => setS({ ...s, pickupPoint })} />
        <LocInput label="Aniq manzil va mo‘ljal" value={s.address} onChange={(address) => setS({ ...s, address })} />
        <LocInput label="Ish vaqti" value={s.hours} onChange={(hours) => setS({ ...s, hours })} />
        <Label label="Aloqa telefoni">
          <Input value={s.phone} onChange={(e) => setS({ ...s, phone: e.target.value })} inputMode="tel" />
        </Label>
        <Btn onClick={save}>Saqlash</Btn>
      </Card>
      <p className="mx-1 mt-3 text-xs leading-relaxed text-muted">Bu ma’lumotlar mijozga “Profil” sahifasida va buyurtma berishda (olib ketish tanlanganda) ko‘rinadi.</p>
    </div>
  );
}
