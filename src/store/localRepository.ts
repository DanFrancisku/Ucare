import type { CareData, CareNote, ShiftName } from '../types';
import { seed, seedRotas } from '../data/seed';
import { noteShift } from '../lib/rota';
import type { CareRepository } from './repository';
import { upsertChecklist } from './checklists';

/** Same key as the original single-file demo, so saved demo data carries over. */
const KEY = 'ucare-demo-v2';

function read(): CareData {
  let db: CareData | null = null;
  try {
    db = JSON.parse(localStorage.getItem(KEY) as string);
  } catch {
    /* ignore broken or blocked storage */
  }
  if (db && (db.v as number) === 2) db = fromV2(db);
  if (db && (db.v as number) === 3) db = { ...db, v: 4 as never, checklists: [] };
  if (db && (db.v as number) === 4) db = { ...db, v: 5, rotas: seedRotas() };
  return db && db.v === 5 ? db : seed();
}

/** v2 notes were short entries with a type ("Food & drink"…). Keep them, put the type in the text and work out the shift from the time. */
function fromV2(old: CareData): CareData {
  type V2Note = Omit<CareNote, 'shift'> & { cat?: string; shift?: ShiftName };
  const notes = (old.notes as V2Note[]).map(({ cat, ...n }) => ({
    ...n,
    shift: n.shift || noteShift(n.time).name,
    text: cat ? `${cat}: ${n.text}` : n.text,
  }));
  return { ...old, v: 4 as never, notes, checklists: [] };
}

/** Saved in this browser only. */
export function createLocalRepository(): CareRepository {
  let db = read();
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  };

  return {
    async load() {
      return db;
    },
    async addNote(note) {
      db = { ...db, notes: [...db.notes, note] };
      save();
    },
    async addIncident(incident) {
      db = { ...db, incidents: [...db.incidents, incident] };
      save();
    },
    async addHandover(handover) {
      db = { ...db, handovers: [...db.handovers, handover] };
      save();
    },
    async saveChecklist(checklist) {
      db = { ...db, checklists: upsertChecklist(db.checklists, checklist) };
      save();
    },
    async saveRota(rota) {
      db = { ...db, rotas: [...db.rotas.filter((r) => r.id !== rota.id), rota] };
      save();
    },
    async reviewIncident(id, review) {
      db = { ...db, incidents: db.incidents.map((i) => (i.id === id ? { ...i, reviewed: true, ...review } : i)) };
      save();
    },
    async setWhere(clientId, status) {
      db = { ...db, status: { ...db.status, [clientId]: status } };
      save();
    },
    async reset() {
      db = seed();
      save();
      return db;
    },
  };
}
