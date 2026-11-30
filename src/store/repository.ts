import type { CareData, CareNote, Checklist, Handover, Incident, RotaWeek, WhereStatus } from '../types';

/**
 * The one place the app reads and writes care records.
 *
 * Today `localRepository` keeps everything in this browser's localStorage.
 * When the backend is added, write a `supabaseRepository` with the same
 * methods (each one maps to a single insert/update) and switch it in
 * `src/store/index.ts`. Nothing in the views needs to change.
 */
export interface CareRepository {
  load(): Promise<CareData>;
  addNote(note: CareNote): Promise<void>;
  addIncident(incident: Incident): Promise<void>;
  addHandover(handover: Handover): Promise<void>;
  /** Adds the sheet, or replaces the one for the same kind/flat/date/shift. */
  saveChecklist(checklist: Checklist): Promise<void>;
  /** Adds or replaces one unit's weekly rota (managers only). */
  saveRota(rota: RotaWeek): Promise<void>;
  reviewIncident(id: string, review: { reviewer: string; reviewNote: string }): Promise<void>;
  setWhere(clientId: string, status: WhereStatus): Promise<void>;
  /** Demo only: put the fake data back. */
  reset(): Promise<CareData>;
}
