/* Fixed demo reference data – all names are made up.
   In the real app units, clients, staff and users come from the database. */
import type { Client, DemoUser, Level, Role, Unit, UnitId, WhereKey } from '../types';

export const UNITS: Unit[] = [
  { id: 'alpha', name: 'Alpha', color: 'var(--alpha)' },
  { id: 'beta', name: 'Beta', color: 'var(--beta)' },
  { id: 'gamma', name: 'Gamma', color: 'var(--gamma)' },
  { id: 'theta', name: 'Theta', color: 'var(--theta)' },
];
export const getUnit = (id: UnitId): Unit => UNITS.find((u) => u.id === id)!;

/* Each person has their own flat. ratio = support workers per shift (day/evening). dc = day centre days */
export const CLIENTS: Client[] = [
  { id: 'c0', name: 'James Miller', age: 28, unit: 'alpha', flat: 'Flat A1', ratio: 2, dc: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], comm: 'Few words. Uses pictures and a "now and next" board.', likes: 'Music, bus rides, swimming', triggers: 'Loud places, waiting, changes to routine', calm: 'Now/next board, music on headphones, space' },
  { id: 'c1', name: 'Leo Hart', age: 24, unit: 'alpha', flat: 'Flat A2', ratio: 1, dc: ['Mon', 'Wed', 'Fri'], comm: 'Short sentences. Uses a picture board when upset.', likes: 'Trains, music, walks in the park', triggers: 'Loud noise, changes without warning', calm: 'Headphones, quiet room, countdown before changes' },
  { id: 'c2', name: 'Maya Singh', age: 31, unit: 'alpha', flat: 'Flat A3', ratio: 1, dc: [], comm: 'Verbal. Likes clear yes/no questions.', likes: 'Drawing, baking, nature videos', triggers: 'Crowds, being rushed', calm: 'Drawing time, 1:1 chat, weighted blanket' },
  { id: 'c3', name: 'Tom Reeves', age: 19, unit: 'alpha', flat: 'Flat A4', ratio: 2, dc: ['Tue', 'Thu'], comm: 'Uses Makaton signs and some words.', likes: 'Swimming, Lego, buses', triggers: 'Bright lights, waiting', calm: 'Visual timer, sensory toys' },
  { id: 'c4', name: 'Aisha Bello', age: 27, unit: 'beta', flat: 'Flat B1', ratio: 1, dc: ['Mon', 'Wed'], comm: 'Verbal. Needs extra time to answer.', likes: 'Cooking, Afrobeat music, puzzles', triggers: 'Unknown staff, strong smells', calm: 'Familiar staff, music, routine chart' },
  { id: 'c5', name: 'Daniel Kim', age: 22, unit: 'beta', flat: 'Flat B2', ratio: 1, dc: ['Mon', 'Tue', 'Wed', 'Thu'], comm: 'Uses a tablet app to talk.', likes: 'Computers, maps, space', triggers: 'Tablet battery low, loud TV', calm: 'Charge tablet, space videos' },
  { id: 'c6', name: 'Grace Owen', age: 35, unit: 'beta', flat: 'Flat B3', ratio: 1, dc: [], comm: 'Verbal. Likes written lists.', likes: 'Gardening, knitting, tea', triggers: 'Plans changing, phone ringing', calm: 'Written plan for the day, garden time' },
  { id: 'c7', name: 'Ryan Cole', age: 29, unit: 'gamma', flat: 'Flat G1', ratio: 2, dc: [], comm: 'Few words. Uses gestures and pictures.', likes: 'Car rides, water play, football', triggers: 'Being touched without asking', calm: 'Car ride, space, deep pressure (with consent)' },
  { id: 'c8', name: 'Zara Ali', age: 20, unit: 'gamma', flat: 'Flat G2', ratio: 1, dc: ['Tue', 'Wed', 'Thu'], comm: 'Verbal. Repeats words when anxious.', likes: 'Dancing, cartoons, colouring', triggers: 'Loud voices, hunger', calm: 'Snack, dance music, calm voice' },
  { id: 'c9', name: 'Noah Price', age: 33, unit: 'gamma', flat: 'Flat G3', ratio: 1, dc: ['Fri'], comm: 'Verbal. Very literal – say exactly what you mean.', likes: 'Train timetables, chess', triggers: 'Jokes he does not understand, late plans', calm: 'Clear explanation, chess game' },
  { id: 'c10', name: 'Ella Ward', age: 26, unit: 'theta', flat: 'Flat T1', ratio: 2, dc: ['Mon', 'Fri'], comm: 'Uses PECS cards.', likes: 'Animals, bubbles, sensory lights', triggers: 'Busy rooms, cold showers', calm: 'Sensory room, bubbles' },
  { id: 'c11', name: 'Sami Haddad', age: 30, unit: 'theta', flat: 'Flat T2', ratio: 1, dc: [], comm: 'Verbal. Speaks English and Arabic.', likes: 'Cooking, football, cafe trips', triggers: 'Missing prayer time, noise at night', calm: 'Keep routine, quiet evening' },
  { id: 'c12', name: 'Ben Fox', age: 23, unit: 'theta', flat: 'Flat T3', ratio: 1, dc: ['Wed'], comm: 'Verbal. Likes to be independent.', likes: 'Gaming, shopping, cycling', triggers: 'Staff entering without knocking', calm: 'Knock and wait, give choices' },
];
export const getClient = (id: string): Client => CLIENTS.find((c) => c.id === id)!;

/* 40 fake staff names */
const FIRST = ['Priya', 'Josh', 'Amara', 'Kofi', 'Lucy', 'Mark', 'Nina', 'Tariq', 'Emma', 'Ola', 'Chris', 'Fatima', 'Dan', 'Sofia', 'Ravi', 'Grace', 'Tunde', 'Mia', 'Omar', 'Hannah'];
const LAST = ['Das', 'Lee', 'Okafor', 'Mensah', 'Grant', 'Hill', 'Rossi', 'Shah', 'Wood', 'Adeyemi', 'Bell', 'Khan'];
export const STAFF: string[] = [...Array(40)].map((_, i) => FIRST[i % 20] + ' ' + LAST[(i + Math.floor(i / 20) * 5) % 12]);

export const USERS: Record<Role, DemoUser> = {
  staff: { role: 'staff', name: 'Sam Carter', title: 'Support Worker', unit: 'alpha', ic: '🧑‍⚕️', desc: 'Your flat, care notes, incidents, handover' },
  manager: { role: 'manager', name: 'Helen Brooks', title: 'Home Manager', ic: '👩‍💼', desc: 'Who is where now, incidents, rota' },
  director: { role: 'director', name: 'David Shaw', title: 'Director', ic: '📊', desc: 'See the whole company at a glance' },
  family: { role: 'family', name: 'Karen Hart', title: "Leo's mum", client: 'c1', ic: '👪', desc: 'See shared updates about your loved one' },
};

export const COMPANY = 'Persons Care';
export const DC_TIME = '10:00–14:00';
/** Prompts shown while writing the end-of-shift note (not separate entries). */
export const NOTE_TOPICS = ['Personal care', 'Food & drink', 'Day centre / activities', 'Mood & behaviour', 'Health & meds', 'Sleep', 'Anything else'];
export const MOODS = ['😄', '🙂', '😐', '😟', '😠'];
export const LEVELS: Level[] = ['Low', 'Medium', 'High'];
export const HANDOVER_SHIFTS = ['Day → Evening', 'Evening → Night', 'Night → Day'];
export const WHERE: [WhereKey, string][] = [
  ['flat', '🏠 In flat'],
  ['dc', '🏢 At day centre'],
  ['out', '🚶 Out (activity)'],
  ['appt', '🏥 Appointment'],
];
export const whereLabel = (k: WhereKey) => (WHERE.find((w) => w[0] === k) || WHERE[0])[1];
