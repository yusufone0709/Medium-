import { create } from 'zustand';

const useToastStore = create<{ msg: string | null; show: (m: string) => void }>((set) => {
  let timer: ReturnType<typeof setTimeout>;
  return {
    msg: null,
    show: (msg) => {
      clearTimeout(timer);
      set({ msg });
      timer = setTimeout(() => set({ msg: null }), 2200);
    },
  };
});

export const toast = (m: string) => useToastStore.getState().show(m);

export function Toaster() {
  const msg = useToastStore((s) => s.msg);
  if (!msg) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center px-4">
      <div className="rounded-md bg-brand px-4 py-3 text-[13px] font-medium text-white shadow-lg">{msg}</div>
    </div>
  );
}
