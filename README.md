# ANAYNAM — Web Application Conversion

> **TO DO BETTER** — *"Stop saying mañana. Start today."*

**ANAYNAM** (*mañana* spelled backward) is a responsive anti-procrastination productivity web application converted from the approved **IS107 Midterm Android Application** (Java + Room SQLite) into **HTML5, CSS3, and Vanilla JavaScript (ES6 Modules)** with an integrated **AI Anti-Procrastination Coach**.

---

## Key Features Preserved & Converted from Android

1. **Splash Screen** — Preserves the ANAYNAM logo, tagline, and `"Get Started →"` entry screen.
2. **Home Dashboard** — Today's completion progress ring, Daily Goal progress, a streak based on consecutive days meeting the goal (capped by scheduled tasks), shared 7-day Mañana Level, AI Coach quick insight, Today's Tasks list, and `"From Future You"` overdue deadline nudge.
3. **All Tasks & Filtering** — Category pills (`All`, `School`, `Work`, `Personal`), live keyword search, completed-first sorting, `✓`/`X` status badges, priority tags (`High`, `Medium`, `Low`), touch-swipe gestures (mobile), and inline action buttons (desktop).
4. **Add Task** — Validated form with Task Name, Category, Priority, Date, Start Time, Deadline, and Notes.
5. **Excuse Log & History** — Log postponement reasons (`Too tired`, `Forgot`, `Not ready yet`, `Overwhelmed`, `Not in the mood`, `Other`) with notes, plus a Recent Excuse History view.
6. **Daily Planner** — Chronological timeline view with `<` / `>` day switching and date picker.
7. **Stats & Streak Calendar** — Tasks Completed This Week, completed-task on-time rate, Current Streak, and monthly 7-column goal-based Streak Calendar. Missing deadlines use the end of the scheduled day.
8. **Mañana Meter** — HTML5 Canvas semicircle gauge (`0–100`) and 7-day completion trend line chart. The shared score is completed tasks divided by scheduled tasks; empty days show no data.
9. **Today Only Mode** — Distraction-free view displaying only today's incomplete tasks.
10. **Focus Timer & Notifications** — Pomodoro (`25:00`), Short Break (`05:00`), Long Break (`15:00`), Custom (`1–180` mins), linked task dropdown, progress ring, configurable completion sound and browser notifications, plus task start/deadline browser reminders while the app is open.
11. **Backup & Export** — Download version 2 JSON backups with tasks, completion times, excuse logs, and preferences. Imports validate before writing, skip duplicates by default, and offer an explicit Replace all option.
12. **Settings & About** — Focus Reminders toggle, Daily Goal (`1–15`), Notification permission toggle, optional Gemini API key input, Clear All Tasks with confirmation (preserves excuse history and preferences), local-only Log Out notice, and About dialogs. New installs start with an empty task list.

---

## Emerging Technology: AI Anti-Procrastination Coach

* **Dual-Engine Design (`js/aiCoach.js`):**
  * **Smart Behavioral Engine (Offline / Default):** Analyzes tasks, deadlines, priorities, and `excuse_logs` locally to detect procrastination risk, identify the user's top excuse trigger, and generate 3 concrete **5-minute starter micro-steps** for any task.
  * **Optional Live Google Gemini AI Mode:** When a user enters a personal Gemini API key in **Settings**, ANAYNAM calls the browser-compatible Gemini `generateContent` API with `gemini-3.5-flash-lite` for live coaching and micro-step breakdowns, with automatic fallback to the offline engine if unreachable.

---

## Running Locally

Because ANAYNAM uses ES6 JavaScript modules (`<script type="module">`), serve the folder over a local HTTP server rather than `file://`:

- **VS Code:** Install the *Live Server* extension, right-click `index.html`, and click **Open with Live Server**.
- **Node.js:** Run `npx serve .` in the project root.
- **Python:** Run `python -m http.server 8080` in the project root.

---

## Online Deployment (GitHub Pages / Netlify / Vercel)

1. Push the project folder to a GitHub repository.
2. **GitHub Pages:** Go to **Settings → Pages → Deploy from a branch (`main` / `/root`)**.
3. **Netlify / Vercel:** Drag and drop the project folder or connect your GitHub repository (no build command required; publish directory is `.`).

---

## Course Information

* **Course:** IS107 – Application Development and Emerging Technologies
* **Institution:** University of Camarines Norte — College of Computing and Multimedia Studies
* **Block:** BSIS 2B
