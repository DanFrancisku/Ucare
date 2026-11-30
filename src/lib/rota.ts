import { CLIENTS, STAFF } from '../data/demo';
import type { Client, Shift } from '../types';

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

/** Demo rota: rota(day, shift) -> { clientId: [staff names] }. Night = 1 waking staff per flat.
    In the real app this is read from the rota table that managers edit. */
export function rota(day: number, shift: number): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  let p = ((day * 3 + shift) * 17) % STAFF.length;
  CLIENTS.forEach((c) => {
    const n = shift === 2 ? 1 : c.ratio;
    out[c.id] = [];
    for (let k = 0; k < n; k++) {
      out[c.id].push(STAFF[p % STAFF.length]);
      p++;
    }
  });
  if (day === 0 && shift === 0) out.c0[0] = 'Sam Carter'; // demo user works with James today
  return out;
}

export const staffOnShift = (r: Record<string, string[]>) => Object.values(r).reduce((a, x) => a + x.length, 0);

export interface MyShift {
  shift: Shift;
  client: Client;
  with: string[];
}

/** Today's shift for a member of staff, if they are on the rota. */
export function myShift(staffName: string): MyShift | null {
  for (const s of SHIFTS) {
    const r = rota(0, s.id);
    for (const c of CLIENTS)
      if (r[c.id].includes(staffName)) return { shift: s, client: c, with: r[c.id].filter((n) => n !== staffName) };
  }
  return null;
}
