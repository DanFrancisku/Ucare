import { DC_TIME, getUnit } from '../data/demo';
import { firstName, goesDC, isToday } from '../lib/time';
import { myShift } from '../lib/rota';
import { useApp, useUser } from '../app/AppState';
import { useData } from '../store/CareDataContext';
import { WhereButtons } from '../components/WhereButtons';
import { QuickActions } from '../components/QuickActions';
import { NoteCard } from '../components/NoteCard';
import { HandoverCard } from '../components/HandoverCard';

/** Support worker's home: today's shift, their person, quick actions. */
export function StaffHome() {
  const user = useUser();
  const { go } = useApp();
  const db = useData();
  const ms = myShift(user.name);
  if (!ms)
    return (
      <div className="page">
        <h1>Hello 👋</h1>
        <div className="empty">You are not on the rota today.</div>
      </div>
    );
  const c = ms.client, unit = getUnit(c.unit), first = firstName(c.name);
  const notes = db.notes.filter((n) => n.client === c.id && isToday(n.time)).sort((a, b) => b.time - a.time);
  const ho = db.handovers.filter((h) => h.client === c.id).sort((a, b) => b.time - a.time)[0];
  return (
    <div className="page">
      <h1>Hello, {firstName(user.name)} 👋</h1>
      <p className="sub">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <div className="card" style={{ background: unit.color, color: '#fff', border: 0 }}>
        <div className="small" style={{ opacity: 0.9 }}>Your shift today · {ms.shift.name} {ms.shift.time}</div>
        <div style={{ fontSize: 20, fontWeight: 800 }}>{c.name} · {c.flat}</div>
        <div className="small" style={{ opacity: 0.9 }}>
          {unit.name} unit · {c.ratio}:1 support{ms.with.length ? ' · with ' + ms.with.join(', ') : ' · you are the only worker'}
        </div>
      </div>
      {goesDC(c) ? (
        <div className="card" style={{ background: 'var(--soft)', borderColor: '#c9dfe9' }}>
          🏢 <b>Day centre today</b> {DC_TIME}
          <div className="small muted">Take {first} to day centre and collect at the end.</div>
        </div>
      ) : (
        <div className="card">
          🏠 <b>No day centre today</b>
          <div className="small muted">{first} stays in the flat. Plan activities together.</div>
        </div>
      )}
      <h2>Where is {first} now?</h2>
      <WhereButtons client={c} />
      <h2>Quick actions</h2>
      <QuickActions clientId={c.id} />
      <h2>Last handover for {c.flat}</h2>
      {ho ? <HandoverCard handover={ho} /> : <div className="empty">No handover yet.</div>}
      <h2>Today's notes for {first}</h2>
      {notes.length ? (
        notes.map((n) => <NoteCard key={n.id} note={n} showClient={false} />)
      ) : (
        <div className="card" style={{ background: '#fdf0dc', borderColor: '#f0d3a6' }}>⏰ No note yet today. Please add one.</div>
      )}
      <button className="btn light full" onClick={() => go('client', { client: c.id, tab: 'notes' })}>
        Open {first}'s profile
      </button>
    </div>
  );
}
