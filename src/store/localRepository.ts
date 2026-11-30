import type { CareData } from '../types';
import { seed } from '../data/seed';
import type { CareRepository } from './repository';

/** Same key as the original single-file demo, so saved demo data carries over. */
const KEY = 'ucare-demo-v2';

function read(): CareData {
  let db: CareData | null = null;
  try {
    db = JSON.parse(localStorage.getItem(KEY) as string);
  } catch {
    /* ignore broken or blocked storage */
  }
  return db && db.v === 2 ? db : seed();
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
