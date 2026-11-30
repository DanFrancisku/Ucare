import { useApp, useUser } from '../app/AppState';
import { useToast } from '../app/Toast';
import { useCareData } from '../store/CareDataContext';

export function More() {
  const user = useUser();
  const { logout } = useApp();
  const { reset } = useCareData();
  const toast = useToast();
  return (
    <div className="page">
      <h1>More</h1>
      <div className="card"><b>{user.name}</b><div className="small muted">{user.title}</div></div>
      <button className="btn light full" style={{ marginBottom: 10 }} onClick={logout}>↩ Switch demo user</button>
      <button className="btn light full" style={{ marginBottom: 10 }} onClick={async () => { await reset(); toast('Demo data reset'); }}>♻ Reset demo data</button>
      <h2>Coming in later versions</h2>
      <div className="card small">
        💊 Medication records (MAR)<br />⏱ Clock in / out<br />🎓 Staff training tracker<br />💬 Family messages<br />📄 CQC reports &amp; PDF export<br />🔔 Notifications
      </div>
      <h2>Safety (real app)</h2>
      <div className="card small">
        🔒 Records cannot be deleted, only corrected<br />👀 Every change is logged (who and when)<br />🇬🇧 Data stored on UK servers<br />🔑 Each role sees only what it needs
      </div>
    </div>
  );
}
