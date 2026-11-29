import type { CSSProperties } from 'react';
import type { Client, UnitId } from '../types';
import { getUnit, whereLabel } from '../data/demo';
import { initials } from '../lib/time';
import { useData } from '../store/CareDataContext';

export const UnitTag = ({ unit }: { unit: UnitId }) => (
  <span className="tag" style={{ background: getUnit(unit).color }}>{getUnit(unit).name}</span>
);

export const Avatar = ({ client }: { client: Client }) => (
  <div className="av" style={{ background: getUnit(client.unit).color }}>{initials(client.name)}</div>
);

export const RatioPill = ({ client }: { client: Client }) => <span className="pill">{client.ratio}:1</span>;

export function WherePill({ client }: { client: Client }) {
  const s = useData().status[client.id];
  const cls = s.where === 'flat' ? 'ok' : s.where === 'appt' ? 'warn' : '';
  return <span className={`pill ${cls}`}>{whereLabel(s.where)}</span>;
}

/** Sets the `--c` colour used by `.note` cards. */
export const noteColor = (c: string) => ({ '--c': c }) as CSSProperties;
