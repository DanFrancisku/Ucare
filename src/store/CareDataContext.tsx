import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CareData, CareNote, Checklist, Handover, Incident, Level, RotaWeek, WhereKey } from '../types';
import { uid } from '../lib/time';
import { repository } from '.';
import { upsertChecklist } from './checklists';

export type NewNote = Pick<CareNote, 'client' | 'staff' | 'shift' | 'mood' | 'text' | 'family'>;
export type NewIncident = Pick<Incident, 'client' | 'staff' | 'a' | 'b' | 'c'> & { level: Level };
export type NewHandover = Pick<Handover, 'client' | 'staff' | 'shift' | 'text'>;
export type NewChecklist = Omit<Checklist, 'id' | 'time'>;

interface CareDataApi {
  data: CareData | null;
  addNote(n: NewNote): Promise<void>;
  addIncident(i: NewIncident): Promise<void>;
  addHandover(h: NewHandover): Promise<void>;
  saveChecklist(c: NewChecklist): Promise<void>;
  /** Save a unit's weekly rota; stamps who changed it and when. */
  saveRota(r: RotaWeek, by: string): Promise<void>;
  reviewIncident(id: string, reviewer: string, reviewNote: string): Promise<void>;
  setWhere(clientId: string, where: WhereKey, by: string): Promise<void>;
  reset(): Promise<void>;
}

const Ctx = createContext<CareDataApi | null>(null);

/** Holds the care records in React state and writes changes through the repository. */
export function CareDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CareData | null>(null);

  useEffect(() => {
    repository.load().then(setData);
  }, []);

  const addNote = useCallback(async (n: NewNote) => {
    const note: CareNote = { id: uid(), ...n, time: Date.now() };
    await repository.addNote(note);
    setData((d) => d && { ...d, notes: [...d.notes, note] });
  }, []);

  const addIncident = useCallback(async (i: NewIncident) => {
    const incident: Incident = { id: uid(), ...i, time: Date.now(), reviewed: false };
    await repository.addIncident(incident);
    setData((d) => d && { ...d, incidents: [...d.incidents, incident] });
  }, []);

  const addHandover = useCallback(async (h: NewHandover) => {
    const handover: Handover = { id: uid(), ...h, time: Date.now() };
    await repository.addHandover(handover);
    setData((d) => d && { ...d, handovers: [...d.handovers, handover] });
  }, []);

  const saveChecklist = useCallback(async (c: NewChecklist) => {
    const checklist: Checklist = { id: uid(), ...c, time: Date.now() };
    await repository.saveChecklist(checklist);
    setData((d) => d && { ...d, checklists: upsertChecklist(d.checklists, checklist) });
  }, []);

  const saveRota = useCallback(async (r: RotaWeek, by: string) => {
    const rota: RotaWeek = { ...r, updatedBy: by, updated: Date.now() };
    await repository.saveRota(rota);
    setData((d) => d && { ...d, rotas: [...d.rotas.filter((x) => x.id !== rota.id), rota] });
  }, []);

  const reviewIncident = useCallback(async (id: string, reviewer: string, reviewNote: string) => {
    await repository.reviewIncident(id, { reviewer, reviewNote });
    setData((d) => d && { ...d, incidents: d.incidents.map((i) => (i.id === id ? { ...i, reviewed: true, reviewer, reviewNote } : i)) });
  }, []);

  const setWhere = useCallback(async (clientId: string, where: WhereKey, by: string) => {
    const status = { where, time: Date.now(), by };
    await repository.setWhere(clientId, status);
    setData((d) => d && { ...d, status: { ...d.status, [clientId]: status } });
  }, []);

  const reset = useCallback(async () => {
    setData(await repository.reset());
  }, []);

  const api = useMemo(
    () => ({ data, addNote, addIncident, addHandover, saveChecklist, saveRota, reviewIncident, setWhere, reset }),
    [data, addNote, addIncident, addHandover, saveChecklist, saveRota, reviewIncident, setWhere, reset],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useCareData(): CareDataApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCareData must be used inside CareDataProvider');
  return v;
}

/** For views that only render after data has loaded. */
export function useData(): CareData {
  const { data } = useCareData();
  if (!data) throw new Error('Care data not loaded yet');
  return data;
}
