import { useState } from 'react';
import { CLIENTS, STAFF, USERS, getClient, getUnit } from '../data/demo';
import type { RotaCell, RotaWeek, UnitId } from '../types';
import { SHIFTS, cellKey, emptyRota, findRota, getCell, weekDates } from '../lib/rota';
import { fmtDate, weekStart } from '../lib/checklists';
import { firstName } from '../lib/time';
import { useApp, useUser } from '../app/AppState';
import { useToast } from '../app/Toast';
import { useCareData, useData } from '../store/CareDataContext';
import { Sheet } from './Sheet';

/** Everyone a manager can put on the rota (demo list). In the real app this is the staff table. */
const ROTA_STAFF = [...new Set([USERS.staff.name, ...STAFF])].sort();

/** Quick notes, like the ones written in the boxes of the paper rota. */
const QUICK_NOTES = ['Day centre', 'home', '(7am)', '(8am)', 'local walk', 'shopping', 'cooking', 'art and craft', 'swimming'];

/** Load the rota a box belongs to (or a blank one). */
function useRota(unit: UnitId, date: string): RotaWeek {
  const db = useData();
  const user = useUser();
  const week = weekStart(date);
  return findRota(db.rotas, unit, week) || emptyRota(unit, week, user.name);
}

/** Manager: choose who works with one person on one shift, and add a short note. */
export function RotaCellForm({ cell }: { cell: string }) {
  const [date, shiftId, clientId] = cell.split('|');
  const shift = SHIFTS[Number(shiftId)], c = getClient(clientId);
  const user = useUser();
  const db = useData();
  const { closeSheet } = useApp();
  const { saveRota } = useCareData();
  const toast = useToast();
  const rota = useRota(c.unit, date);
  const start = getCell(rota, date, shift.id, c.id);
  const [staff, setStaff] = useState<string[]>(start.staff);
  const [note, setNote] = useState(start.note);
  const [pick, setPick] = useState('');
  const [typed, setTyped] = useState('');
  const [allWeek, setAllWeek] = useState(false);

  const need = shift.id === 2 ? 1 : c.ratio;
  const add = (name: string) => {
    const n = name.trim();
    if (!n) return;
    if (staff.some((s) => s.toLowerCase() === n.toLowerCase())) return toast(`${n} is already on this shift`);
    setStaff([...staff, n]);
    setPick('');
    setTyped('');
  };
  /** Same carer booked with someone else at the same time (any unit). */
  const clashes = staff
    .map((s) => {
      const other = CLIENTS.find((o) => o.id !== c.id && getCell(findRota(db.rotas, o.unit, weekStart(date)), date, shift.id, o.id).staff.includes(s));
      return other && `${s} is also on ${other.flat} (${firstName(other.name)}) this shift.`;
    })
    .filter(Boolean);

  const save = async (box: RotaCell) => {
    const dates = allWeek ? weekDates(rota.week) : [date];
    const cells = { ...rota.cells };
    dates.forEach((d) => (cells[cellKey(d, shift.id, c.id)] = box));
    await saveRota({ ...rota, cells }, user.name);
    closeSheet();
    toast(allWeek ? 'Rota saved for the whole week ✓' : 'Rota saved ✓');
  };
  const addNote = (q: string) => setNote(q === 'home' || !note.trim() ? q : `${note.trim()} ${q}`);

  return (
    <Sheet title={`📅 ${c.flat} – ${c.name}`}>
      <p className="sub" style={{ marginBottom: 0 }}>
        {fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' })} · {shift.name} {shift.time} · {getUnit(c.unit).name}
      </p>
      <label>Staff on this shift</label>
      {staff.length ? (
        <div className="chips">
          {staff.map((s) => (
            <button key={s} type="button" className="on" onClick={() => setStaff(staff.filter((x) => x !== s))} aria-label={`Remove ${s}`}>
              {s} ✕
            </button>
          ))}
        </div>
      ) : (
        <div className="hint" style={{ marginTop: 0 }}>Nobody yet. Add a carer below.</div>
      )}
      {staff.length < need && !/home|day centre/i.test(note) && (
        <div className="hint" style={{ color: 'var(--warn)' }}>{firstName(c.name)} needs {need}:1 support on this shift.</div>
      )}
      {clashes.map((m) => (
        <div key={m} className="hint" style={{ color: 'var(--bad)' }}>⚠️ {m}</div>
      ))}
      <label>Add a carer</label>
      <select value={pick} onChange={(e) => add(e.target.value)}>
        <option value="">Choose from the staff list…</option>
        {ROTA_STAFF.filter((s) => !staff.includes(s)).map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <div className="row" style={{ marginTop: 8, gap: 8 }}>
        <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Or type a name (e.g. agency staff)" onKeyDown={(e) => e.key === 'Enter' && add(typed)} />
        <button className="btn light" type="button" onClick={() => add(typed)}>Add</button>
      </div>
      <label>Note in the box (optional)</label>
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. (7am) local walk, Day centre, home" />
      <div className="chips" style={{ marginTop: 8 }}>
        {QUICK_NOTES.map((q) => (
          <button key={q} type="button" onClick={() => addNote(q)}>{q}</button>
        ))}
      </div>
      <div className="hint">Write <b>home</b> on its own when the person is at their family home – the box turns orange like on the paper rota.</div>
      <label className="check">
        <input type="checkbox" checked={allWeek} onChange={(e) => setAllWeek(e.target.checked)} /> Same for every day this week ({shift.name} shift)
      </label>
      <button className="btn full" style={{ marginTop: 16 }} onClick={() => save({ staff, note: note.trim() })}>Save</button>
      <button className="btn light full" style={{ marginTop: 10 }} onClick={() => save({ staff: [], note: '' })}>Empty this box</button>
    </Sheet>
  );
}

/** Manager: the ADMIN and Notes columns for one day. `target` is `${unit}|${date}`. */
export function RotaDayForm({ target }: { target: string }) {
  const [unit, date] = target.split('|') as [UnitId, string];
  const user = useUser();
  const { closeSheet } = useApp();
  const { saveRota } = useCareData();
  const toast = useToast();
  const rota = useRota(unit, date);
  const [admin, setAdmin] = useState(rota.admin[date] || '');
  const [dayNote, setDayNote] = useState(rota.dayNotes[date] || '');
  const save = async () => {
    await saveRota({ ...rota, admin: { ...rota.admin, [date]: admin.trim() }, dayNotes: { ...rota.dayNotes, [date]: dayNote.trim() } }, user.name);
    closeSheet();
    toast('Rota saved ✓');
  };
  return (
    <Sheet title={`📅 ${fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}`}>
      <p className="sub" style={{ marginBottom: 0 }}>{getUnit(unit).name} unit</p>
      <label>Admin</label>
      <textarea value={admin} onChange={(e) => setAdmin(e.target.value)} placeholder="e.g. Helen – admin work (paperwork, medication, shopping)" />
      <label>Notes for the day</label>
      <textarea value={dayNote} onChange={(e) => setDayNote(e.target.value)} placeholder="e.g. Disco night 6–7pm, everyone invited. Annual leave: …" />
      <button className="btn full" style={{ marginTop: 16 }} onClick={save}>Save</button>
    </Sheet>
  );
}
