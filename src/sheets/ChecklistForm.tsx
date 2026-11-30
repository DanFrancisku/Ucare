import { useState } from 'react';
import type { CheckMark, ChecklistKind } from '../types';
import { getClient } from '../data/demo';
import { firstName } from '../lib/time';
import { KIND_TITLE, SLOTS, addDays, dateKey, findChecklist, fmtDate, getSlot, slotAt, weekStart } from '../lib/checklists';
import { useApp, useUser } from '../app/AppState';
import { useToast } from '../app/Toast';
import { useCareData, useData } from '../store/CareDataContext';
import { Sheet } from './Sheet';
import { ClientSelect } from './ClientSelect';

const OPTIONS: Record<ChecklistKind, [CheckMark, string][]> = {
  handover: [['yes', 'Yes'], ['no', 'No'], ['na', 'N/A']],
  cleaning: [['yes', '✓ Done'], ['no', '✗ Not done']],
};

/** Sheet date for a shift picked now: a night shift picked in the morning is last night's. */
function dateFor(kind: ChecklistKind, slotId: string, now = Date.now()) {
  const today = dateKey(new Date(now));
  const night = SLOTS[kind][SLOTS[kind].length - 1].id;
  return slotId === night && new Date(now).getHours() < 12 ? addDays(today, -1) : today;
}

/** Fill in this shift's part of the handover sheet or cleaning schedule for one flat. */
export function ChecklistForm({ kind, client: initial }: { kind: ChecklistKind; client: string }) {
  const user = useUser();
  const { closeSheet } = useApp();
  const { saveChecklist } = useCareData();
  const db = useData();
  const toast = useToast();
  const [client, setClient] = useState(initial);
  const [slotId, setSlotId] = useState(slotAt(kind).slot.id);
  const date = dateFor(kind, slotId);
  const saved = findChecklist(db.checklists, kind, client, date, slotId);
  const [marks, setMarks] = useState<Record<string, CheckMark>>(saved?.marks || {});
  const [comments, setComments] = useState<Record<string, string>>(saved?.comments || {});
  const [comment, setComment] = useState(saved?.comment || '');
  const slot = getSlot(kind, slotId);
  const first = firstName(getClient(client).name);

  /** Switching flat or shift loads that sheet (or a blank one). */
  const load = (c: string, s: string) => {
    const x = findChecklist(db.checklists, kind, c, dateFor(kind, s), s);
    setClient(c);
    setSlotId(s);
    setMarks(x?.marks || {});
    setComments(x?.comments || {});
    setComment(x?.comment || '');
  };

  const mark = (id: string, m: CheckMark) => setMarks((x) => ({ ...x, [id]: m }));
  const allDone = () => setMarks((x) => Object.fromEntries(slot.tasks.map((t) => [t.id, x[t.id] || (t.question ? 'no' : 'yes')])));
  const showComment = (id: string, question?: boolean) => marks[id] === 'no' ? !question : question ? marks[id] === 'yes' : !!comments[id];

  const save = async () => {
    const left = slot.tasks.filter((t) => !marks[t.id]);
    if (left.length) return toast(`Please answer every task (${left.length} left)`);
    const noReason = slot.tasks.find((t) => !t.question && marks[t.id] === 'no' && !comments[t.id]?.trim());
    if (kind === 'cleaning' && noReason) return toast('Please say why each ✗ task was not done');
    const keep = Object.fromEntries(
      slot.tasks.filter((t) => showComment(t.id, t.question) && comments[t.id]?.trim()).map((t) => [t.id, comments[t.id].trim()]),
    );
    await saveChecklist({ kind, client, date, slot: slotId, marks, comments: keep, comment: comment.trim(), staff: user.name });
    closeSheet();
    toast(`${KIND_TITLE[kind]} signed ✓`);
  };

  return (
    <Sheet title={kind === 'handover' ? '📋 Shift handover sheet' : '🧽 Cleaning schedule'}>
      <ClientSelect value={client} onChange={(c) => load(c, slotId)} />
      <label>Your shift</label>
      <div className="chips">
        {SLOTS[kind].map((s) => (
          <button key={s.id} type="button" className={slotId === s.id ? 'on' : ''} onClick={() => load(client, s.id)}>{s.label}</button>
        ))}
      </div>
      <div className="hint">
        {kind === 'handover' ? 'Sheet for' : 'Week commencing ' + fmtDate(weekStart(date), { day: 'numeric', month: 'short' }) + ' · column'}{' '}
        <b>{fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}</b>
        {saved && <> · already signed by {saved.staff}. Saving again replaces it.</>}
      </div>
      <div className="row" style={{ margin: '14px 0 6px' }}>
        <b className="grow small">{kind === 'handover' ? `Tick what has been done for ${first}` : 'Tick each task when it is done'}</b>
        <button type="button" className="btn light" style={{ padding: '6px 12px', fontSize: 14 }} onClick={allDone}>All done ✓</button>
      </div>
      {slot.tasks.map((t) => (
        <div key={t.id} className={`task ${marks[t.id] === 'no' && !t.question ? 'missed' : ''}`}>
          <div className="task-label">{t.label}</div>
          {t.hint && <div className="hint" style={{ marginTop: 0 }}>{t.hint}</div>}
          <div className="chips yn">
            {OPTIONS[kind].map(([m, l]) => (
              <button key={m} type="button" className={`${marks[t.id] === m ? 'on' : ''} ${m}`} onClick={() => mark(t.id, m)}>{l}</button>
            ))}
          </div>
          {showComment(t.id, t.question) && (
            <input
              value={comments[t.id] || ''}
              onChange={(e) => setComments((x) => ({ ...x, [t.id]: e.target.value }))}
              placeholder={t.question ? 'What was given, and who in management was told?' : kind === 'cleaning' ? 'Why was it not done? (explain at handover)' : 'Comment (optional)'}
              style={{ marginTop: 8 }}
            />
          )}
        </div>
      ))}
      <label>Any other comments for the next shift</label>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Optional" style={{ minHeight: 70 }} />
      <div className="hint">✍️ Signed as <b>{user.name}</b> with today's time when you save.</div>
      <button className="btn full" style={{ marginTop: 16 }} onClick={save}>Sign and save</button>
    </Sheet>
  );
}
