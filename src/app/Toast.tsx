import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type ToastFn = (msg: string) => void;
const Ctx = createContext<ToastFn>(() => {});

/** Short message at the bottom of the screen, gone after 2.2 seconds. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([]);
  const toast = useCallback<ToastFn>((msg) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, msg }]);
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 2200);
  }, []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      {items.map((t) => (
        <div key={t.id} className="toast">{t.msg}</div>
      ))}
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
