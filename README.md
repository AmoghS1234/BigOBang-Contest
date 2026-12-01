# Big-O Bang

**Big-O Bang** is a space-themed algorithmic coding contest platform built for the Coding Club's live 2-hour programming event. Teams of 1–2 participants work together to repair a damaged starship by solving algorithmic challenges across three stages, while organizers manage the event, live broadcasts, and rankings in real time.

---

## About the Event

> *"Your ship needs repair. Solve to survive."*

Set aboard a crippled spacecraft, **Big-O Bang** turns a traditional coding competition into an interactive mission. Each solved challenge brings a critical ship system back online and increases the team's **Hull Integrity**.

- **Format:** 2-hour team coding contest
- **Team Size:** 1–2 members
- **Venue:** Design Thinking Huddle
- **Supported Languages:** Python, C++, C, and Java

---

## Contest Stages

All three stages are open from the start of the contest, allowing teams to strategize and tackle problems in any order:

1. **Stage 1 — Diagnostics (Complexity Analysis)**
   Analyze algorithmic routines to identify best-case and worst-case input scenarios along with their Big-O time and space complexities.
2. **Stage 2 — Core Reboot (Problem Solving)**
   Write efficient algorithms from scratch to restore core ship systems—covering optimization, sliding window, and graph problems.
3. **Stage 3 — Debugging (Bug Hunt & Fix)**
   Diagnose faulty ship algorithms in a two-part challenge: first construct a test case that exposes the bug, then submit the corrected implementation.
4. **Emergency Broadcasts (Bonus Hint Challenges)**
   Timed bonus problems deployed mid-contest by Ground Control. Solving them earns hint tokens that teams can spend on clues for any main challenge (or bonus points if unused).

---

## Platform Highlights

- **Participant Workspace:** Built-in Monaco code editor with multi-language support, visible sample test cases, live mission timer, team roster view, and an Operations Manual.
- **Registration Portal:** Standalone web app for teams to register with their college IDs (USNs) and receive their team credentials.
- **Ground Control (Admin Dashboard):** Live event command center to manage contest phases, control the mission timer, send announcements, broadcast timed hint challenges, monitor teams, and reveal final standings.
- **Projector & Leaderboard Views:** Dedicated big-screen display for the event venue showing live countdowns, announcements, and the final podium leaderboard.

---

## Project Structure

- `src/` — Main contest web application (participant interface, projector display, leaderboard, and Ground Control admin dashboard)
- `server/` — Backend verification and code execution server powered by Judge0 and Supabase
- `registration/` — Standalone team registration portal and event management scripts

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Monaco Editor, Lucide Icons
- **Backend:** Node.js, Express
- **Code Execution:** Judge0
- **Database:** Supabase (PostgreSQL)

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   cd server && npm install && cd ..
   cd registration && npm install && cd ..
   ```
2. **Configure environment variables:**
   Set up `.env.local` (frontend), `server/.env` (backend), and `registration/.env` (registration portal) with your Supabase, Judge0, and admin credentials.
3. **Run the applications:**
   ```bash
   # Start the backend server
   cd server && npm run dev

   # Start the contest frontend
   npm run dev

   # (Optional) Start the registration portal
   cd registration && npm run dev
   ```
