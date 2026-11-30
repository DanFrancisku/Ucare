# Ucare – Demo

Ucare is care software for supported living and care homes (SEND / autism care).

**This is a demo only. All names and records are made up.**

## What the demo shows
- 4 demo users: Support Worker, Manager, Director, Family
- Each person has their own flat, inside a unit (Alpha, Beta, Gamma, Theta)
- 1:1 and 2:1 support per shift
- Shifts: Day 09:15–15:15, Evening 15:00–22:00, Night 21:45–09:30
- Day centre days, and "where is the person now"
- Care notes, incidents (ABC), handovers per flat, rota
- Manager review of incidents, director overview
- Weekly rota per unit, laid out like the paper rota (a row per day and shift, a column per flat,
  plus Admin and Notes). Managers create it (empty, or copied from last week) and tap any box to
  add or change staff and notes. Support workers see "My shifts this week" and the whole rota.
  Everyone can download the rota as a PDF or share it (on a phone the share menu offers WhatsApp).
- Shift handover sheet (per flat, per day: 7am–9:15am, 9:15am–3pm, 3pm–10pm, 9:45pm–7am) and
  daily cleaning schedule (per flat, week commencing, day / evening / night), ticked and signed by
  staff on their shift. Managers see unsigned shifts and tasks not done on the "Now" screen, and
  each person's profile has a "Checklists" tab laid out like the paper forms.

## How to run
You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev       # open the link it prints, e.g. http://localhost:5173
```

Other commands:

```bash
npm run build     # type-check and build to dist/ (any static host can serve it)
npm run preview   # serve the built dist/ locally
```

Data is saved only in your own browser (localStorage).

## How the code is laid out
Built with Vite, React and TypeScript. The look is the same CSS as the original single-file demo.

```
src/
  main.tsx              start-up: providers + <App/>
  types.ts              data shapes (notes, incidents, handovers, clients…)
  styles/app.css        all styling
  data/
    demo.ts             fixed demo data: units, people, staff, demo users, lists
    seed.ts             fake records the demo starts with
  lib/
    time.ts             date/time helpers
    rota.ts             shifts, the weekly rota helpers and the demo rota
    rotaPdf.ts          rota PDF (jsPDF) + share / download
    checklists.ts       handover sheet + cleaning schedule tasks and shift times
  store/
    repository.ts       CareRepository – the one interface for reading/writing records
    localRepository.ts  today's version: saved in localStorage
    index.ts            picks which repository the app uses
    CareDataContext.tsx React state + actions (addNote, addIncident, …)
  app/
    App.tsx             chooses the screen for the current user and view
    AppState.tsx        signed-in user + which screen/tab/filter is showing
    Toast.tsx           short pop-up messages
  views/                one file per screen (StaffHome, ManagerHome, Rota, …)
  sheets/               the bottom-sheet forms (note, incident, handover, review)
  components/           shared pieces (cards, pills, tabs, bottom nav…)
```

### Adding the backend later
All reads and writes go through `CareRepository` (`src/store/repository.ts`).
To move to Supabase, add a `supabaseRepository.ts` with the same methods and
switch it in `src/store/index.ts`; the screens don't change. The demo sign-in
(`login`/`logout` in `src/app/AppState.tsx`) is the other piece that becomes
real Supabase auth, and the fixed lists in `src/data/demo.ts` become tables.

## Next steps
- Real login and database (Supabase, London region)
- Security rules (Row Level Security), audit log
- Medication records, clock in/out, training tracker
