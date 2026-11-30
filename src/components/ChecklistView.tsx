import type { Checklist, ChecklistKind } from '../types';
import { Chips } from './Chips';
import { firstName } from '../lib/time';
import {
  HANDOVER_SLOTS, HANDOVER_TASKS, KIND_TITLE, SLOTS, WEEK_DAYS, addDays, dateKey, findChecklist, fmtDate, markSymbol, slotAt, slotEnd, weekStart,
} from '../lib/checklists';
import { useApp } from '../app/AppState';
import { useData } from '../store/CareDataContext';

const KINDS: Record<string, ChecklistKind> = { 'Handover sheet': 'handover', 'Cleaning schedule': 'cleaning' };
const LABEL = Object.fromEntries(Object.entries(KINDS).map(([l, k]) => [k, l])) as Record<ChecklistKind, string>;
const cls = (m?: string) => (m === 'yes' ? 'y' : m === 'no' ? 'n' : m === 'na' ? 'na' : '');
const sig = (c?: Checklist) => (c ? firstName(c.staff) : '');

/** A flat's handover sheet (one day) or cleaning schedule (one week), laid out like the paper forms. */
export function ChecklistView({ clientId }: { clientId: string }) {
  const { nav, set } = useApp();
  const all = useData().checklists.filter((c) => c.client === clientId);
  const kind = nav.ck;
  const today = slotAt(kind).date;
  const date = nav.ckDate || today;
  const now = Date.now();
  /** Shift ended and nothing signed: highlight the empty cell. */
  const gap = (slotId: string, d: string, c?: Checklist) => !c && slotEnd(SLOTS[kind].find((s) => s.id === slotId)!, d) <= now;

  const step = (n: number) => set({ ckDate: addDays(date, n * (kind === 'cleaning' ? 7 : 1)) });
  const sheetNotes = (list: (Checklist | undefined)[]) =>
    list.flatMap((c) => (c ? [
      ...Object.entries(c.comments).map(([t, text]) => ({ c, t, text })),
      ...(c.comment ? [{ c, t: '', text: c.comment }] : []),
    ] : []));

  let body;
  if (kind === 'handover') {
    const day = HANDOVER_SLOTS.map((s) => findChecklist(all, 'handover', clientId, date, s.id));
    const notes = sheetNotes(day);
    body = (
      <>
        <div className="grid-wrap">
          <table className="grid hand">
            <thead>
              <tr><th>Tasks</th>{HANDOVER_SLOTS.map((s) => <th key={s.id}>{s.label.replace('–', '–​')}</th>)}</tr>
            </thead>
            <tbody>
              {HANDOVER_TASKS.map((t) => (
                <tr key={t.id}>
                  <td>{t.label}</td>
                  {HANDOVER_SLOTS.map((s, i) => {
                    const m = day[i]?.marks[t.id];
                    return <td key={s.id} className={gap(s.id, date, day[i]) ? 'gap' : t.question && m === 'no' ? 'na' : cls(m)}>{t.question && m ? (m === 'yes' ? 'Yes' : 'No') : markSymbol(m)}</td>;
                  })}
                </tr>
              ))}
              <tr className="sig">
                <td>Signed</td>
                {HANDOVER_SLOTS.map((s, i) => <td key={s.id} className={gap(s.id, date, day[i]) ? 'gap' : ''}>{sig(day[i]) || (gap(s.id, date, day[i]) ? 'Missing' : '')}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <Comments notes={notes} />
      </>
    );
  } else {
    const start = weekStart(date);
    const days = WEEK_DAYS.map((_, i) => addDays(start, i));
    const todayKey = dateKey(new Date());
    const notes = sheetNotes(SLOTS.cleaning.flatMap((s) => days.map((d) => findChecklist(all, 'cleaning', clientId, d, s.id))));
    body = (
      <>
        {SLOTS.cleaning.map((s) => {
          const row = days.map((d) => findChecklist(all, 'cleaning', clientId, d, s.id));
          return (
            <div key={s.id} className="grid-wrap">
              <table className="grid">
                <thead>
                  <tr><th>{s.label}</th>{WEEK_DAYS.map((w, i) => <th key={w} className={days[i] === todayKey ? 'today' : ''}>{w}</th>)}</tr>
                </thead>
                <tbody>
                  {s.tasks.map((t) => (
                    <tr key={t.id}>
                      <td>{t.label}</td>
                      {days.map((d, i) => <td key={d} className={gap(s.id, d, row[i]) ? 'gap' : cls(row[i]?.marks[t.id])}>{markSymbol(row[i]?.marks[t.id])}</td>)}
                    </tr>
                  ))}
                  <tr className="sig">
                    <td>Signature</td>
                    {days.map((d, i) => <td key={d} className={gap(s.id, d, row[i]) ? 'gap' : ''}>{sig(row[i]) || (gap(s.id, d, row[i]) ? '!' : '')}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          );
        })}
        <Comments notes={notes} withDay />
      </>
    );
  }

  return (
    <>
      <Chips options={Object.keys(KINDS)} value={LABEL[kind]} onChange={(l) => set({ ck: KINDS[l], ckDate: null })} />
      <div className="datenav" style={{ marginTop: 10 }}>
        <button onClick={() => step(-1)} aria-label="Earlier">‹</button>
        <b>{kind === 'handover' ? fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Week commencing ' + fmtDate(weekStart(date), { day: 'numeric', month: 'long' })}</b>
        <button onClick={() => step(1)} aria-label="Later" disabled={kind === 'handover' ? date >= today : weekStart(date) >= weekStart(today)}>›</button>
      </div>
      {body}
      <div className="hint">✓ done · ✗ not done · – not needed · orange = shift ended with no signature. {KIND_TITLE[kind]}s are filled in by staff on their shift.</div>
    </>
  );
}

function Comments({ notes, withDay }: { notes: { c: Checklist; t: string; text: string }[]; withDay?: boolean }) {
  if (!notes.length) return null;
  return (
    <div className="card small">
      <b>Comments and reasons</b>
      {notes.map(({ c, t, text }, i) => {
        const slot = SLOTS[c.kind].find((s) => s.id === c.slot)!;
        const task = slot.tasks.find((x) => x.id === t);
        return (
          <div key={i} style={{ marginTop: 6 }}>
            <span className="muted">{withDay ? fmtDate(c.date, { weekday: 'short' }) + ' · ' : ''}{slot.label} · {c.staff}:</span>{' '}
            {task && <b style={{ color: c.marks[t] === 'no' && !task.question ? 'var(--bad)' : undefined }}>{task.label} – </b>}
            {text}
          </div>
        );
      })}
    </div>
  );
}
