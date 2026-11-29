import { CLIENTS, DC_TIME, getUnit } from '../data/demo';
import { D, NOW, goesDC } from '../lib/time';
import { SHIFTS, rota } from '../lib/rota';
import { useApp, useUser } from '../app/AppState';
import { Avatar, RatioPill } from '../components/badges';
import { UnitTabs } from '../components/UnitTabs';

/** Who works in which flat, by day and shift, for one unit. */
export function Rota() {
  const user = useUser();
  const { nav, go } = useApp();
  const unit = nav.unit === 'all' ? user.unit || 'alpha' : nav.unit;
  const days = [...Array(7)].map((_, i) => NOW + i * D);
  const r = rota(nav.day, nav.shift), sh = SHIFTS[nav.shift];
  const list = CLIENTS.filter((c) => c.unit === unit);
  const total = list.reduce((a, c) => a + r[c.id].length, 0);
  return (
    <div className="page">
      <h1>Rota</h1>
      <p className="sub">Who works in which flat, by shift.</p>
      <UnitTabs withAll={false} />
      <div className="tabs">
        {days.map((d, i) => (
          <button key={i} className={nav.day === i ? 'on' : ''} onClick={() => go('rota', { day: i })}>
            {i === 0 ? 'Today' : new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}
          </button>
        ))}
      </div>
      <div className="tabs">
        {SHIFTS.map((s) => (
          <button key={s.id} className={nav.shift === s.id ? 'on' : ''} onClick={() => go('rota', { shift: s.id })}>
            {s.name} {s.time}
          </button>
        ))}
      </div>
      <div className="card">
        <div className="small muted" style={{ marginBottom: 4 }}>
          {getUnit(unit).name} · {sh.name} {sh.time} · {total} staff
        </div>
        {list.map((c) => {
          const me = r[c.id].includes(user.name);
          return (
            <div key={c.id} className={`flat ${me ? 'me' : ''}`}>
              <Avatar client={c} />
              <div className="grow">
                <b>{c.flat}</b> – {c.name} <RatioPill client={c} />
                <div>
                  {r[c.id].map((n, k) => (
                    <span key={k}>
                      {k > 0 && ' · '}
                      {n === user.name ? <b>{n} (you)</b> : n}
                    </span>
                  ))}
                </div>
                {nav.shift === 0 && goesDC(c, days[nav.day]) && <div className="small muted">🏢 Day centre {DC_TIME}</div>}
              </div>
            </div>
          );
        })}
      </div>
      <p className="small muted">Night shift: 1 waking staff per flat. Demo rota – in the real app managers build and change it here.</p>
    </div>
  );
}
