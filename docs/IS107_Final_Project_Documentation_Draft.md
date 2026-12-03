# COLLEGE OF COMPUTING AND MULTIMEDIA STUDIES
## IS107 – APPLICATION DEVELOPMENT AND EMERGING TECHNOLOGIES
### FINAL PROJECT DOCUMENTATION
**Website Conversion: Android Application to Web Application**

- **Project Title:** ANAYNAM – Anti-Procrastination Productivity Web Application
- **Project Type:** Group
- **Project Members:**
  - [Complete Name 1]
  - [Complete Name 2]
  - [Complete Name 3]
  - [Add names if necessary]
- **Block:** BSIS 2B
- **Original Midterm Android Application:** ANAYNAM (Java + AndroidX + Room SQLite)
- **Deployed Web Application URL:** [Insert GitHub Pages / Netlify / Vercel URL]
- **Source Code Repository:** [Insert GitHub Repository URL]
- **Recorded Video Presentation:** [Insert Accessible Google Drive / Video Link Immediately Below Repository URL]

---

## 1. PROJECT OVERVIEW

- **Purpose of the Application:** ANAYNAM (*mañana* spelled backward) is a personal productivity and anti-procrastination web application designed to help users stop saying *"mañana"* (putting tasks off until tomorrow) and start completing tasks today.
- **Problem or Need It Addresses:** Students and young professionals frequently suffer from task paralysis, missed deadlines, and repeated procrastination. Standard to-do lists only track what needs to be done—they do not measure procrastination habits, capture *why* tasks are delayed, or help users break inertia.
- **Intended Users:** College students, working individuals, and anyone looking to build daily task-completion consistency without account sign-up friction.
- **Brief Explanation of How the System Works:** Users add scheduled tasks with categories, priorities, dates, and deadlines. On the **Home** dashboard, users see today's progress ring, streak, Mañana status, and incomplete tasks. Completing a task updates progress and streaks; postponing a task opens the **Excuse Log** to record why. The **Mañana Meter** and **Stats** views visualize 7-day trends and monthly streaks, while the **AI Anti-Procrastination Coach** analyzes excuse patterns and breaks overwhelming tasks into 5-minute starter steps linked directly to the **Focus Timer**.

---

## 2. SYSTEM FEATURES AND FUNCTIONALITIES

1. **Splash Screen:** Introduces ANAYNAM's identity (`ANAYNAM — TO DO BETTER`, *"Stop saying mañana. Start today."*) and transitions into the main app workspace. *(Insert screenshot)*
2. **Home Dashboard & "From Future You" Overdue Nudge:** Displays Today's Progress ring, Streak days, Mañana status (`LOW`/`HIGH`), AI Coach quick insight, Today's Tasks, and a session modal nudging users when a task passes its deadline. *(Insert screenshot)*
3. **All Tasks & Category Filtering:** Lists all tasks sorted completed-first, filterable by `All`, `School`, `Work`, and `Personal`, plus live keyword search, status badges (`✓` / `X`), priority tags, touch-swipe gestures, and Unmark/Remove confirmations. *(Insert screenshot)*
4. **Add Task Form:** Validated modal form capturing Task Name (required), Category, Priority, Date, Start Time, Deadline, and Notes. *(Insert screenshot)*
5. **Daily Planner:** Chronological timeline displaying tasks for any selected day with `<` / `>` navigation and a date picker. *(Insert screenshot)*
6. **Stats & Streak Calendar:** Displays Tasks Completed This Week, On-time Rate, Current Streak, and a color-coded monthly Streak Calendar. *(Insert screenshot)*
7. **Mañana Meter:** Renders an HTML5 Canvas semicircle gauge (`0–100`) and 7-day history line chart classifying procrastination level (`Low`, `Medium`, `High`). *(Insert screenshot)*
8. **Today Only Mode:** Distraction-free view focusing exclusively on today's incomplete tasks. *(Insert screenshot)*
9. **Focus Timer:** Pomodoro (`25:00`), Short Break (`05:00`), Long Break (`15:00`), and Custom (`1–180` min) countdown timer linked to active tasks with Web Audio chime and optional notifications. *(Insert screenshot)*
10. **Excuse Log & History:** Records postponement reasons (`Too tired`, `Forgot`, `Not ready yet`, `Overwhelmed`, `Not in the mood`, `Other`) with notes and displays a searchable history list. *(Insert screenshot)*
11. **Backup & Export:** Exports data to `anaynam_backup.json` and imports validated JSON backups while tracking the Last Backup timestamp. *(Insert screenshot)*
12. **Settings & About:** Persists Focus Reminders, Daily Goal (`1–15`), Notifications, optional Gemini API key, Demo Reset, and About dialogs. *(Insert screenshot)*

---

## 3. ANDROID-TO-WEB CONVERSION

*(Insert side-by-side screenshots of the Android app and converted Web app here.)*

| Feature / Component | Original Midterm Android | Converted Web Application | Improvements / Adaptations |
|---|---|---|---|
| **Entry Screen** | `SplashActivity` | `#splash-screen` in `index.html` | Centered responsive card with instant transition |
| **Navigation** | `MainActivity` + `BottomNavigationView` | Responsive Sidebar (desktop/tablet) + Bottom Nav (mobile) + Hash Router | Works naturally across phones, tablets, and laptops |
| **Task Storage** | Room SQLite (`AppDatabase`) + `SharedPreferences` | `localStorage` repository (`js/storage.js`) | Preserves zero-login offline design with instant persistence |
| **Task Interactions** | `ItemTouchHelper` swipe left/right + long-press | Touch-swipe gestures **plus** inline desktop action buttons (`✓ Done`, `Excuse`, `Unmark`, `Remove`) | Accessible to mouse, keyboard, and touch users |
| **Custom Charts** | `GaugeView.java` & `SimpleLineChartView.java` | HTML5 Canvas (`js/charts.js`) + SVG rings | High-DPI crisp rendering on any screen width |
| **Backup & Export** | Fixed app-external file (`anaynam_backup.json`) | Browser JSON file download (`Blob`) + `<input type="file">` import with validation | Portable backups across devices |
| **Excuse Log** | Submission form only | Submission form + task selector + **Recent Excuse History** list | Users can review past postponement patterns |
| **Emerging Tech** | None in Midterm | **AI Anti-Procrastination Coach** (`js/aiCoach.js`) | Turns logged excuses and deadlines into actionable coaching |

---

## 4. TECHNOLOGIES USED

| Technology / Tool | Purpose / Usage |
|---|---|
| **HTML5** | Semantic page landmarks, accessible dialogs, forms, and input types (`date`, `time`, `number`, `search`) |
| **CSS3** | Design tokens (`tokens.css`), responsive Grid/Flexbox layouts (`base.css`), reusable components (`components.css`), and view styling (`views.css`) |
| **JavaScript (ES6 Modules)** | Client-side routing, DOM rendering, form validation, timer logic, touch-swipe gestures, and Web Audio/Notification APIs |
| **HTML5 Canvas & SVG** | Mañana Meter semicircle gauge, 7-day trend chart, Home progress ring, and Focus Timer ring |
| **Database / Storage (`localStorage` + JSON File API)** | Client-side persistence for `tasks`, `excuse_logs`, and `prefs`, plus `anaynam_backup.json` export/import |
| **AI / Emerging Tech (`aiCoach.js` + Gemini Interactions API)** | Client-side Behavioral Pattern Analyzer + optional live Google Gemini `gemini-3.5-flash-lite` integration |
| **Hosting Platform** | [GitHub Pages / Netlify / Vercel] for public online HTTPS access |

---

## 5. EMERGING TECHNOLOGY INTEGRATION

* **Name of Emerging Technology:** AI Anti-Procrastination Coach & Behavioral Pattern Analyzer (Generative AI + Rule-Based Behavioral Analytics).
* **Brief Description:** An intelligent coaching engine integrated into ANAYNAM (`js/aiCoach.js` and `js/views/aiCoachView.js`) that analyzes a user's tasks, deadlines, streaks, and `ExcuseLog` history to diagnose procrastination triggers and break intimidating tasks into 3 small 5-minute starter steps.
* **How It Was Integrated:**
  - Appears as a quick-insight banner on **Home**, a behavioral diagnosis card on **Mañana Meter**, a `"✨ Steps"` action on task cards and the **"From Future You"** modal, and a dedicated **AI Coach** workspace (`#ai-coach`).
  - Uses a **Dual-Engine Architecture**: an always-available offline **Smart Behavioral Engine** plus optional **Live Google Gemini AI** (`gemini-3.5-flash-lite` Interactions API) configured via Settings with automatic fallback. Requests are stateless and are not stored by the API.
* **Purpose, Benefits & Limitations:**
  - **Purpose & Benefits:** Solves task paralysis ("Overwhelmed", "Not ready yet") by turning passive excuse tracking into personalized micro-steps and 1-click Focus Timer sprints.
  - **Limitations:** Offline mode relies on deterministic heuristic rules; live Gemini mode requires internet access and a user-supplied API key (stored locally in the browser rather than a shared backend server).
* **Screenshots:** *(Insert screenshots of AI Coach workspace and 5-Minute Starter Steps modal.)*

---

## 6. SYSTEM INTERFACE AND USER GUIDE

1. **Entering the App:** Open the deployed URL → click **Get Started →** on the Splash screen.
2. **Adding a Task:** Click **+ Add Task** (sidebar or floating `+` button) → enter Task Name, Category, Priority, Date, Time, Deadline, and Notes → click **Add Task**.
3. **Completing or Postponing a Task:** On **Home** or **Today Only Mode**, swipe right (or click **✓ Done**) to finish, or swipe left (or click **Excuse**) to log why you postponed it.
4. **Filtering & Unmarking Tasks:** Open **Tasks** → filter by `All`, `School`, `Work`, or `Personal` → click **Unmark** or **Remove** on completed/excused tasks.
5. **Using the AI Coach & Focus Timer:** Open **AI Coach** to view your procrastination risk, generate **5-Minute Starter Steps**, ask the coach a question, and launch a **Focus Timer** sprint in one click.
6. **Backing Up Data:** Open **More → Local Backup / Export** → click **Export Now** to download `anaynam_backup.json`, or **Import File** to restore.

---

## 7. SYSTEM TESTING

> Note: Run and record actual results in a live browser before capturing screenshots for submission.

| Feature / Functionality Tested | Expected Result | Actual Result | Status |
|---|---|---|---|
| Splash Screen & Navigation | Splash transitions to Home; all 5 tabs and More sub-views load cleanly | [Verify in browser] | [Pass/Fail] |
| Add Task Form Validation & Persistence | Empty name / invalid deadline shows inline error; valid task persists after refresh | [Verify in browser] | [Pass/Fail] |
| Task Completion, Excuse Log, Unmark & Remove | Progress ring updates; excuse appears in history; unmark/remove updates list | [Verify in browser] | [Pass/Fail] |
| Mañana Meter & Streak Calendar | Gauge needle, 7-day chart, and monthly calendar match task data | [Verify in browser] | [Pass/Fail] |
| AI Coach & Micro-Step Breaker | Diagnoses top excuse and generates 3 starter steps; launches Focus Timer | [Verify in browser] | [Pass/Fail] |
| Focus Timer & Custom Validation | Pomodoro/Breaks/Custom count down; invalid custom mins rejected | [Verify in browser] | [Pass/Fail] |
| JSON Export / Import Backup | Downloads valid `anaynam_backup.json`; rejects invalid JSON; imports tasks | [Verify in browser] | [Pass/Fail] |
| Responsive Desktop & Mobile Views | Sidebar on desktop; bottom nav on mobile; no horizontal overflow | [Verify in browser] | [Pass/Fail] |

---

## 8. SYSTEM DEPLOYMENT AND ACCESS

* **Hosting Platform:** [GitHub Pages / Netlify / Vercel]
* **Web Application URL:** [Insert Live URL]
* **Source Code Repository:** [Insert GitHub Repository URL]
* **System Requirements:** Modern web browser (Chrome, Edge, Firefox, or Safari) on desktop, tablet, or smartphone; internet connection to access the deployed URL (tasks persist locally offline afterward).
* **Access Instructions:** Open the deployed Web Application URL in any browser and click **Get Started →**. No account registration or login is required.

---

## 9. CHALLENGES ENCOUNTERED

| Challenges | Solutions |
|---|---|
| Android `ItemTouchHelper` swipe gestures do not translate directly to desktop mouse/keyboard users | Implemented dual interaction in `taskCard.js`: touch-swipe gestures for mobile **plus** clear inline action buttons (`✓ Done`, `Excuse`, `Unmark`, `Remove`) for desktop |
| Android Room SQLite & `SharedPreferences` are native-only APIs | Built a modular `localStorage` repository (`js/storage.js`) mirroring the exact `Task`, `ExcuseLog`, and `Prefs` schemas with JSON Export/Import |
| Integrating AI safely on a static client-side web app without exposing private API keys in public GitHub code | Designed a Dual-Engine `aiCoach.js` with an always-working offline Smart Behavioral Engine plus an optional browser-stored Gemini API key setting |
| Converting custom Android Canvas `GaugeView` and `SimpleLineChartView` cleanly | Rebuilt both visualizations using high-DPI HTML5 Canvas (`js/charts.js`) that scales crisply across mobile and desktop screens |

---

## 10. TEAM CONTRIBUTIONS (BSIS 2B)

| Name of Member | Tasks / Responsibilities |
|---|---|
| [Member 1 Name] | Project Lead, Architecture & Android-to-Web Core Logic (`app.js`, `storage.js`, `streakService.js`) |
| [Member 2 Name] | UI/UX Design System & Responsive CSS (`tokens.css`, `base.css`, `components.css`, `views.css`) |
| [Member 3 Name] | Views & Interactive Components (`homeView.js`, `tasksView.js`, `plannerView.js`, `statsView.js`, `taskCard.js`, `modals.js`) |
| [Member 4 Name] | Emerging Technology (`aiCoach.js`, `aiCoachView.js`), Focus Timer, Mañana Meter Canvas & Documentation |
