# ANAYNAM — 10-Minute Recorded Video Presentation Guide (IS107)

## Submission Checklist (Per Official Announcement)
- **Maximum Duration:** **10 minutes** (aim for **8:30–9:30** so you never go over).
- **Format:** Pre-recorded video uploaded to Google Drive (set sharing permission to **Anyone with the link can view**).
- **Participant Rules:**
  - All group members must actively participate and explain their assigned roles.
  - Each member must wear a **name tag indicating their name and role/responsibility**.
  - Wear **appropriate, neat, and presentable attire**.
  - Demonstrate the **actual deployed Web Application URL** (not `localhost`).
  - Place the recorded video link **immediately below the Source Code Repository entry** in your submitted documentation.

---

## Suggested 9-Minute Script & Flow

### Part 1: Introduction (0:00 – 1:45) — *Member 1*
1. Greet the evaluators/panelists from CCMS, University of Camarines Norte (BSIS 2B).
2. Introduce each group member (visible on camera with name tag & role).
3. Introduce **ANAYNAM** (*"TO DO BETTER — Stop saying mañana. Start today."*), explain the Midterm Android app's original purpose, and show the deployed website URL on screen starting from the **Splash Screen**.

### Part 2: System Demonstration (1:45 – 6:30) — *Members 2 & 3*
The app starts with no sample tasks. Add a few test tasks during the demo if needed; **Settings → Clear All Tasks** asks for confirmation and preserves excuse history and preferences.
1. **Home Dashboard (0:45):** Click **Open your workspace**. Show the clean Today's Tasks state, Today's Progress ring, Streak card, and Mañana card. The overdue nudge appears after you add an overdue task.
2. **Task CRUD & Validation (1:15):**
   - Click **+ Add Task**, briefly show empty-name validation error, then add a real task (e.g., *"Submit IS107 Final Video"*).
   - Mark one task **✓ Done** and show the progress ring & streak update live.
   - Click **Excuse** on another task, pick **"Overwhelmed"**, add a note, and save.
   - Switch to **Tasks** tab: demonstrate category pills (`All`, `School`, `Work`, `Personal`), search bar, completed task floating to the top (`✓`), excused badge (`X`), and **Unmark**.
3. **Planner, Stats & Today Only Mode (1:00):**
   - Open **Planner** and step through dates with `<` / `>`.
   - Open **Stats** and point out Weekly Completed, On-time Rate, and the **Streak Calendar**.
   - Open **Today Only Mode** to show the distraction-free focus list.
4. **Emerging Technology Demo: AI Anti-Procrastination Coach & Focus Timer (1:45):**
   - Open **Mañana Meter** (show the live semicircle gauge, 7-day line chart, and AI Behavioral Diagnosis).
   - Open **AI Coach**: show how it detected the `"Overwhelmed"` excuse trigger, generate **5-Minute Starter Steps** for a pending task, ask a quick prompt (*"Plan my next 30 minutes"*), and click **Start Focus Timer** to jump straight into a countdown sprint.
   - In **Focus Timer**, briefly toggle Pomodoro / Short Break / Custom and click **Start** / **Pause**.
5. **Backup & Settings (0:30):**
   - Open **Backup & Export** → click **Export Now** (`anaynam_backup.json`) and show the updated Last Backup timestamp.
   - Open **Settings** → show Daily Goal stepper and local-only Log Out notice.

### Part 3: Technical Explanation (6:30 – 9:15) — *Member 4 + All Members Wrap-Up*
1. **Android-to-Web Conversion:** Explain how Java Activities/Fragments became modular ES6 views (`js/views/*.js`), Room SQLite became `localStorage` (`js/storage.js`), Android XML styles became CSS design tokens (`css/tokens.css`), and `GaugeView`/`SimpleLineChartView` became HTML5 Canvas (`js/charts.js`).
2. **Responsive Design:** Resize the browser window to mobile width (~390px) to show the sidebar switching cleanly into the Android-style 5-tab **Bottom Navigation** + floating `+` button.
3. **Emerging Technology Explanation:** Explain *what* it is (AI Anti-Procrastination Coach: Behavioral Pattern Engine + optional Google Gemini API), *why* it fits ANAYNAM (turns excuse logs into 5-minute action steps), and its *benefits & limitations* (works offline via heuristics, live generative coaching when a personal Gemini key is added).
4. **Closing:** Thank the evaluators and summarize how every group member contributed.
