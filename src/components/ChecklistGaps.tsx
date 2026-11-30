import { CLIENTS } from '../data/demo';
import { H } from '../lib/time';
import { KIND_TITLE, SLOTS, addDays, dateKey, findChecklist, fmtDate, missedTasks, slotEnd } from '../lib/checklists';
import type { ChecklistKind } from '../types';
import { useApp } from '../app/AppState';
import { useData } from '../store/CareDataContext';

interface Row { client: string; kind: ChecklistKind; date: string; slot: string; missing: boolean; text: string }

/** Manager's view: handover sheets and cleaning schedules not signed, or with tasks not done, in the last 24 hours. */
export function ChecklistGaps() {
  const { go } = useApp();
  const db = useData();
  const now = Date.now();
  const today = dateKey(new Date(now));
  const rows: Row[] = [];
  let expected = 0, signed = 0;
  for (const c of CLIENTS)
    for (const kind of ['handover', 'cleaning'] as ChecklistKind[])
      for (const date of [addDays(today, -1), today])
        for (const s of SLOTS[kind]) {
          const end = slotEnd(s, date);
          if (end > now || end <= now - 24 * H) continue;
          expected++;
          const x = findChecklist(db.checklists, kind, c.id, date, s.id);
          if (!x) rows.push({ client: c.id, kind, date, slot: s.label, missing: true, text: 'Not signed' });
          else {
            signed++;
            missedTasks(x).forEach((t) => rows.push({ client: c.id, kind, date, slot: s.label, missing: false, text: `✗ ${t.label}${x.comments[t.id] ? ' – ' + x.comments[t.id] : ''} (${x.staff})` }));
          }
        }
  rows.sort((a, b) => Number(b.missing) - Number(a.missing));
  const open = (r: Row) => go('client', { client: r.client, tab: 'checks', ck: r.kind, ckDate: r.date });
  return (
    <>
      <h2>Flat checklists · last 24 hours</h2>
      <div className="stats">
        <div className="stat"><b style={{ color: signed < expected ? 'var(--warn)' : 'var(--ok)' }}>{signed}/{expected}</b><span className="small muted">Shift sheets signed</span></div>
        <div className="stat"><b style={{ color: rows.some((r) => !r.missing) ? 'var(--bad)' : 'var(--ok)' }}>{rows.filter((r) => !r.missing).length}</b><span className="small muted">Tasks marked not done</span></div>
      </div>
      {rows.length ? (
        <div className="card" style={{ marginTop: 10 }}>
          {rows.map((r, i) => {
            const c = CLIENTS.find((x) => x.id === r.client)!;
            return (
              <div key={i} className="flat" style={{ cursor: 'pointer' }} onClick={() => open(r)}>
                <div className="grow">
                  <b>{c.flat}</b> – {c.name}
                  <div className="small muted">{KIND_TITLE[r.kind]} · {fmtDate(r.date)} · {r.slot}</div>
                  <div className="small">{r.text}</div>
                </div>
                <span className={`pill ${r.missing ? 'warn' : 'bad'}`}>{r.missing ? 'Missing' : 'Not done'}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty">Every shift signed with all tasks done. ✓</div>
      )}
    </>
  );
}
