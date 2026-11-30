/* The two paper forms used in the flats, as data:
   the Shift Handover Sheet (per flat, per day) and the Daily Cleaning Schedule (per flat, per week). */
import type { Checklist, ChecklistKind } from '../types';

export interface CheckTask {
  id: string;
  label: string;
  /** Extra guidance under the task (e.g. "bedding every Sunday"). */
  hint?: string;
  /** A question where "No" is a normal answer (e.g. "Any PRN given?"), so it is not counted as a gap. */
  question?: boolean;
}

export interface CheckSlot {
  id: string;
  /** Shown on buttons and table headers. */
  label: string;
  /** Start and end as minutes after midnight (end may be past midnight, e.g. 7am next day). */
  start: number;
  end: number;
  tasks: CheckTask[];
}

const hm = (h: number, m = 0) => h * 60 + m;

/* ---------- Shift Handover Sheet ---------- */

export const HANDOVER_TASKS: CheckTask[] = [
  { id: 'mar', label: 'Medication MAR sheet up to date & no gaps' },
  { id: 'pcare', label: 'Personal care given' },
  { id: 'dressed', label: 'Service user is dressed appropriately' },
  { id: 'comments', label: 'Daily comment sheets completed' },
  { id: 'cleaned', label: 'Flat has been cleaned' },
  { id: 'washing', label: 'Washing done', hint: 'Every two days, when the basket is full or after any accident. Bedding changed every Sunday.' },
  { id: 'prn', label: 'Any PRN given? Was management informed?', hint: 'If PRN was given, say what and who in management you told.', question: true },
  { id: 'books', label: 'School / day centre books completed by staff' },
  { id: 'ironing', label: 'Ironing done' },
  { id: 'body', label: 'Body chart checked' },
];

export const HANDOVER_SLOTS: CheckSlot[] = [
  { id: 'early', label: '7am–9:15am', start: hm(7), end: hm(9, 15), tasks: HANDOVER_TASKS },
  { id: 'day', label: '9:15am–3pm', start: hm(9, 15), end: hm(15), tasks: HANDOVER_TASKS },
  { id: 'eve', label: '3pm–10pm', start: hm(15), end: hm(22), tasks: HANDOVER_TASKS },
  { id: 'night', label: '9:45pm–7am', start: hm(21, 45), end: hm(7) + 1440, tasks: HANDOVER_TASKS },
];

/* ---------- Daily Cleaning Schedule ---------- */

const kitchen: CheckTask = { id: 'kitchen', label: 'Clean toaster, microwave, kettle, oven, sink, hob & walls' };
const worktops: CheckTask = { id: 'worktops', label: 'Wipe down worktops, table/chairs & cupboards' };
const bathroom: CheckTask = { id: 'bathroom', label: 'Clean bathroom – toilet, floor, sink, tiles, shower & mirror' };

export const CLEANING_SLOTS: CheckSlot[] = [
  { id: 'day', label: 'Day 7am–3pm', start: hm(7), end: hm(15), tasks: [kitchen, worktops, bathroom] },
  {
    id: 'eve', label: 'Evening 3pm–10pm', start: hm(15), end: hm(22),
    tasks: [
      kitchen,
      { id: 'doorknobs', label: 'Disinfect doorknobs & light switches' },
      worktops,
      { id: 'floors', label: 'Sweep / hoover all floors' },
      { id: 'bins', label: 'Empty and clean bins' },
      { id: 'laundry', label: 'Laundry', hint: 'Change beds on Sunday.' },
      bathroom,
    ],
  },
  {
    id: 'night', label: 'Night 10pm–7am', start: hm(22), end: hm(7) + 1440,
    tasks: [
      { id: 'fridge', label: 'Clean inside & outside of fridge and throw out-of-date products away' },
      { id: 'dust', label: 'Dust all surfaces' },
      { id: 'iron', label: 'Iron and put away clothes' },
      { id: 'mop', label: 'Mop all floors' },
      { id: 'temps', label: 'Check fridge & freezer temperatures' },
    ],
  },
];

export const SLOTS: Record<ChecklistKind, CheckSlot[]> = { handover: HANDOVER_SLOTS, cleaning: CLEANING_SLOTS };
export const KIND_TITLE: Record<ChecklistKind, string> = { handover: 'Shift handover sheet', cleaning: 'Daily cleaning schedule' };
export const getSlot = (kind: ChecklistKind, id: string) => SLOTS[kind].find((s) => s.id === id)!;

/* ---------- Dates ---------- */

const pad = (n: number) => String(n).padStart(2, '0');
/** Local date as YYYY-MM-DD. */
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (k: string, n: number) => {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return dateKey(d);
};
/** Monday of the week the date is in ("week commencing"). */
export const weekStart = (k: string) => addDays(k, -((fromKey(k).getDay() + 6) % 7));
export const fmtDate = (k: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  fromKey(k).toLocaleDateString('en-GB', opts);
export const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * The shift running at time `t`, and the sheet date it belongs to.
 * Night shifts belong to the date they started (like the paper form), so 3am counts as the night before.
 */
export function slotAt(kind: ChecklistKind, t: number = Date.now()): { slot: CheckSlot; date: string } {
  const d = new Date(t);
  const m = d.getHours() * 60 + d.getMinutes();
  const slots = SLOTS[kind];
  const night = slots[slots.length - 1];
  // Day-time slots in order; the overlap 9:45pm–10pm goes to the night (incoming) shift only after the evening ends.
  const running = slots.find((s) => s !== night && m >= s.start && m < s.end);
  if (running) return { slot: running, date: dateKey(d) };
  if (m < hm(7)) d.setDate(d.getDate() - 1);
  return { slot: night, date: dateKey(d) };
}

/** When a shift on this sheet date ends, as a timestamp. */
export function slotEnd(slot: CheckSlot, date: string): number {
  const d = fromKey(date);
  d.setMinutes(slot.end);
  return d.getTime();
}

/* ---------- Reading saved checklists ---------- */

export const findChecklist = (all: Checklist[], kind: ChecklistKind, client: string, date: string, slot: string) =>
  all.find((c) => c.kind === kind && c.client === client && c.date === date && c.slot === slot);

/** Tasks marked "No" / "X" on a saved checklist. */
export const missedTasks = (c: Checklist) => getSlot(c.kind, c.slot).tasks.filter((t) => !t.question && c.marks[t.id] === 'no');

/** Answer shown in grids: ✓, ✗ or – (not needed). */
export const markSymbol = (m?: string) => (m === 'yes' ? '✓' : m === 'no' ? '✗' : m === 'na' ? '–' : '');

/**
 * Shifts that have ended for this flat on the given date with no sheet saved.
 * Only counts shifts that ended before `now`.
 */
export function missingSlots(all: Checklist[], kind: ChecklistKind, client: string, date: string, now: number = Date.now()) {
  return SLOTS[kind].filter((s) => slotEnd(s, date) <= now && !findChecklist(all, kind, client, date, s.id));
}
