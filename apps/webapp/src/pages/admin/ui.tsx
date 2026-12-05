import { ImagePlus, Loader2, X } from 'lucide-react';
import { useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { admin } from '../../data/admin';
import { img } from '../../data/api';
import type { OrderStatus } from '../../data/types';
import type { Localized } from '../../i18n';
import { Logo } from '../../components/Logo';
import { useBackButton } from '../../components/telegramButtons';
import { toast } from '../../components/Toast';

export const STATUS_UZ: Record<OrderStatus, string> = {
  new: 'Yangi', confirmed: 'Tasdiqlandi', preparing: 'Tayyorlanmoqda', shipped: 'BTS’ga topshirildi',
  ready: 'Olib ketishga tayyor', delivered: 'Yetkazildi', received: 'Topshirildi', cancelled: 'Bekor qilindi',
};

export const money = (n: number) => `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`;

const TABS = [
  { to: '/admin', label: 'Buyurtmalar', end: true },
  { to: '/admin/products', label: 'Mahsulotlar' },
  { to: '/admin/stock', label: 'Ombor' },
  { to: '/admin/categories', label: 'Kategoriyalar' },
  { to: '/admin/banners', label: 'Bannerlar' },
  { to: '/admin/settings', label: 'Sozlamalar' },
];

export function AdminLayout() {
  useBackButton();
  return (
    <div className="flex min-h-dvh flex-col bg-soft">
      <header className="sticky top-0 z-20 bg-brand px-4 pt-4 text-white">
        <div className="flex items-center justify-between">
          <Logo variant="white" className="h-8" />
          <span className="rounded-sm border border-white/50 px-2 py-1 text-[11px] font-semibold tracking-[0.2em]">ADMIN</span>
        </div>
        <nav className="no-scrollbar -mx-1 mt-3 flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) => `flex h-11 flex-none items-center border-b-2 px-3 text-[13px] font-semibold ${isActive ? 'border-white' : 'border-transparent opacity-60'}`}
            >
              {t.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <div className="flex-1 pb-10">
        <Outlet />
      </div>
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-md bg-white p-3.5 ${className}`}>{children}</div>;
}

export function H2({ children }: { children: ReactNode }) {
  return <h2 className="mx-1 mt-5 mb-2.5 text-xs font-semibold tracking-[0.18em] text-muted uppercase">{children}</h2>;
}

export function Label({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs text-body">
      {label}
      {children}
      {hint && <span className="text-[11px] text-muted">{hint}</span>}
    </label>
  );
}

export const inputCls = 'h-11 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-brand';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ''}`} />;
}

/** O'zbekcha + ruscha matn maydoni */
export function LocInput({ label, value, onChange, multiline }: { label: string; value: Localized; onChange: (v: Localized) => void; multiline?: boolean }) {
  const cls = multiline ? 'min-h-20 w-full resize-y rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand' : inputCls;
  return (
    <div className="flex flex-col gap-1.5 text-xs text-body">
      {label}
      {(['uz', 'ru'] as const).map((l) => (
        <div key={l} className="flex items-start gap-2">
          <span className="mt-3 w-6 flex-none text-[11px] font-semibold text-muted uppercase">{l}</span>
          {multiline ? (
            <textarea value={value[l]} onChange={(e) => onChange({ ...value, [l]: e.target.value })} className={cls} />
          ) : (
            <input value={value[l]} onChange={(e) => onChange({ ...value, [l]: e.target.value })} className={cls} />
          )}
        </div>
      ))}
    </div>
  );
}

export function Btn({ children, onClick, variant = 'primary', disabled, type = 'button', className = '' }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'outline' | 'ghost'; disabled?: boolean; type?: 'button' | 'submit'; className?: string;
}) {
  const v = variant === 'primary' ? 'bg-brand text-white active:bg-brand-dark disabled:bg-faint' : variant === 'outline' ? 'border border-brand text-brand bg-white disabled:opacity-50' : 'text-brand';
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`flex h-11 items-center justify-center gap-2 rounded-md px-4 text-[13px] font-semibold ${v} ${className}`}>
      {children}
    </button>
  );
}

/** Rasmlar ro'yxati: yuklash, o'chirish, birinchisini asosiy qilish */
export function ImagesInput({ value, onChange, max = 10 }: { value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const urls: string[] = [];
    try {
      for (const f of [...files].slice(0, max - value.length)) urls.push((await admin.upload(f)).url);
    } catch {
      toast('Rasm yuklanmadi. Boshqa rasm tanlang');
    }
    onChange([...value, ...urls]);
    setBusy(false);
    if (ref.current) ref.current.value = '';
  };
  return (
    <div className="flex flex-wrap gap-2">
      {value.map((src, i) => (
        <div key={src} className="relative h-24 w-18 overflow-hidden rounded bg-soft">
          <img src={img(src)} alt="" className="size-full object-cover" onClick={() => i > 0 && onChange([src, ...value.filter((x) => x !== src)])} />
          {i === 0 && <span className="absolute bottom-0 inset-x-0 bg-brand/80 text-center text-[9px] font-semibold text-white">ASOSIY</span>}
          <button aria-label="O‘chirish" onClick={() => onChange(value.filter((x) => x !== src))} className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-white text-brand">
            <X size={14} />
          </button>
        </div>
      ))}
      {value.length < max && (
        <button onClick={() => ref.current?.click()} disabled={busy} className="flex h-24 w-18 flex-col items-center justify-center gap-1 rounded border border-dashed border-brand text-[10px] font-semibold text-brand">
          {busy ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} strokeWidth={1.6} />}
          {busy ? '' : 'Rasm'}
        </button>
      )}
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex h-11 items-center justify-between gap-3 text-[13px]">
      {label}
      <span className={`flex h-6 w-11 items-center rounded-full p-0.5 transition ${checked ? 'bg-brand' : 'bg-line'}`}>
        <span className={`size-5 rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  );
}
