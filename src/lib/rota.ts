import { CLIENTS, DC_TIME, STAFF } from '../data/demo';
import type { Client, RotaCell, RotaWeek, Shift, UnitId } from '../types';
import { WD } from './time';
import { addDays, dateKey, fromKey, weekStart } from './checklists';

export const SHIFTS: Shift[] = [
  { id: 0, name: 'Day', time: '09:15–15:15', end: 15 * 60 + 15 },
  { id: 1, name: 'Evening', time: '15:00–22:00', end: 22 * 60 },
  { id: 2, name: 'Night', time: '21:45–09:30', end: 9 * 60 + 30 },
];

/** Carers write their care note in the last half hour of the shift. */
export const NOTE_WINDOW_MIN = 30;

const minutesOf = (t: number) => {
  const d = new Date(t);
  return d.getHours() * 60 + d.getMinutes();
};

export function currentShift(t: number = Date.now()): number {
  const m = minutesOf(t);
  return m >= 555 && m < 900 ? 0 : m >= 900 && m < 1305 ? 1 : 2;
}

/** Minutes from now until shift `s` next ends. */
export function minutesToEnd(s: Shift, t: number = Date.now()): number {
  return (s.end - minutesOf(t) + 1440) % 1440;
}

/** True in the last half hour of the shift: time to write the care note. */
export const inNoteWindow = (s: Shift, t: number = Date.now()) => minutesToEnd(s, t) <= NOTE_WINDOW_MIN;

/** Up to 15 minutes after the end still counts, for carers finishing their note at handover. */
const LATE_MIN = 15;

/** The shift a note written at time `t` is for: the one ending now, otherwise the one running. */
export function noteShift(t: number = Date.now()): Shift {
  const m = minutesOf(t);
  const ending = SHIFTS.find((s) => inNoteWindow(s, t) || (m >= s.end && m < s.end + LATE_MIN));
  return ending || SHIFTS[currentShift(t)];
}

export const endTime = (s: Shift) => s.time.split('–')[1];

/* ---------- Weekly rota (made by managers, read by everyone) ---------- */

export const cellKey = (date: string, shift: number, client: string) => `${date}|${shift}|${client}`;
export const rotaId = (unit: UnitId, week: string) => `${unit}:${week}`;
export const weekDates = (week: string) => [...Array(7)].map((_, i) => addDays(week, i));
export const findRota = (rotas: RotaWeek[], unit: UnitId, week: string) => rotas.find((r) => r.id === rotaId(unit, week));
export const getCell = (r: RotaWeek | undefined, date: string, shift: number, client: string): RotaCell =>
  r?.cells[cellKey(date, shift, client)] || { staff: [], note: '' };
/** "home" on the paper rota: the person is at their family home, no staff needed. */
export const isHome = (c: RotaCell) => /^home$/i.test(c.note.trim());
/** A box with nobody in it and nothing explaining why. */
export const isGap = (c: RotaCell) => !c.staff.length && !c.note.trim();

export const thisWeek = (t: number = Date.now()) => weekStart(dateKey(new Date(t)));

/** The shift running at time `t` and the date it started (a night shift after midnight belongs to yesterday). */
export function shiftNow(t: number = Date.now()): { date: string; shift: number } {
  const shift = currentShift(t);
  const date = dateKey(new Date(t));
  return { date: shift === 2 && minutesOf(t) < 12 * 60 ? addDays(date, -1) : date, shift };
}

/** Who works with each person on one shift: { clientId: [staff names] }, across all units. */
export function rotaOn(rotas: RotaWeek[], date: string, shift: number): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  CLIENTS.forEach((c) => {
    out[c.id] = getCell(findRota(rotas, c.unit, weekStart(date)), date, shift, c.id).staff;
  });
  return out;
}

/** The rota for the shift running now. */
export const rotaNow = (rotas: RotaWeek[], t: number = Date.now()) => {
  const n = shiftNow(t);
  return rotaOn(rotas, n.date, n.shift);
};

export const staffOnShift = (r: Record<string, string[]>) => Object.values(r).reduce((a, x) => a + x.length, 0);

export interface MyShift {
  date: string;
  shift: Shift;
  client: Client;
  with: string[];
  note: string;
}

function shiftsOn(rotas: RotaWeek[], name: string, date: string, shifts: number[] = [0, 1, 2]): MyShift[] {
  const out: MyShift[] = [];
  for (const s of shifts)
    for (const c of CLIENTS) {
      const cell = getCell(findRota(rotas, c.unit, weekStart(date)), date, s, c.id);
      if (cell.staff.includes(name)) out.push({ date, shift: SHIFTS[s], client: c, with: cell.staff.filter((n) => n !== name), note: cell.note });
    }
  return out;
}

/** The shift a member of staff is on now, or else their next one today. */
export function myShift(rotas: RotaWeek[], name: string, t: number = Date.now()): MyShift | null {
  const n = shiftNow(t);
  const now = shiftsOn(rotas, name, n.date, [n.shift])[0];
  if (now) return now;
  const today = dateKey(new Date(t));
  const all = shiftsOn(rotas, name, today);
  const next = all.find((m) => n.date !== today || m.shift.id > n.shift);
  return next || all[0] || null;
}

/** All of someone's shifts in a week, in order. */
export const myWeek = (rotas: RotaWeek[], name: string, week: string) => weekDates(week).flatMap((d) => shiftsOn(rotas, name, d));

/** A new, empty rota for a unit and week. */
export const emptyRota = (unit: UnitId, week: string, by: string): RotaWeek => ({
  id: rotaId(unit, week), unit, week, cells: {}, admin: {}, dayNotes: {}, footer: '', updatedBy: by, updated: Date.now(),
});

/** Copy a week's rota to another week (same weekday, same shift, same flat). */
export function copyRota(from: RotaWeek, week: string, by: string): RotaWeek {
  const shift = (k: string) => {
    const [d, ...rest] = k.split('|');
    return [addDays(week, weekDates(from.week).indexOf(d)), ...rest].join('|');
  };
  const move = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [shift(k), v]));
  return { ...emptyRota(from.unit, week, by), cells: move(from.cells), admin: move(from.admin), dayNotes: move(from.dayNotes), footer: from.footer };
}

/** Initials like on the paper rota ("Flat 2 - SY"). */
export const clientInitials = (c: Client) => c.name.split(' ').map((x) => x[0]).join('').toUpperCase();

/* ---------- Demo rota ---------- */

const DEMO_NOTES = ['local walk', 'cooking', 'art and craft', 'shopping', 'park visit', 'sensory room', 'music', 'swimming'];

/** Fake rota for the week, so the demo has something to show. Night = 1 waking staff per flat. */
export function demoRota(unit: UnitId, week: string): RotaWeek {
  const r = emptyRota(unit, week, 'Helen Brooks');
  const today = dateKey(new Date());
  weekDates(week).forEach((date, i) => {
    for (const s of SHIFTS) {
      let p = ((i * 3 + s.id) * 17) % STAFF.length;
      CLIENTS.forEach((c, ci) => {
        if (c.unit !== unit) return;
        const n = s.id === 2 ? 1 : c.ratio;
        const staff: string[] = [];
        for (let k = 0; k < n; k++) staff.push(STAFF[(p + k + ci * 3) % STAFF.length]);
        p += n;
        let note = '';
        const wd = WD[fromKey(date).getDay()];
        if (s.id === 0 && c.dc.includes(wd)) note = `Day centre ${DC_TIME}`;
        else if (s.id !== 2) note = DEMO_NOTES[(i + ci + s.id * 3) % DEMO_NOTES.length];
        if (s.id === 0 && ci % 4 === 1) note = note ? `(7am) ${note}` : '(7am)';
        r.cells[cellKey(date, s.id, c.id)] = { staff, note };
      });
    }
  });
  // The demo support worker works with James in Flat A1.
  if (unit === 'alpha')
    weekDates(week).forEach((date, i) => {
      // Mornings Mon–Wed and Fri, Thursday evening, weekends off (but always on today, for the demo).
      const s = date === today || [0, 1, 2, 4].includes(i) ? 0 : i === 3 ? 1 : -1;
      if (s >= 0) r.cells[cellKey(date, s, 'c0')].staff[0] = 'Sam Carter';
    });
  const days = weekDates(week);
  r.admin[days[0]] = 'Helen – admin (paperwork, medication, shopping)';
  r.admin[days[4]] = 'Helen – weekly H&S checks, medication audit, flat audit';
  r.dayNotes[days[4]] = 'Disco night 6–7pm: everyone invited';
  r.footer =
    'All evening staff finishing 10pm: check and support each other with dinner, flat cleaning and evening medication.\n' +
    'Please note: each person has planned activities for mornings and evenings. Follow them and record them in the care note. Subject to change.';
  return r;
}
