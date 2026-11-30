import { CLIENTS } from '../data/demo';
import { useUser } from '../app/AppState';

/** Support workers only see people in their own unit. */
export function ClientSelect({ value, onChange }: { value: string; onChange(v: string): void }) {
  const user = useUser();
  const opts = user.role === 'staff' ? CLIENTS.filter((c) => c.unit === user.unit) : CLIENTS;
  return (
    <>
      <label>Person / flat</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {opts.map((c) => (
          <option key={c.id} value={c.id}>{c.name} – {c.flat}</option>
        ))}
      </select>
    </>
  );
}
