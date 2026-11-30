/* Shared data shapes. When Supabase is added these become table rows. */

export type UnitId = 'alpha' | 'beta' | 'gamma' | 'theta';
export type Role = 'staff' | 'manager' | 'director' | 'family';
export type Weekday = 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
export type WhereKey = 'flat' | 'dc' | 'out' | 'appt';
export type Level = 'Low' | 'Medium' | 'High';

export interface Unit {
  id: UnitId;
  name: string;
  color: string;
}

/** A person we support. Each has their own flat. */
export interface Client {
  id: string;
  name: string;
  age: number;
  unit: UnitId;
  flat: string;
  /** Support workers per day/evening shift (1:1 or 2:1). */
  ratio: number;
  /** Day centre days. */
  dc: Weekday[];
  comm: string;
  likes: string;
  triggers: string;
  calm: string;
}

export interface DemoUser {
  role: Role;
  name: string;
  title: string;
  ic: string;
  desc: string;
  unit?: UnitId;
  /** For family users: the client they can see. */
  client?: string;
}

export interface Shift {
  id: number;
  name: ShiftName;
  time: string;
  /** Shift end as minutes after midnight. */
  end: number;
}

export type ShiftName = 'Day' | 'Evening' | 'Night';

/**
 * End-of-shift care note: one free-text paragraph per person per carer per shift,
 * written in the last half hour of the shift. It covers everything together
 * (personal care, food, day centre, activities, mood, health…).
 */
export interface CareNote {
  id: string;
  client: string;
  staff: string;
  /** The shift this note covers. */
  shift: ShiftName;
  /** Overall mood across the shift. */
  mood: string;
  text: string;
  family: boolean;
  time: number;
}

/** ABC incident record. */
export interface Incident {
  id: string;
  client: string;
  staff: string;
  time: number;
  level: Level;
  a: string;
  b: string;
  c: string;
  reviewed: boolean;
  reviewer?: string;
  reviewNote?: string;
}

export interface Handover {
  id: string;
  client: string;
  staff: string;
  time: number;
  shift: string;
  text: string;
}

export interface WhereStatus {
  where: WhereKey;
  time: number;
  by: string;
}

export type ChecklistKind = 'handover' | 'cleaning';
/** yes = done / ✓, no = not done / ✗, na = not needed this shift (–). */
export type CheckMark = 'yes' | 'no' | 'na';

/**
 * One shift's part of a paper form, filled in by the support worker before they leave:
 * - `handover`: Shift Handover Sheet (per flat, per date, 4 shifts)
 * - `cleaning`: Daily Cleaning Schedule (per flat, one day column, 3 shifts)
 * Saving the same flat/date/shift again replaces it (the worker corrects their own sheet).
 */
export interface Checklist {
  id: string;
  kind: ChecklistKind;
  client: string;
  /** Sheet date YYYY-MM-DD. Night shifts use the date they started. */
  date: string;
  /** Shift id from `src/lib/checklists.ts`. */
  slot: string;
  marks: Record<string, CheckMark>;
  /** Per-task comment; required for cleaning tasks marked ✗ (explain at handover). */
  comments: Record<string, string>;
  /** Anything else for the next shift. */
  comment: string;
  /** Signed by (the signed-in worker's name). */
  staff: string;
  time: number;
}

/** One box on the rota: who works with a person on one shift, plus a short note
 *  like the paper rota ("Day centre", "(7am)", "local walk", "home"). */
export interface RotaCell {
  staff: string[];
  note: string;
}

/**
 * One unit's weekly rota (Monday to Sunday), laid out like the paper rota:
 * a row per day and shift, a column per flat, plus Admin and Notes columns.
 * Managers create and change it; everyone else can only read it.
 */
export interface RotaWeek {
  id: string;
  unit: UnitId;
  /** Monday of the week, YYYY-MM-DD. */
  week: string;
  /** Key: `${date}|${shiftId}|${clientId}` (see `cellKey` in src/lib/rota.ts). */
  cells: Record<string, RotaCell>;
  /** ADMIN column, per date. */
  admin: Record<string, string>;
  /** Right-hand notes column, per date (e.g. "Boogie night 6–7pm, all to attend"). */
  dayNotes: Record<string, string>;
  /** Notes printed under the rota (the yellow lines on the paper rota). */
  footer: string;
  updatedBy: string;
  updated: number;
}

/** Everything that changes. Today it is saved in localStorage. */
export interface CareData {
  v: 5;
  notes: CareNote[];
  incidents: Incident[];
  handovers: Handover[];
  status: Record<string, WhereStatus>;
  checklists: Checklist[];
  rotas: RotaWeek[];
}
