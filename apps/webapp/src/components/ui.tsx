import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function SectionTitle({ title, to, linkText }: { title: string; to?: string; linkText?: string }) {
  return (
    <div className="flex items-baseline justify-between px-4 pt-6 pb-3.5">
      <h2 className="text-[15px] font-semibold tracking-[0.14em] uppercase">{title}</h2>
      {to && (
        <Link to={to} className="text-xs font-medium text-muted">
          {linkText}
        </Link>
      )}
    </div>
  );
}

export function Empty({ icon, title, sub, action }: { icon: ReactNode; title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-8 pt-24 pb-10 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-soft text-brand">{icon}</div>
      <div className="text-base font-semibold">{title}</div>
      {sub && <div className="text-[13px] leading-relaxed text-muted">{sub}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function OutlineLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="flex h-12 items-center justify-center rounded-md border border-brand px-6 text-[13px] font-semibold tracking-[0.12em] text-brand uppercase">
      {children}
    </Link>
  );
}

export function Spinner() {
  return <div className="mx-auto my-16 size-6 animate-spin rounded-full border-2 border-line border-t-brand" />;
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-ink/40" onClick={onClose}>
      <div className="max-h-[80vh] w-full overflow-y-auto rounded-t-xl bg-white px-4 pt-3 pb-safe" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <h3 className="mb-4 text-[15px] font-semibold tracking-[0.12em] uppercase">{title}</h3>
        {children}
      </div>
    </div>
  );
}
