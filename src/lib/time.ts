import type { Client, Weekday } from '../types';

/** Fixed when the app loads, like the original demo, so seed data and the rota line up. */
export const NOW = Date.now();
export const H = 3600000;
export const D = 86400000;
export const WD: Weekday[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n: number) => String(n).padStart(2, '0');
export const fmtT = (t: number) => {
  const d = new Date(t);
  return pad(d.getHours()) + ':' + pad(d.getMinutes());
};
export const isToday = (t: number) => new Date(t).toDateString() === new Date().toDateString();
export const fmtDay = (t: number) =>
  isToday(t) ? 'Today' : new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

export const goesDC = (c: Client, t: number = Date.now()) => c.dc.includes(WD[new Date(t).getDay()]);

export const uid = () => Math.random().toString(36).slice(2, 9);
export const initials = (n: string) => n.split(' ').map((x) => x[0]).join('').slice(0, 2);
export const firstName = (n: string) => n.split(' ')[0];
