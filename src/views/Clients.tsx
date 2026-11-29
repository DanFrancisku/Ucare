import { CLIENTS, getUnit } from '../data/demo';
import { isToday } from '../lib/time';
import { useApp } from '../app/AppState';
import { useData } from '../store/CareDataContext';
import { Avatar, RatioPill, WherePill } from '../components/badges';
import { UnitTabs } from '../components/UnitTabs';

/** People we support, with search and unit filter. */
export function Clients() {
  const { nav, go, set } = useApp();
  const db = useData();
  const q = nav.q.toLowerCase();
  const list = CLIENTS.filter((c) => nav.unit === 'all' || c.unit === nav.unit).filter((c) => !q || c.name.toLowerCase().includes(q));
  return (
    <div className="page">
      <h1>People we support</h1>
      <p className="sub">{CLIENTS.length} people in demo · each has their own flat</p>
      <input placeholder="🔍 Search name" value={nav.q} onChange={(e) => set({ q: e.target.value })} style={{ marginBottom: 12 }} />
      <UnitTabs />
      {list.length ? (
        list.map((c) => {
          const today = db.notes.filter((n) => n.client === c.id && isToday(n.time)).length;
          const inc = db.incidents.some((i) => i.client === c.id && isToday(i.time));
          return (
            <div key={c.id} className="card row" style={{ cursor: 'pointer' }} onClick={() => go('client', { client: c.id, tab: 'notes' })}>
              <Avatar client={c} />
              <div className="grow">
                <b>{c.name}</b> <RatioPill client={c} />
                <div className="small muted">
                  {c.flat} · {getUnit(c.unit).name} · {today} note{today === 1 ? '' : 's'} today
                </div>
                <div style={{ marginTop: 4 }}>
                  <WherePill client={c} /> {inc && <span className="pill bad">Incident today</span>}
                </div>
              </div>
              <span className="muted">›</span>
            </div>
          );
        })
      ) : (
        <div className="empty">No one found.</div>
      )}
    </div>
  );
}
