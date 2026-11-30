import type { Incident } from '../types';
import { getClient } from '../data/demo';
import { fmtDay, fmtT } from '../lib/time';
import { useApp, useUser } from '../app/AppState';
import { UnitTag, noteColor } from './badges';

/** ABC incident with review status. Managers can review open ones. */
export function IncidentCard({ incident: i }: { incident: Incident }) {
  const user = useUser();
  const { openSheet } = useApp();
  const c = getClient(i.client);
  const cls = i.level === 'High' ? 'bad' : i.level === 'Medium' ? 'warn' : 'ok';
  const canReview = user.role === 'manager' && !i.reviewed;
  return (
    <div className="card note" style={noteColor('var(--bad)')}>
      <div className="row">
        <div className="grow">
          <b>{c.name}</b> <UnitTag unit={c.unit} />
          <div className="small muted">
            {c.flat} · {fmtDay(i.time)} {fmtT(i.time)} · by {i.staff}
          </div>
        </div>
        <span className={`pill ${cls}`}>{i.level}</span>
      </div>
      <p className="small" style={{ margin: '8px 0 2px' }}><b>A – Before:</b> {i.a}</p>
      <p className="small" style={{ margin: '2px 0' }}><b>B – Behaviour:</b> {i.b}</p>
      <p className="small" style={{ margin: '2px 0 8px' }}><b>C – After:</b> {i.c}</p>
      {i.reviewed ? (
        <>
          <div className="pill ok">✓ Reviewed by {i.reviewer}</div>
          {i.reviewNote && <p className="small muted" style={{ margin: '6px 0 0' }}>Action: {i.reviewNote}</p>}
        </>
      ) : (
        <div className="pill warn">Waiting for manager review</div>
      )}
      {canReview && (
        <button className="btn full" style={{ marginTop: 10 }} onClick={() => openSheet('review', i.id)}>
          Review incident
        </button>
      )}
    </div>
  );
}
