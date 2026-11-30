import type { CareNote } from '../types';
import { getClient, getUnit } from '../data/demo';
import { fmtDay, fmtT } from '../lib/time';
import { noteColor } from './badges';

export function NoteCard({ note: n, showClient = true }: { note: CareNote; showClient?: boolean }) {
  const c = getClient(n.client);
  return (
    <div className="card note" style={noteColor(getUnit(c.unit).color)}>
      <div className="meta">
        {showClient && (
          <>
            <b style={{ color: 'var(--ink)' }}>{c.name}</b> ·{' '}
          </>
        )}
        {n.shift} shift · {fmtDay(n.time)} {fmtT(n.time)} {n.mood}
      </div>
      <div className="text">{n.text}</div>
      <div className="lock">
        ✍️ {n.staff} · 🔒 Locked record{n.family ? ' · 👪 Shared with family' : ''}
      </div>
    </div>
  );
}
