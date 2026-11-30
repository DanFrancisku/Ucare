import { DC_TIME, getClient } from '../data/demo';
import { firstName } from '../lib/time';
import { SHIFTS, currentShift, rotaNow } from '../lib/rota';
import { useApp, useUser, type ClientTab } from '../app/AppState';
import { useData } from '../store/CareDataContext';
import { Avatar, RatioPill, UnitTag, WherePill } from '../components/badges';
import { WhereButtons } from '../components/WhereButtons';
import { QuickActions } from '../components/QuickActions';
import { NoteCard } from '../components/NoteCard';
import { IncidentCard } from '../components/IncidentCard';
import { HandoverCard } from '../components/HandoverCard';
import { ChecklistButtons } from '../components/ChecklistButtons';
import { ChecklistView } from '../components/ChecklistView';

/** One person's profile: who is with them, about them, notes / incidents / handovers. */
export function ClientProfile() {
  const user = useUser();
  const { nav, go } = useApp();
  const db = useData();
  const c = getClient(nav.client!);
  const first = firstName(c.name);
  const notes = db.notes.filter((n) => n.client === c.id).sort((a, b) => b.time - a.time);
  const incs = db.incidents.filter((i) => i.client === c.id).sort((a, b) => b.time - a.time);
  const hos = db.handovers.filter((h) => h.client === c.id).sort((a, b) => b.time - a.time);
  const cs = currentShift();
  const now = rotaNow(db.rotas)[c.id];
  const canWrite = user.role === 'staff' || user.role === 'manager';
  const tab = (t: ClientTab, label: string) => (
    <button className={nav.tab === t ? 'on' : ''} onClick={() => go('client', { tab: t })}>{label}</button>
  );
  return (
    <div className="page">
      <button className="back" onClick={() => go(user.role === 'staff' ? 'home' : 'clients')}>‹ Back</button>
      <div className="row" style={{ marginBottom: 12 }}>
        <Avatar client={c} />
        <div className="grow">
          <h1 style={{ margin: 0 }}>{c.name}</h1>
          <div className="small muted">
            Age {c.age} · {c.flat} · <UnitTag unit={c.unit} /> <RatioPill client={c} />
          </div>
        </div>
      </div>
      <div className="card">
        <div className="row">
          <div className="grow">
            <b>On shift now ({SHIFTS[cs].name})</b>
            <div className="small">{now.join(', ')}</div>
          </div>
          <WherePill client={c} />
        </div>
        <div className="small muted" style={{ marginTop: 6 }}>
          🏢 Day centre: {c.dc.length ? c.dc.join(', ') + ' · ' + DC_TIME : 'No – stays in flat'}
        </div>
      </div>
      {canWrite && (
        <>
          <h2>Where is {first} now?</h2>
          <WhereButtons client={c} />
        </>
      )}
      <h2>About {first}</h2>
      <div className="info">
        <div className="card"><h4>💬 Communication</h4><p>{c.comm}</p></div>
        <div className="card"><h4>⭐ Likes</h4><p>{c.likes}</p></div>
        <div className="card"><h4>⚡ Triggers</h4><p>{c.triggers}</p></div>
        <div className="card"><h4>🌿 What helps</h4><p>{c.calm}</p></div>
      </div>
      {canWrite && <QuickActions clientId={c.id} style={{ marginTop: 12 }} />}
      {canWrite && (
        <>
          <h2>This shift's checklists for {c.flat}</h2>
          <ChecklistButtons clientId={c.id} />
        </>
      )}
      <div className="tabs" style={{ marginTop: 16 }}>
        {tab('notes', `Notes (${notes.length})`)}
        {tab('inc', `Incidents (${incs.length})`)}
        {tab('ho', `Handovers (${hos.length})`)}
        {tab('checks', 'Checklists')}
      </div>
      {nav.tab === 'notes'
        ? notes.length ? notes.map((n) => <NoteCard key={n.id} note={n} showClient={false} />) : <div className="empty">No notes yet.</div>
        : nav.tab === 'inc'
          ? incs.length ? incs.map((i) => <IncidentCard key={i.id} incident={i} />) : <div className="empty">No incidents. 🎉</div>
          : nav.tab === 'checks' ? <ChecklistView clientId={c.id} />
          : hos.length ? hos.map((h) => <HandoverCard key={h.id} handover={h} metaClass="meta small muted" />) : <div className="empty">No handovers yet.</div>}
    </div>
  );
}
