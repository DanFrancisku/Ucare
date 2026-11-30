import type { Role } from '../types';
import { currentShift } from '../lib/rota';
import { useApp, useUser, type View } from '../app/AppState';

export const DemoBar = () => <div className="demo-bar">Demo only – all names and records are made up.</div>;

export function TopBar() {
  const user = useUser();
  const { go } = useApp();
  return (
    <div className="top">
      <div className="brand"><div className="brand-mark">U</div>Ucare</div>
      <button className="who" onClick={() => go('more')}>{user.ic} {user.title}</button>
    </div>
  );
}

type NavItem = [View | '+', string, string];
const NAVS: Record<Role, NavItem[]> = {
  staff: [['home', '🏠', 'My shift'], ['clients', '👥', 'People'], ['+', '＋', 'Add note'], ['rota', '📅', 'Rota'], ['more', '☰', 'More']],
  manager: [['home', '📋', 'Now'], ['clients', '👥', 'People'], ['incidents', '⚠️', 'Incidents'], ['rota', '📅', 'Rota'], ['more', '☰', 'More']],
  director: [['home', '📊', 'Overview'], ['clients', '👥', 'People'], ['rota', '📅', 'Rota'], ['more', '☰', 'More']],
  family: [['home', '👪', 'Updates'], ['more', '☰', 'More']],
};

export function BottomNav() {
  const user = useUser();
  const { nav, go, openSheet } = useApp();
  const tap = (v: View | '+') => {
    if (v === '+') return openSheet('note');
    go(v, v === 'clients' ? { unit: user.unit || 'all' } : v === 'rota' ? { rotaWeek: null, day: (new Date().getDay() + 6) % 7, shift: currentShift() } : {});
  };
  return (
    <nav className="nav">
      <div className="nav-in">
        {NAVS[user.role].map(([k, ic, l]) => (
          <button
            key={k}
            className={`${k === '+' ? 'plus' : ''} ${nav.view === k || (k === 'clients' && nav.view === 'client') ? 'on' : ''}`}
            onClick={() => tap(k)}
          >
            <span className="ic">{ic}</span>
            {l}
          </button>
        ))}
      </div>
    </nav>
  );
}
