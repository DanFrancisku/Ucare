import { COMPANY, getClient, getUnit } from '../data/demo';
import { firstName, fmtDay, fmtT } from '../lib/time';
import { useUser } from '../app/AppState';
import { useToast } from '../app/Toast';
import { useData } from '../store/CareDataContext';
import { Avatar, noteColor } from '../components/badges';

/** Family view: only notes staff chose to share. */
export function Family() {
  const user = useUser();
  const toast = useToast();
  const db = useData();
  const c = getClient(user.client!);
  const notes = db.notes.filter((n) => n.client === c.id && n.family).sort((a, b) => b.time - a.time);
  return (
    <div className="page">
      <h1>Hello, {firstName(user.name)} 👋</h1>
      <p className="sub">Updates about {firstName(c.name)}, shared by the team.</p>
      <div className="card row">
        <Avatar client={c} />
        <div className="grow">
          <b>{c.name}</b>
          <div className="small muted">{c.flat} · {getUnit(c.unit).name} unit · {COMPANY}</div>
        </div>
      </div>
      <h2>Shared updates</h2>
      {notes.length ? (
        notes.map((n) => (
          <div key={n.id} className="card note" style={noteColor(getUnit(c.unit).color)}>
            <div className="meta">{n.shift} shift · {fmtDay(n.time)} {fmtT(n.time)} {n.mood}</div>
            <div className="text">{n.text}</div>
          </div>
        ))
      ) : (
        <div className="empty">No updates yet.</div>
      )}
      <button className="btn light full" onClick={() => toast('Messaging comes in the next version')}>💬 Message the team</button>
      <p className="small muted" style={{ marginTop: 12 }}>Families only see notes that staff choose to share.</p>
    </div>
  );
}
