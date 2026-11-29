import type { ReactNode } from 'react';
import { useApp } from '../app/AppState';

/** Bottom sheet. Tap the dark background or ✕ to close. */
export function Sheet({ title, children }: { title: string; children: ReactNode }) {
  const { closeSheet } = useApp();
  return (
    <div className="sheet-bg" onClick={(e) => e.target === e.currentTarget && closeSheet()}>
      <div className="sheet">
        <div className="sheet-head">
          <h1 style={{ fontSize: 20 }}>{title}</h1>
          <button className="x" onClick={closeSheet}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
