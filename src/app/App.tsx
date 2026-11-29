import { useApp } from './AppState';
import { useCareData } from '../store/CareDataContext';
import { BottomNav, DemoBar, TopBar } from '../components/Layout';
import { ActiveSheet } from '../sheets/ActiveSheet';
import { Login } from '../views/Login';
import { StaffHome } from '../views/StaffHome';
import { ManagerHome } from '../views/ManagerHome';
import { Director } from '../views/Director';
import { Family } from '../views/Family';
import { Clients } from '../views/Clients';
import { ClientProfile } from '../views/ClientProfile';
import { Rota } from '../views/Rota';
import { Incidents } from '../views/Incidents';
import { More } from '../views/More';

const HOME = { staff: StaffHome, manager: ManagerHome, director: Director, family: Family };

export function App() {
  const { user, nav } = useApp();
  const { data } = useCareData();
  if (!user) return <Login />;
  if (!data) return <div className="empty">Loading…</div>;

  const View =
    nav.view === 'home' ? HOME[user.role]
    : nav.view === 'clients' ? Clients
    : nav.view === 'client' ? ClientProfile
    : nav.view === 'rota' ? Rota
    : nav.view === 'incidents' ? Incidents
    : More;

  return (
    <>
      <DemoBar />
      <TopBar />
      <View />
      <BottomNav />
      <ActiveSheet />
    </>
  );
}
