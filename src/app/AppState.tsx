import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { ChecklistKind, DemoUser, Role, UnitId } from '../types';
import { USERS } from '../data/demo';

export type View = 'home' | 'clients' | 'client' | 'rota' | 'incidents' | 'more';
export type ClientTab = 'notes' | 'inc' | 'ho' | 'checks';
export type SheetType = 'note' | 'incident' | 'handover' | 'review' | `ck-${ChecklistKind}` | 'rota-cell' | 'rota-day';

/** Screen state. Same fields as the original demo's `S` object. */
export interface Nav {
  view: View;
  unit: UnitId | 'all';
  client: string | null;
  tab: ClientTab;
  day: number;
  shift: number;
  incFilter: 'open' | 'done';
  q: string;
  sheet: { type: SheetType; ref?: string } | null;
  /** Which paper form the Checklists tab shows, and for which date (handover) or week (cleaning). */
  ck: ChecklistKind;
  ckDate: string | null;
  /** Rota: Monday of the week shown (null = this week), and whole-week table or one day as a list. */
  rotaWeek: string | null;
  rotaMode: 'week' | 'day';
}

const START: Nav = { view: 'home', unit: 'all', client: null, tab: 'notes', day: 0, shift: 0, incFilter: 'open', q: '', sheet: null, ck: 'handover', ckDate: null, rotaWeek: null, rotaMode: 'week' };

interface AppStateApi {
  /** The signed-in demo user. Becomes the Supabase auth user + profile later. */
  user: DemoUser | null;
  nav: Nav;
  go(view: View, extra?: Partial<Nav>): void;
  /** Change screen state without moving to another view or scrolling. */
  set(extra: Partial<Nav>): void;
  openSheet(type: SheetType, ref?: string): void;
  closeSheet(): void;
  login(role: Role): void;
  logout(): void;
}

const Ctx = createContext<AppStateApi | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [nav, setNav] = useState<Nav>(START);

  const go = useCallback(
    (view: View, extra: Partial<Nav> = {}) => {
      setNav((n) => {
        const next = { ...n, view, ...extra };
        // The rota is always shown for one unit.
        if (view === 'rota' && next.unit === 'all') next.unit = user?.unit || 'alpha';
        return next;
      });
      window.scrollTo(0, 0);
    },
    [user],
  );
  const set = useCallback((extra: Partial<Nav>) => setNav((n) => ({ ...n, ...extra })), []);
  const openSheet = useCallback((type: SheetType, ref?: string) => setNav((n) => ({ ...n, sheet: { type, ref } })), []);
  const closeSheet = useCallback(() => setNav((n) => ({ ...n, sheet: null })), []);

  const login = useCallback((role: Role) => {
    const u = USERS[role];
    setUser(u);
    setNav((n) => ({ ...n, view: 'home', unit: u.unit || 'all' }));
    window.scrollTo(0, 0);
  }, []);
  const logout = useCallback(() => {
    setUser(null);
    setNav((n) => ({ ...n, view: 'home' }));
    window.scrollTo(0, 0);
  }, []);

  const api = useMemo(
    () => ({ user, nav, go, set, openSheet, closeSheet, login, logout }),
    [user, nav, go, set, openSheet, closeSheet, login, logout],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useApp(): AppStateApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppStateProvider');
  return v;
}

/** For screens that only show once someone is signed in. */
export function useUser(): DemoUser {
  const { user } = useApp();
  if (!user) throw new Error('No signed-in user');
  return user;
}
