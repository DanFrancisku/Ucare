import type { CareData, CareNote, CheckMark, Checklist, ChecklistKind, Handover, Incident, RotaWeek, ShiftName, WhereStatus } from '../types';
import { CLIENTS, STAFF, UNITS } from './demo';
import { D, H, NOW, firstName, goesDC, uid } from '../lib/time';
import { SHIFTS, demoRota, thisWeek } from '../lib/rota';
import { SLOTS, addDays, dateKey, slotEnd } from '../lib/checklists';

/** Builds the fake records the demo starts with. */
export function seed(): CareData {
  const notes: CareNote[] = [], incidents: Incident[] = [], handovers: Handover[] = [];
  const status: Record<string, WhereStatus> = {};
  const day = [
    (f: string) => `${f} got up at 8am and had a shower with one prompt, then chose own clothes. Ate all breakfast (porridge and banana) and drank 2 cups of water. Went to day centre 10–2 and staff there said ${f} joined in music. Happy when collected. Calm afternoon doing a puzzle with staff. No concerns.`,
    (f: string) => `Quiet morning. ${f} needed support with personal care and was happy to have a bath. Breakfast was toast and tea. We went for a walk in the park for 40 minutes, which ${f} enjoyed. A bit quiet after lunch and spent time in own room, then came to the lounge. Lunchtime meds given as planned.`,
    (f: string) => `${f} had a good shift. Personal care done with prompts. Ate cereal for breakfast and chicken and rice for lunch, drank well all day. No day centre today so we did baking in the flat and went to the shop for milk and bread. Mood was happy and settled. No incidents.`,
  ];
  const evening = [
    (f: string) => `${f} was relaxed this evening. Had pasta for tea and ate it all, plus yoghurt and 2 drinks. Watched favourite TV and listened to music. Had a shower before bed with one prompt for teeth. Evening meds given as planned. In bed by 10pm.`,
    (f: string) => `${f} was a bit unsettled after tea, walking around the flat. We used the now and next board and played music, and ${f} calmed within 15 minutes. Ate half of dinner, offered a snack later and ate it. Washed and changed for bed with support. Evening meds given.`,
    (f: string) => `Good evening. ${f} helped make tea (fish fingers and chips) and ate well. Short walk to the shop for milk. Phoned family and was happy after. Personal care done before bed. Evening meds given. No concerns.`,
  ];
  const night = (f: string) => `Settled night. ${f} went to bed at 10:30pm after a drink of warm milk. Checked every hour, slept well. Woke once at 3am for the toilet and settled again quickly. Up at 7:30am, had a wash with support. Morning meds given as planned.`;
  // One end-of-shift paragraph per person for each shift that has already ended, today and yesterday.
  const ends: { shift: ShiftName; t: number }[] = [];
  for (const day of [1, 0])
    for (const sh of SHIFTS) {
      const d = new Date(NOW - day * D);
      d.setHours(Math.floor(sh.end / 60), sh.end % 60, 0, 0);
      if (d.getTime() < NOW && d.getTime() > NOW - 30 * H) ends.push({ shift: sh.name, t: d.getTime() });
    }
  CLIENTS.forEach((c, i) => {
    const first = firstName(c.name);
    ends.forEach((e, k) => {
      const text = e.shift === 'Night' ? night(first) : (e.shift === 'Day' ? day : evening)[(i + k) % 3](first);
      notes.push({ id: uid(), client: c.id, staff: STAFF[(i * 3 + k) % STAFF.length], shift: e.shift, mood: ['🙂', '😄', '😐'][(i + k) % 3], text, family: e.shift !== 'Night', time: e.t - (8 + ((i * 7) % 20)) * 60000 });
    });
    const h = new Date().getHours();
    status[c.id] = { where: goesDC(c) && h >= 10 && h < 14 ? 'dc' : 'flat', time: NOW - 40 * 60000, by: 'System (demo)' };
    handovers.push({
      id: uid(), client: c.id, staff: STAFF[(i + 20) % STAFF.length], time: NOW - 3 * H, shift: 'Night → Day',
      text: ['Quiet night. Slept well. Morning meds given as planned.', 'Woke at 4am, had a drink, back to sleep by 5am. Needs milk and bread.', 'Settled night. Laundry in the machine – please dry. GP appointment Thursday.'][i % 3],
    });
  });
  incidents.push({ id: uid(), client: 'c7', staff: STAFF[3], time: NOW - 3 * H, level: 'Medium',
    a: 'A neighbour knocked loudly on the flat door.', b: 'Ryan shouted and hit the wall with his hand. About 2 minutes.', c: 'Staff gave space, played his music. Calm after 10 minutes. No injury.', reviewed: false });
  incidents.push({ id: uid(), client: 'c8', staff: STAFF[4], time: NOW - 6 * H, level: 'Low',
    a: 'Day centre bus was 30 minutes late.', b: 'Zara repeated "bus now" loudly and cried.', c: 'Staff showed the bus time on her visual clock and gave a snack. Settled.', reviewed: false });
  incidents.push({ id: uid(), client: 'c1', staff: 'Sam Carter', time: NOW - D - 2 * H, level: 'Low',
    a: 'Fire alarm test without warning.', b: 'Leo covered ears and ran to his bedroom.', c: 'Gave headphones and stayed nearby. Settled in 5 minutes.', reviewed: true, reviewer: 'Helen Brooks', reviewNote: "Add fire alarm test dates to Leo's weekly picture plan." });
  return { v: 5, notes, incidents, handovers, status, checklists: seedChecklists(), rotas: seedRotas() };
}

/** This week's rota for every unit. Next week is left empty so managers can try "Create rota". */
export function seedRotas(): RotaWeek[] {
  return UNITS.map((u) => demoRota(u.id, thisWeek(NOW)));
}

const NOT_DONE: Record<string, string> = {
  washing: 'Basket not full yet – will do tomorrow.',
  ironing: 'No time – person was unsettled after tea.',
  body: 'Person refused – will try again next shift.',
  books: 'Book left at day centre.',
  kitchen: 'Oven still in use for tea at end of shift.',
  bathroom: 'Person was in the bath until end of shift.',
  floors: 'Person asleep – hoover too loud.',
  bins: 'Bin bags ran out – added to shopping list.',
  mop: 'Floor wet from shower leak – reported to maintenance.',
  fridge: 'Food shop arriving in the morning – will do after.',
};

/** Last 7 days of handover and cleaning sheets, with a few ✗ answers and a few missing shifts. */
function seedChecklists(): Checklist[] {
  const out: Checklist[] = [];
  const today = dateKey(new Date(NOW));
  CLIENTS.forEach((c, i) => {
    for (let back = 7; back >= 0; back--) {
      const date = addDays(today, -back);
      (['handover', 'cleaning'] as ChecklistKind[]).forEach((kind, ki) =>
        SLOTS[kind].forEach((slot, si) => {
          const end = slotEnd(slot, date);
          if (end > NOW) return;
          if ((i * 5 + back * 3 + si + ki) % 19 === 4) return; // forgotten sheet
          const marks: Record<string, CheckMark> = {}, comments: Record<string, string> = {};
          slot.tasks.forEach((t, ti) => {
            let m: CheckMark = 'yes';
            if (kind === 'handover') {
              if (t.id === 'prn') m = 'no';
              else if (t.id === 'books' && (slot.id !== 'day' || !c.dc.length)) m = 'na';
              else if ((t.id === 'ironing' || t.id === 'washing') && slot.id === 'early') m = 'na';
            }
            if (m === 'yes' && NOT_DONE[t.id] && (i * 7 + back * 5 + ti * 3 + si) % 41 === 0) {
              m = 'no';
              comments[t.id] = NOT_DONE[t.id];
            }
            marks[t.id] = m;
          });
          out.push({ id: uid(), kind, client: c.id, date, slot: slot.id, marks, comments, comment: '', staff: STAFF[(i * 3 + back + si) % STAFF.length], time: end - 10 * 60000 });
        }),
      );
    }
  });
  return out;
}
