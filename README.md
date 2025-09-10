## Orienteering Clock

Local, browser‑stored timing and scoring for small orienteering events. No backend required.

### Features
* Team setup (single or multi‑person teams)
* Live timing page with Start/Stop buttons per team
* Real‑time leaderboard (auto‑sorting by current / final time)
* Scoreboard view with export to CSV
* Fully local (LocalStorage). Refresh safe.

### Data Model
```
Team {
	id: string
	name: string
	members: string[]
	startTime?: number   // epoch ms
	endTime?: number     // epoch ms
}
```
Derived values (elapsed, status) are computed on the fly.

### Quick Start
```bash
npm install
npm run dev
```
Open http://localhost:3000 (Home has links):
1. Setup teams at /setup
2. Run the event at /clock
3. View /scoreboard to export results

### Export Results
On the Scoreboard page click "Download CSV". File includes: Team Name, Members, Start, Finish, Elapsed (hh:mm:ss). You can also copy JSON from the browser dev tools: `localStorage.getItem('orienteeringClockState')`.

### Resetting
Use the Reset button on the Clock page to clear timing (keeps teams) or the "Full Reset" on Setup to remove everything.

### Tech Stack
Next.js App Router + React 19, Tailwind v4 (through `@import "tailwindcss";`). State is handled with a lightweight Context + LocalStorage sync (no external store library required).

### Future Ideas
* Penalties / bonus points
* Split times
* Import team lists (CSV)
* Offline PWA packaging

---
Generated from a base Next.js template and extended for the Orienteering Clock use‑case.
