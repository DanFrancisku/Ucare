import { useState } from 'react';
import { HANDOVER_SHIFTS, LEVELS, MOODS, NOTE_TOPICS, getClient } from '../data/demo';
import type { Level, ShiftName } from '../types';
import { SHIFTS, endTime } from '../lib/rota';
import { firstName, isToday } from '../lib/time';

const SHIFT_NAMES = SHIFTS.map((x) => x.name);
import { useApp, useUser } from '../app/AppState';
import { useToast } from '../app/Toast';
import { useCareData, useData } from '../store/CareDataContext';
import { Chips } from '../components/Chips';
import { Sheet } from './Sheet';
import { ClientSelect } from './ClientSelect';

export function NoteForm({ client: initial, shift: initialShift }: { client: string; shift: ShiftName }) {
  const user = useUser();
  const { closeSheet } = useApp();
  const { addNote } = useCareData();
  const db = useData();
  const toast = useToast();
  const [client, setClient] = useState(initial);
  const [shift, setShift] = useState<ShiftName>(initialShift);
  const [mood, setMood] = useState('🙂');
  const [text, setText] = useState('');
  const [family, setFamily] = useState(false);
  const s = SHIFTS.find((x) => x.name === shift)!;
  const already = db.notes.some((n) => n.client === client && n.staff === user.name && n.shift === shift && isToday(n.time));
  const save = async () => {
    if (!text.trim()) return toast('Please write your note for the shift');
    await addNote({ client, staff: user.name, shift, mood, text: text.trim(), family });
    closeSheet();
    toast('Care note saved ✓');
  };
  return (
    <Sheet title="📝 End-of-shift care note">
      <ClientSelect value={client} onChange={setClient} />
      <label>Shift</label>
      <Chips<ShiftName> options={SHIFT_NAMES} value={shift} onChange={setShift} />
      <label>Overall mood this shift</label>
      <Chips options={MOODS} value={mood} onChange={setMood} className="moods" />
      <label>Care note for the whole shift</label>
      <div className="hint" style={{ marginTop: 0, marginBottom: 6 }}>Write it all together in one paragraph. Think about: {NOTE_TOPICS.join(' · ')}.</div>
      <textarea
        className="long"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`e.g. ${firstName(getClient(client).name)} got up at 8am and had a shower with one prompt. Ate all breakfast. Went to day centre 10–2 and was happy when collected. Ate pasta for tea and drank well. Calm evening watching TV…`}
      />
      <div className="hint">
        Write this in the last 30 minutes of your shift (the {s.name.toLowerCase()} shift ends at {endTime(s)}). Time and your name are added for you.
      </div>
      {already && <div className="hint" style={{ color: 'var(--bad)' }}>You already wrote a note for {firstName(getClient(client).name)} this shift. Only add another if you missed something.</div>}
      <label className="check">
        <input type="checkbox" checked={family} onChange={(e) => setFamily(e.target.checked)} /> Share with family
      </label>
      <button className="btn full" style={{ marginTop: 16 }} onClick={save}>Save note</button>
    </Sheet>
  );
}

export function IncidentForm({ client: initial }: { client: string }) {
  const user = useUser();
  const { closeSheet } = useApp();
  const { addIncident } = useCareData();
  const toast = useToast();
  const [client, setClient] = useState(initial);
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [c, setC] = useState('');
  const [level, setLevel] = useState<Level>('Low');
  const save = async () => {
    if (!a.trim() || !b.trim() || !c.trim()) return toast('Please fill A, B and C');
    await addIncident({ client, staff: user.name, level, a: a.trim(), b: b.trim(), c: c.trim() });
    closeSheet();
    toast('Incident saved – manager told ✓');
  };
  return (
    <Sheet title="⚠️ Log incident (ABC)">
      <ClientSelect value={client} onChange={setClient} />
      <label>A – Before (what happened just before?)</label>
      <textarea value={a} onChange={(e) => setA(e.target.value)} placeholder="Place, people, noise, changes…" />
      <label>B – Behaviour (what did they do?)</label>
      <textarea value={b} onChange={(e) => setB(e.target.value)} placeholder="Describe exactly. How long did it last?" />
      <label>C – After (what did staff do? how did it end?)</label>
      <textarea value={c} onChange={(e) => setC(e.target.value)} placeholder="Support given, how they calmed…" />
      <label>Level</label>
      <Chips<Level> options={LEVELS} value={level} onChange={setLevel} />
      <div className="hint">The manager will be asked to review this.</div>
      <button className="btn red full" style={{ marginTop: 16 }} onClick={save}>Save incident</button>
    </Sheet>
  );
}

export function HandoverForm({ client: initial, shift: initialShift }: { client: string; shift: string }) {
  const user = useUser();
  const { closeSheet } = useApp();
  const { addHandover } = useCareData();
  const toast = useToast();
  const [client, setClient] = useState(initial);
  const [shift, setShift] = useState(initialShift);
  const [text, setText] = useState('');
  const save = async () => {
    if (!text.trim()) return toast('Please write the handover');
    await addHandover({ client, staff: user.name, shift, text: text.trim() });
    closeSheet();
    toast('Handover saved ✓');
  };
  return (
    <Sheet title="🔄 Handover">
      <ClientSelect value={client} onChange={setClient} />
      <label>Shift</label>
      <Chips options={HANDOVER_SHIFTS} value={shift} onChange={setShift} />
      <label>Key information for next shift</label>
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Health, mood, meds, appointments, shopping, jobs to do…" />
      <button className="btn full" style={{ marginTop: 16 }} onClick={save}>Save handover</button>
    </Sheet>
  );
}

export function ReviewForm({ incidentId }: { incidentId: string }) {
  const user = useUser();
  const { closeSheet } = useApp();
  const { reviewIncident } = useCareData();
  const toast = useToast();
  const i = useData().incidents.find((x) => x.id === incidentId)!;
  const [text, setText] = useState('');
  const save = async () => {
    await reviewIncident(i.id, user.name, text.trim());
    closeSheet();
    toast('Incident reviewed ✓');
  };
  return (
    <Sheet title="✓ Review incident">
      <div className="card small">
        <b>{getClient(i.client).name}</b> · {i.level}
        <br />
        {i.b}
      </div>
      <label>Action / learning (optional)</label>
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Update care plan, talk to family, extra training…" />
      <button className="btn full" style={{ marginTop: 16 }} onClick={save}>Mark as reviewed</button>
    </Sheet>
  );
}
