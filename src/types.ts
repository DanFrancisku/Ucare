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

/** Everything that changes. Today it is saved in localStorage. */
export interface CareData {
  v: 3;
  notes: CareNote[];
  incidents: Incident[];
  handovers: Handover[];
  status: Record<string, WhereStatus>;
}
