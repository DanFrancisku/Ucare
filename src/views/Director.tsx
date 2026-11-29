import { CLIENTS, COMPANY, UNITS, getClient } from '../data/demo';
import type { Level } from '../types';
import { D, NOW, isToday } from '../lib/time';
import { currentShift, rota, staffOnShift } from '../lib/rota';
import { useData } from '../store/CareDataContext';
import { UnitTag } from '../components/badges';

/** Director's read-only company overview. */
export function Director() {
  const db = useData();
  const tn = db.notes.filter((n) => isToday(n.time));
  const week = db.incidents.filter((i) => i.time > NOW - 7 * D);
  const byUnit = (u: string) => tn.filter((n) => getClient(n.client).unit === u).length;
  const max = Math.max(1, ...UNITS.map((u) => byUnit(u.id)));
  const covered = CLIENTS.filter((c) => tn.some((n) => n.client === c.id)).length;
  const onShift = staffOnShift(rota(0, currentShift()));
  return (
    <div className="page">
      <h1>Company overview</h1>
      <p className="sub">{COMPANY} · all units</p>
      <div className="stats">
        <div className="stat"><b>{CLIENTS.length}</b><span className="small muted">People / flats (demo)</span></div>
        <div className="stat"><b>{onShift}</b><span className="small muted">Staff on shift now</span></div>
        <div className="stat"><b>{Math.round((covered / CLIENTS.length) * 100)}%</b><span className="small muted">Daily note coverage</span></div>
        <div className="stat"><b>{week.length}</b><span className="small muted">Incidents this week</span></div>
      </div>
      <h2>Care notes today by unit</h2>
      <div className="card">
        {UNITS.map((u) => {
          const n = byUnit(u.id);
          return (
            <div key={u.id} style={{ margin: '8px 0' }}>
              <div className="row small"><b className="grow">{u.name}</b>{n}</div>
              <div className="bar"><i style={{ width: `${(n / max) * 100}%`, background: u.color }} /></div>
            </div>
          );
        })}
      </div>
      <h2>Incidents this week</h2>
      <div className="card">
        <table>
          <tbody>
            <tr><th>Unit</th><th>Low</th><th>Med</th><th>High</th><th>Reviewed</th></tr>
            {UNITS.map((u) => {
              const l = week.filter((i) => getClient(i.client).unit === u.id);
              const c = (v: Level) => l.filter((i) => i.level === v).length;
              return (
                <tr key={u.id}>
                  <td><UnitTag unit={u.id} /></td>
                  <td>{c('Low')}</td><td>{c('Medium')}</td><td>{c('High')}</td>
                  <td>{l.filter((i) => i.reviewed).length}/{l.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small muted">Directors see summaries and cannot change records. In the real app: CQC reports and staff training status.</p>
    </div>
  );
}
