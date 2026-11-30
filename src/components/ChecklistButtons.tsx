import type { ChecklistKind } from '../types';
import { findChecklist, missedTasks, slotAt } from '../lib/checklists';
import { useApp } from '../app/AppState';
import { useData } from '../store/CareDataContext';

const BTN: [ChecklistKind, string, string][] = [
  ['handover', '📋', 'Handover sheet'],
  ['cleaning', '🧽', 'Cleaning schedule'],
];

/** Open this shift's handover sheet / cleaning schedule for a flat, showing if it is signed yet. */
export function ChecklistButtons({ clientId }: { clientId: string }) {
  const { openSheet } = useApp();
  const db = useData();
  return (
    <div className="ck-btns">
      {BTN.map(([kind, ic, label]) => {
        const { slot, date } = slotAt(kind);
        const done = findChecklist(db.checklists, kind, clientId, date, slot.id);
        const missed = done ? missedTasks(done).length : 0;
        return (
          <button key={kind} onClick={() => openSheet(`ck-${kind}`, clientId)}>
            <span className="ic">{ic}</span>
            {label}
            <div className="small muted" style={{ fontWeight: 600 }}>{slot.label}</div>
            {done ? (
              <span className={`pill ${missed ? 'warn' : 'ok'}`}>{missed ? `Signed · ${missed} not done` : 'Signed ✓'}</span>
            ) : (
              <span className="pill bad">To do</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
