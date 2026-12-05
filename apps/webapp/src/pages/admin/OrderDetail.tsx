import { Phone, Send } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { admin } from '../../data/admin';
import { img } from '../../data/api';
import type { OrderStatus } from '../../data/types';
import { Spinner } from '../../components/ui';
import { toast } from '../../components/Toast';
import { formatDate } from '../../lib/format';
import { haptic } from '../../lib/telegram';
import { useAsync } from '../../lib/useAsync';
import { Btn, Card, H2, Input, money, STATUS_UZ } from './ui';

const ACTION: Partial<Record<OrderStatus, string>> = {
  confirmed: 'Tasdiqlash', preparing: 'Tayyorlanmoqda', shipped: 'BTS’ga topshirildi',
  ready: 'Olib ketishga tayyor', delivered: 'Yetkazildi', received: 'Topshirildi',
};

export default function AdminOrderDetail() {
  const { id = '' } = useParams();
  const { data: o, loading, reload } = useAsync(() => admin.order(Number(id)), [id]);
  const [track, setTrack] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (loading && !o) return <Spinner />;
  if (!o) return <div className="p-6 text-center text-muted">Buyurtma topilmadi</div>;

  const set = async (status: OrderStatus) => {
    setBusy(true);
    try {
      await admin.setStatus(o.id, status, status === 'shipped' ? track.trim() || undefined : undefined);
      haptic.success();
      toast(`Holat: ${STATUS_UZ[status]}`);
      setConfirmCancel(false);
      reload();
    } catch {
      haptic.error();
      toast('Holatni o‘zgartirib bo‘lmadi. Sahifani yangilang');
      reload();
    } finally {
      setBusy(false);
    }
  };

  const phoneDigits = o.customer.phone.replace(/\D/g, '');

  return (
    <div className="px-3 pt-3.5">
      <Card className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-base font-semibold">№ {o.id}</span>
          <span className="rounded-sm bg-brand px-2 py-1 text-[11px] font-semibold text-white">{STATUS_UZ[o.status]}</span>
        </div>
        <span className="text-xs text-muted">{formatDate(o.createdAt, 'uz')}</span>
      </Card>

      {(o.next.length > 0) && (
        <>
          <H2>Keyingi qadam</H2>
          <Card className="flex flex-col gap-2.5">
            {o.next.includes('shipped') && (
              <Input placeholder="BTS trek raqami (ixtiyoriy)" value={track} onChange={(e) => setTrack(e.target.value)} />
            )}
            {o.next.filter((s) => s !== 'cancelled').map((s) => (
              <Btn key={s} disabled={busy} onClick={() => set(s)}>{ACTION[s]}</Btn>
            ))}
            {o.next.includes('cancelled') &&
              (confirmCancel ? (
                <div className="grid grid-cols-2 gap-2">
                  <Btn variant="outline" disabled={busy} onClick={() => set('cancelled')}>Ha, bekor qilinsin</Btn>
                  <Btn variant="ghost" onClick={() => setConfirmCancel(false)}>Yo‘q</Btn>
                </div>
              ) : (
                <Btn variant="ghost" onClick={() => setConfirmCancel(true)}>Bekor qilish</Btn>
              ))}
          </Card>
        </>
      )}

      <H2>Mijoz</H2>
      <Card className="flex flex-col gap-2 text-[13px]">
        <span className="font-semibold">{o.customer.name}</span>
        <span>{o.customer.phone}</span>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <a href={`tel:+${phoneDigits}`} className="flex h-10 items-center justify-center gap-2 rounded-md border border-brand text-xs font-semibold text-brand">
            <Phone size={15} /> Qo‘ng‘iroq
          </a>
          <a
            href={o.user.username ? `https://t.me/${o.user.username}` : `tg://user?id=${o.user.telegramId}`}
            className="flex h-10 items-center justify-center gap-2 rounded-md border border-brand text-xs font-semibold text-brand"
          >
            <Send size={15} /> Telegram
          </a>
        </div>
      </Card>

      <H2>Qabul qilish va to‘lov</H2>
      <Card className="flex flex-col gap-1.5 text-[13px] leading-relaxed">
        {o.delivery.type === 'bts' ? (
          <>
            <span className="font-semibold">BTS pochta</span>
            <span>{o.delivery.region}, {o.delivery.district}</span>
            <span>{o.delivery.branch}</span>
            {o.delivery.trackNumber && <span>Trek: <b>{o.delivery.trackNumber}</b></span>}
          </>
        ) : (
          <span className="font-semibold">Olib ketish — MEDIUM Yunusobod</span>
        )}
        <span className="text-muted">To‘lov: qabul qilganda (naqd / karta)</span>
        {o.comment && <span className="mt-1 rounded bg-soft p-2">💬 {o.comment}</span>}
      </Card>

      <H2>Mahsulotlar</H2>
      <Card className="flex flex-col gap-3">
        {o.items.map((it, i) => (
          <div key={i} className="flex items-center gap-3">
            <img src={img(it.image)} alt="" className="h-16 w-12 flex-none rounded bg-soft object-cover" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[13px]">{it.name.uz}</span>
              <span className="text-xs text-muted">{it.colorName.uz} · {it.size} · ×{it.qty}</span>
            </div>
            <span className="text-[13px] font-semibold">{money(it.price * it.qty)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-line pt-3 text-[15px] font-semibold">
          <span>Jami</span>
          <span className="text-brand">{money(o.total)}</span>
        </div>
      </Card>

      <H2>Tarix</H2>
      <Card className="flex flex-col gap-2 text-[13px]">
        {o.history.map((h, i) => (
          <div key={i} className="flex justify-between gap-3">
            <span>{STATUS_UZ[h.status]}</span>
            <span className="text-muted">{formatDate(h.at, 'uz')}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}
