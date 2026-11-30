import { CLIENTS, UNITS } from '../data/demo';
import { firstName, isToday } from '../lib/time';
import { SHIFTS, currentShift, rotaNow, staffOnShift } from '../lib/rota';
import { useApp, useUser } from '../app/AppState';
import { useData } from '../store/CareDataContext';
import { RatioPill, UnitTag, WherePill } from '../components/badges';
import { UnitTabs } from '../components/UnitTabs';
import { IncidentCard } from '../components/IncidentCard';
import { ChecklistGaps } from '../components/ChecklistGaps';

/** Manager's "Now" screen: key numbers, who is where, incidents to review. */
export function ManagerHome() {
  const user = useUser();
  const { nav, go } = useApp();
  const db = useData();
  const open = db.incidents.filter((i) => !i.reviewed);
  const todayNotes = db.notes.filter((n) => isToday(n.time));
  const missing = CLIENTS.filter((c) => !todayNotes.some((n) => n.client === c.id));
  const cs = currentShift(), r = rotaNow(db.rotas);
  const onShift = staffOnShift(r);
  const atDC = CLIENTS.filter((c) => db.status[c.id].where === 'dc').length;
  return (
    <div className="page">
      <h1>Good day, {firstName(user.name)} 👋</h1>
      <p className="sub">Right now: {SHIFTS[cs].name} shift {SHIFTS[cs].time}</p>
      <div className="stats">
        <div className="stat"><b>{onShift}</b><span className="small muted">Staff on shift now</span></div>
        <div className="stat">
          <b style={{ color: open.length ? 'var(--bad)' : 'var(--ok)' }}>{open.length}</b>
          <span className="small muted">Incidents to review</span>
        </div>
        <div className="stat"><b>{CLIENTS.length - missing.length}/{CLIENTS.length}</b><span className="small muted">People with a note today</span></div>
        <div className="stat"><b>{atDC}</b><span className="small muted">At day centre now</span></div>
      </div>
      {missing.length > 0 && (
        <div className="card" style={{ marginTop: 10, background: '#fdf0dc', borderColor: '#f0d3a6' }}>
          <b>⏰ No note yet today:</b> {missing.map((c) => c.name).join(', ')}
        </div>
      )}
      <ChecklistGaps />
      <h2>Who is where now</h2>
      <UnitTabs />
      {UNITS.filter((u) => nav.unit === 'all' || nav.unit === u.id).map((u) => (
        <div key={u.id} className="card">
          <div style={{ marginBottom: 4 }}><UnitTag unit={u.id} /></div>
          {CLIENTS.filter((c) => c.unit === u.id).map((c) => (
            <div key={c.id} className="flat" style={{ cursor: 'pointer' }} onClick={() => go('client', { client: c.id, tab: 'notes' })}>
              <div className="grow">
                <b>{c.flat}</b> – {c.name} <RatioPill client={c} />
                <div className="small muted">Staff: {r[c.id].join(', ') || 'nobody on the rota'}</div>
              </div>
              <WherePill client={c} />
            </div>
          ))}
        </div>
      ))}
      <h2>Needs your review</h2>
      {open.length ? open.map((i) => <IncidentCard key={i.id} incident={i} />) : <div className="empty">All incidents reviewed. ✓</div>}
    </div>
  );
}
