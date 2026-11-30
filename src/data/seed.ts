import type { CareData, CareNote, Handover, Incident, WhereStatus } from '../types';
import { CLIENTS, STAFF } from './demo';
import { D, H, NOW, goesDC, uid } from '../lib/time';

/** Builds the fake records the demo starts with. */
export function seed(): CareData {
  const notes: CareNote[] = [], incidents: Incident[] = [], handovers: Handover[] = [];
  const status: Record<string, WhereStatus> = {};
  const sample: [string, string, string, boolean][] = [
    ['Personal care', '🙂', 'Had a shower and chose own clothes. Needed one prompt for teeth.', true],
    ['Food & drink', '😄', 'Ate all breakfast (porridge and banana). Drank 2 cups of water.', true],
    ['Activity', '😄', 'Went for a walk in the park for 40 minutes. Enjoyed it.', true],
    ['Mood', '😐', 'A bit quiet after lunch. Spent time in own room, then came to the lounge.', false],
    ['Sleep', '🙂', 'Slept well. Woke up once at 3am, settled quickly.', false],
  ];
  CLIENTS.forEach((c, i) => {
    const n = 2 + (i % 3);
    for (let k = 0; k < n; k++) {
      const s = sample[(i + k) % sample.length];
      notes.push({ id: uid(), client: c.id, staff: STAFF[(i + k) % STAFF.length], cat: s[0], mood: s[1], text: s[2], family: s[3], time: NOW - (k * 2 + 1) * H - i * 7 * 60000 });
    }
    notes.push({ id: uid(), client: c.id, staff: STAFF[(i + 3) % STAFF.length], cat: 'Activity', mood: '🙂', text: 'Did an activity they enjoy with staff. Good engagement.', family: true, time: NOW - D - i * 13 * 60000 });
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
  return { v: 2, notes, incidents, handovers, status };
}
