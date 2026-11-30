import type { Client } from '../types';
import { WHERE, whereLabel } from '../data/demo';
import { firstName, fmtT } from '../lib/time';
import { useCareData, useData } from '../store/CareDataContext';
import { useUser } from '../app/AppState';
import { useToast } from '../app/Toast';

/** "Where is X now?" buttons: in flat, day centre, out, appointment. */
export function WhereButtons({ client }: { client: Client }) {
  const s = useData().status[client.id];
  const { setWhere } = useCareData();
  const user = useUser();
  const toast = useToast();
  return (
    <>
      <div className="where">
        {WHERE.map(([k, l]) => (
          <button
            key={k}
            className={s.where === k ? 'on' : ''}
            onClick={async () => {
              await setWhere(client.id, k, user.name);
              toast(firstName(client.name) + ': ' + whereLabel(k));
            }}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="small muted" style={{ marginTop: 6 }}>Updated {fmtT(s.time)} by {s.by}</div>
    </>
  );
}
