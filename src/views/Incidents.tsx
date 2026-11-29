import { useApp } from '../app/AppState';
import { useData } from '../store/CareDataContext';
import { IncidentCard } from '../components/IncidentCard';

/** Manager's incident list, open or reviewed. */
export function Incidents() {
  const { nav, go } = useApp();
  const db = useData();
  const list = db.incidents.filter((i) => (nav.incFilter === 'open' ? !i.reviewed : i.reviewed)).sort((a, b) => b.time - a.time);
  return (
    <div className="page">
      <h1>Incidents</h1>
      <p className="sub">ABC records: what happened before, the behaviour, and after.</p>
      <div className="tabs">
        <button className={nav.incFilter === 'open' ? 'on' : ''} onClick={() => go('incidents', { incFilter: 'open' })}>To review</button>
        <button className={nav.incFilter === 'done' ? 'on' : ''} onClick={() => go('incidents', { incFilter: 'done' })}>Reviewed</button>
      </div>
      {list.length ? list.map((i) => <IncidentCard key={i.id} incident={i} />) : <div className="empty">Nothing here.</div>}
    </div>
  );
}
