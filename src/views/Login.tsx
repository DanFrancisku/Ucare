import type { Role } from '../types';
import { COMPANY, USERS } from '../data/demo';
import { useApp } from '../app/AppState';
import { DemoBar } from '../components/Layout';

/** Demo sign-in: pick a role. Becomes real Supabase login later. */
export function Login() {
  const { login } = useApp();
  return (
    <>
      <DemoBar />
      <div className="login">
        <div className="logo"><div className="brand-mark">U</div><span>Ucare</span></div>
        <p className="sub">Simple, safe care records for supported living and care homes.</p>
        <h2>Choose a demo user</h2>
        {(Object.entries(USERS) as [Role, (typeof USERS)[Role]][]).map(([k, u]) => (
          <button key={k} className="role" onClick={() => login(k)}>
            <span className="ic">{u.ic}</span>
            <span className="grow">
              <b>{u.title}</b> – {u.name}
              <br />
              <span className="small muted">{u.desc}</span>
            </span>
            <span>›</span>
          </button>
        ))}
        <p className="small muted" style={{ marginTop: 20 }}>
          Company in demo: <b>{COMPANY}</b> · 4 units · each person has their own flat
        </p>
      </div>
    </>
  );
}
