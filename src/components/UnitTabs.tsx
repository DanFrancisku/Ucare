import { UNITS } from '../data/demo';
import { useApp } from '../app/AppState';

/** Unit filter. Shared across screens, like in the original demo. */
export function UnitTabs({ withAll = true }: { withAll?: boolean }) {
  const { nav, go } = useApp();
  return (
    <div className="tabs">
      {withAll && (
        <button className={nav.unit === 'all' ? 'on' : ''} onClick={() => go(nav.view, { unit: 'all' })}>All units</button>
      )}
      {UNITS.map((u) => (
        <button key={u.id} className={nav.unit === u.id ? 'on' : ''} onClick={() => go(nav.view, { unit: u.id })}>
          {u.name}
        </button>
      ))}
    </div>
  );
}
