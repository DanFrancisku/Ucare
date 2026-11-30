import type { CSSProperties } from 'react';
import { useApp } from '../app/AppState';

/** Care note / Incident / Handover buttons for one person. */
export function QuickActions({ clientId, style }: { clientId: string; style?: CSSProperties }) {
  const { openSheet } = useApp();
  return (
    <div className="quick" style={style}>
      <button onClick={() => openSheet('note', clientId)}><span className="ic">📝</span>Care note</button>
      <button onClick={() => openSheet('incident', clientId)}><span className="ic">⚠️</span>Incident</button>
      <button onClick={() => openSheet('handover', clientId)}><span className="ic">🔄</span>Handover</button>
    </div>
  );
}
