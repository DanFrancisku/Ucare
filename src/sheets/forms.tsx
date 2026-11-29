import { useState } from 'react';
import { CATS, HANDOVER_SHIFTS, LEVELS, MOODS, getClient } from '../data/demo';
import type { Level } from '../types';
import { useApp, useUser } from '../app/AppState';
import { useToast } from '../app/Toast';
import { useCareData, useData } from '../store/CareDataContext';
import { Chips } from '../components/Chips';
import { Sheet } from './Sheet';
import { ClientSelect } from './ClientSelect';

export function NoteForm({ client: initial }: { client: string }) {
  const user = useUser();
  const { closeSheet } = useApp();
  const { addNote } = useCareData();
  const toast = useToast();
  const [client, setClient] = useState(initial);
  const [cat, setCat] = useState(CATS[0]);
  const [mood, setMood] = useState('🙂');
  const [text, setText] = useState('');
  const [family, setFamily] = useState(false);
  const save = async () => {
    if (!text.trim()) return toast('Please write what happened');
    await addNote({ client, staff: user.name, cat, mood, text: text.trim(), family });
    closeSheet();
    toast('Care note saved ✓');
  };
  return (
    <Sheet title="📝 New care note">
      <ClientSelect value={client} onChange={setClient} />
      <label>Type</label>
      <Chips options={CATS} value={cat} onChange={setCat} />
      <label>Mood</label>
      <Chips options={MOODS} value={mood} onChange={setMood} className="moods" />
      <label>What happened?</label>
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write facts: what you saw, what they did, what you did." />
      <div className="hint">Time and your name are added for you.</div>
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
