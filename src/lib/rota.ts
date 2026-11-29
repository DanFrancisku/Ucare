import { CLIENTS, STAFF } from '../data/demo';
import type { Client, Shift } from '../types';

export const SHIFTS: Shift[] = [
  { id: 0, name: 'Day', time: '09:15–15:15' },
  { id: 1, name: 'Evening', time: '15:00–22:00' },
  { id: 2, name: 'Night', time: '21:45–09:30' },
];

export function currentShift(): number {
  const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
  return m >= 555 && m < 900 ? 0 : m >= 900 && m < 1305 ? 1 : 2;
}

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
