import { CLIENTS, HANDOVER_SHIFTS } from '../data/demo';
import { currentShift, myShift, noteShift } from '../lib/rota';
import { useApp, useUser } from '../app/AppState';
import { useData } from '../store/CareDataContext';
import { RotaCellForm, RotaDayForm } from './RotaForms';
import { HandoverForm, IncidentForm, NoteForm, ReviewForm } from './forms';
import { ChecklistForm } from './ChecklistForm';

/** Shows whichever form sheet is open, with fresh form state each time. */
export function ActiveSheet() {
  const user = useUser();
  const { nav } = useApp();
  const db = useData();
  if (!nav.sheet) return null;
  const { type, ref } = nav.sheet;
  if (type === 'review') return <ReviewForm key={ref} incidentId={ref!} />;
  if (type === 'rota-cell') return <RotaCellForm key={ref} cell={ref!} />;
  if (type === 'rota-day') return <RotaDayForm key={ref} target={ref!} />;
  const ms = user.role === 'staff' ? myShift(db.rotas, user.name) : null;
  const client = ref || (ms ? ms.client.id : CLIENTS[0].id);
  if (type === 'note') return <NoteForm client={client} shift={(ms ? ms.shift : noteShift()).name} />;
  if (type === 'incident') return <IncidentForm client={client} />;
  if (type === 'ck-handover') return <ChecklistForm kind="handover" client={client} />;
  if (type === 'ck-cleaning') return <ChecklistForm kind="cleaning" client={client} />;
  return <HandoverForm client={client} shift={HANDOVER_SHIFTS[currentShift()]} />;
}
