import { useEffect, useState } from 'react';
import { CLIENTS, getUnit } from '../data/demo';
import type { RotaWeek, UnitId } from '../types';
import { SHIFTS, cellKey, clientInitials, copyRota, emptyRota, findRota, getCell, isGap, isHome, myWeek, thisWeek, weekDates } from '../lib/rota';
import { ROTA_COLOURS, downloadFile, rotaPdf, rotaTitle, shareRotaPdf } from '../lib/rotaPdf';
import { WEEK_DAYS, addDays, dateKey, fmtDate } from '../lib/checklists';
import { useApp, useUser } from '../app/AppState';
import { useToast } from '../app/Toast';
import { useCareData, useData } from '../store/CareDataContext';
import { Avatar, RatioPill } from '../components/badges';
import { UnitTabs } from '../components/UnitTabs';

const rgb = (c: number[]) => `rgb(${c.join(',')})`;
const SHIFT_LABEL = ['AM', 'PM', 'Night'];

/** Weekly rota for one unit, laid out like the paper rota. Managers create and change it; everyone can see, download and share it. */
export function Rota() {
  const user = useUser();
  const { nav, set } = useApp();
  const db = useData();
  const { saveRota } = useCareData();
  const toast = useToast();
  const canEdit = user.role === 'manager';
  const unit: UnitId = user.role === 'staff' ? user.unit! : nav.unit === 'all' ? user.unit || 'alpha' : nav.unit;
  const week = nav.rotaWeek || thisWeek();
  const rota = findRota(db.rotas, unit, week);
  const last = findRota(db.rotas, unit, addDays(week, -7));
  const [busy, setBusy] = useState(false);

  // Load the PDF maker in the background, so Share opens straight away when tapped.
  useEffect(() => {
    import('jspdf');
    import('jspdf-autotable');
  }, []);

  const create = async (from?: RotaWeek) => {
    await saveRota(from ? copyRota(from, week, user.name) : emptyRota(unit, week, user.name), user.name);
    toast(from ? "Last week's rota copied – tap any box to change it" : 'New rota made – tap a box to add staff');
  };
  const pdf = async (share: boolean) => {
    if (!rota || busy) return;
    setBusy(true);
    try {
      if (!share) {
        downloadFile(await rotaPdf(rota));
        toast('PDF downloaded ✓');
      } else {
        const res = await shareRotaPdf(rota);
        if (res === 'downloaded') toast('PDF downloaded – attach it in the WhatsApp chat that opened');
        if (res === 'shared') toast('Rota shared ✓');
      }
    } catch {
      toast('Sorry, the PDF could not be made. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <h1>Rota</h1>
      <p className="sub">
        {canEdit ? 'Make the weekly rota and change it any time. Tap a box to add or change staff.' : user.role === 'staff' ? 'Your shifts and the whole rota for your unit.' : 'Weekly rota for each unit.'}
      </p>
      {user.role !== 'staff' && <UnitTabs withAll={false} />}
      <div className="datenav">
        <button onClick={() => set({ rotaWeek: addDays(week, -7) })} aria-label="Previous week">‹</button>
        <b>
          {getUnit(unit).name} · week starting {fmtDate(week, { weekday: 'short', day: 'numeric', month: 'short' })}
          {week === thisWeek() && <span className="pill" style={{ marginLeft: 6 }}>This week</span>}
        </b>
        <button onClick={() => set({ rotaWeek: addDays(week, 7) })} aria-label="Next week">›</button>
      </div>

      {!rota ? (
        canEdit ? (
          <div className="card">
            <b>No rota for this week yet</b>
            <div className="small muted" style={{ marginBottom: 12 }}>Start from last week's rota and change what is different, or start with an empty one.</div>
            {last && <button className="btn full" style={{ marginBottom: 10 }} onClick={() => create(last)}>📋 Copy last week's rota</button>}
            <button className={`btn full ${last ? 'light' : ''}`} onClick={() => create()}>＋ Create an empty rota</button>
          </div>
        ) : (
          <div className="empty">The manager has not made the rota for this week yet.</div>
        )
      ) : (
        <>
          {user.role === 'staff' && <MyShifts week={week} />}
          <div className="tabs">
            <button className={nav.rotaMode === 'week' ? 'on' : ''} onClick={() => set({ rotaMode: 'week' })}>Whole week</button>
            <button className={nav.rotaMode === 'day' ? 'on' : ''} onClick={() => set({ rotaMode: 'day' })}>One day</button>
          </div>
          {nav.rotaMode === 'week' ? <WeekTable rota={rota} canEdit={canEdit} /> : <DayList rota={rota} canEdit={canEdit} />}
          <Footer rota={rota} canEdit={canEdit} />
          <div className="ck-btns" style={{ marginTop: 12 }}>
            <button onClick={() => pdf(false)} disabled={busy}><span className="ic">⬇️</span>Download PDF</button>
            <button onClick={() => pdf(true)} disabled={busy}><span className="ic">📤</span>Share PDF (WhatsApp…)</button>
          </div>
          <div className="hint">
            On a phone, Share opens the share menu: pick WhatsApp and the chat or group. On a computer the PDF downloads and WhatsApp opens, so you can attach it.
          </div>
          <p className="small muted">Last changed by {rota.updatedBy}, {new Date(rota.updated).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.</p>
        </>
      )}
    </div>
  );
}

/** Support worker: their own shifts this week, in order. */
function MyShifts({ week }: { week: string }) {
  const user = useUser();
  const db = useData();
  const list = myWeek(db.rotas, user.name, week);
  const today = dateKey(new Date());
  return (
    <>
      <h2 style={{ marginTop: 6 }}>My shifts this week ({list.length})</h2>
      {list.length ? (
        <div className="card">
          {list.map((m) => (
            <div key={m.date + m.shift.id} className={`flat ${m.date === today ? 'me' : ''}`}>
              <div style={{ width: 64, flex: 'none' }}>
                <b>{fmtDate(m.date, { weekday: 'short' })}</b>
                <div className="small muted">{fmtDate(m.date, { day: 'numeric', month: 'short' })}</div>
              </div>
              <div className="grow">
                <b>{m.shift.name}</b> {m.shift.time}
                <div>{m.client.flat} – {m.client.name}</div>
                <div className="small muted">
                  {m.with.length ? `With ${m.with.join(', ')}` : 'Only you'}
                  {m.note && ` · ${m.note}`}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">You have no shifts this week.</div>
      )}
    </>
  );
}

/** The whole week as one table: a row per day and shift, a column per flat – like the paper rota. */
function WeekTable({ rota, canEdit }: { rota: RotaWeek; canEdit: boolean }) {
  const user = useUser();
  const { openSheet } = useApp();
  const flats = CLIENTS.filter((c) => c.unit === rota.unit);
  const today = dateKey(new Date());
  return (
    <div className="rota-wrap">
      <table className="rota">
        <thead>
          <tr><th colSpan={flats.length + 4} className="rota-title" style={{ background: rgb(ROTA_COLOURS.header) }}>{rotaTitle(rota)}</th></tr>
          <tr>
            <th>Day</th>
            <th>Time</th>
            {flats.map((c) => <th key={c.id}>{c.flat} - {clientInitials(c)}</th>)}
            <th>Admin</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {weekDates(rota.week).map((date, i) =>
            SHIFTS.map((s) => (
              <tr key={date + s.id} className={s.id === 2 ? 'day-end' : ''}>
                {s.id === 0 && (
                  <td rowSpan={3} className={`rota-day ${date === today ? 'today' : ''}`}>
                    <b>{WEEK_DAYS[i]}</b>
                    <div>{fmtDate(date, { day: '2-digit', month: '2-digit' })}</div>
                  </td>
                )}
                <td className="rota-time" style={{ background: rgb(ROTA_COLOURS.shift[s.id]) }}>
                  {s.time}
                  <div><b>{SHIFT_LABEL[s.id]}</b></div>
                </td>
                {flats.map((c) => {
                  const cell = getCell(rota, date, s.id, c.id);
                  const mine = cell.staff.includes(user.name);
                  const gap = canEdit && isGap(cell);
                  return (
                    <td
                      key={c.id}
                      className={`rota-cell ${canEdit ? 'edit' : ''} ${mine ? 'mine' : ''} ${gap ? 'gap' : ''}`}
                      style={{ background: isHome(cell) ? rgb(ROTA_COLOURS.home) : gap ? undefined : rgb(ROTA_COLOURS.shift[s.id]) }}
                      onClick={canEdit ? () => openSheet('rota-cell', cellKey(date, s.id, c.id)) : undefined}
                    >
                      {cell.staff.map((n) => (
                        <div key={n}>{n === user.name ? <b>{n} (you)</b> : n}</div>
                      ))}
                      {cell.note && <div className="rota-note">{cell.note}</div>}
                      {gap && <span className="muted">＋</span>}
                    </td>
                  );
                })}
                {s.id === 0 && (
                  <>
                    <td rowSpan={3} className={`rota-cell ${canEdit ? 'edit' : ''}`} onClick={canEdit ? () => openSheet('rota-day', `${rota.unit}|${date}`) : undefined}>
                      {rota.admin[date]}
                    </td>
                    <td
                      rowSpan={3}
                      className={`rota-cell ${canEdit ? 'edit' : ''}`}
                      style={{ background: rota.dayNotes[date] ? rgb(ROTA_COLOURS.home) : undefined, fontWeight: 700 }}
                      onClick={canEdit ? () => openSheet('rota-day', `${rota.unit}|${date}`) : undefined}
                    >
                      {rota.dayNotes[date]}
                    </td>
                  </>
                )}
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  );
}

/** One day and shift as a list of flats – easier to read on a phone. */
function DayList({ rota, canEdit }: { rota: RotaWeek; canEdit: boolean }) {
  const user = useUser();
  const { nav, set, openSheet } = useApp();
  const dates = weekDates(rota.week);
  const day = Math.min(nav.day, 6), date = dates[day], sh = SHIFTS[nav.shift];
  const flats = CLIENTS.filter((c) => c.unit === rota.unit);
  const total = flats.reduce((a, c) => a + getCell(rota, date, sh.id, c.id).staff.length, 0);
  return (
    <>
      <div className="tabs">
        {dates.map((d, i) => (
          <button key={d} className={day === i ? 'on' : ''} onClick={() => set({ day: i })}>
            {d === dateKey(new Date()) ? 'Today' : fmtDate(d, { weekday: 'short', day: 'numeric' })}
          </button>
        ))}
      </div>
      <div className="tabs">
        {SHIFTS.map((s) => (
          <button key={s.id} className={nav.shift === s.id ? 'on' : ''} onClick={() => set({ shift: s.id })}>
            {s.name} {s.time}
          </button>
        ))}
      </div>
      <div className="card">
        <div className="small muted" style={{ marginBottom: 4 }}>
          {fmtDate(date, { weekday: 'long', day: 'numeric', month: 'short' })} · {sh.name} {sh.time} · {total} staff
        </div>
        {flats.map((c) => {
          const cell = getCell(rota, date, sh.id, c.id);
          const me = cell.staff.includes(user.name);
          return (
            <div
              key={c.id}
              className={`flat ${me ? 'me' : ''}`}
              style={canEdit ? { cursor: 'pointer' } : undefined}
              onClick={canEdit ? () => openSheet('rota-cell', cellKey(date, sh.id, c.id)) : undefined}
            >
              <Avatar client={c} />
              <div className="grow">
                <b>{c.flat}</b> – {c.name} <RatioPill client={c} />
                <div>
                  {cell.staff.length
                    ? cell.staff.map((n, k) => (
                        <span key={n}>
                          {k > 0 && ' · '}
                          {n === user.name ? <b>{n} (you)</b> : n}
                        </span>
                      ))
                    : isHome(cell) ? <span className="muted">🏠 At family home</span> : <span style={{ color: 'var(--bad)' }}>Nobody on the rota</span>}
                </div>
                {cell.note && !isHome(cell) && <div className="small muted">{cell.note}</div>}
              </div>
              {canEdit && <span className="muted">✎</span>}
            </div>
          );
        })}
      </div>
      {canEdit && <p className="small muted">Tap a flat to change who works there on this shift.</p>}
    </>
  );
}

/** The yellow notes under the rota. Managers can change them. */
function Footer({ rota, canEdit }: { rota: RotaWeek; canEdit: boolean }) {
  const user = useUser();
  const { saveRota } = useCareData();
  const toast = useToast();
  const [edit, setEdit] = useState(false);
  const [text, setText] = useState(rota.footer);
  if (edit)
    return (
      <div className="card">
        <label style={{ marginTop: 0 }}>Notes under the rota (one per line)</label>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. All evening staff finishing at 10pm: check and support each other…" />
        <div className="row" style={{ marginTop: 10, gap: 8 }}>
          <button className="btn grow" onClick={async () => { await saveRota({ ...rota, footer: text.trim() }, user.name); setEdit(false); toast('Rota saved ✓'); }}>Save</button>
          <button className="btn light" onClick={() => { setText(rota.footer); setEdit(false); }}>Cancel</button>
        </div>
      </div>
    );
  if (!rota.footer && !canEdit) return null;
  return (
    <div className="rota-footer" style={{ background: rgb(ROTA_COLOURS.footer) }} onClick={canEdit ? () => { setText(rota.footer); setEdit(true); } : undefined}>
      {rota.footer ? rota.footer.split('\n').map((l, i) => <div key={i}>{l}</div>) : <span className="muted">＋ Add notes under the rota</span>}
      {canEdit && rota.footer && <div className="small muted" style={{ fontWeight: 400 }}>Tap to change</div>}
    </div>
  );
}
