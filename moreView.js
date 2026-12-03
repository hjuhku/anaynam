/**
 * More Hub View (MoreFragment.java conversion)
 */

const MORE_ITEMS = [
  { route: 'ai-coach', icon: 'assets/img/logo-icon.png', title: '✨ AI Anti-Procrastination Coach', desc: 'Smart excuse pattern insights & 5-minute starter steps' },
  { route: 'excuse-log', icon: 'assets/img/el.png', title: 'Excuse Log', desc: 'Log why you postponed a task and review excuse history' },
  { route: 'manana-meter', icon: 'assets/img/mm.png', title: 'Mañana Meter', desc: 'Gauge your procrastination level and 7-day history' },
  { route: 'today-only', icon: 'assets/img/tom1.png', title: 'Today Only Mode', desc: 'Distraction-free view focused strictly on today' },
  { route: 'focus-timer', icon: 'assets/img/ft.png', title: 'Focus Timer', desc: 'Pomodoro, Short Break, Long Break & Custom timers' },
  { route: 'backup', icon: 'assets/img/lb.png', title: 'Local Backup / Export', desc: 'Export or import your tasks as anaynam_backup.json' },
  { route: 'settings', icon: 'assets/img/settings.png', title: 'Settings', desc: 'Focus reminders, daily goal (1–15), notifications & AI key' },
  { route: 'about', icon: 'assets/img/about.png', title: 'About ANAYNAM', desc: 'Our mission, how ANAYNAM works & project credits' }
];

export function renderMoreView(container, ctx) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">More</h1>
        <p class="page-subtitle">Productivity tools, analytics, backup, and preferences.</p>
      </div>
    </div>

    <div class="more-list">
      ${MORE_ITEMS.map((item) => `
        <button type="button" class="more-row" data-more-route="${item.route}">
          <img src="${item.icon}" alt="" />
          <div>
            <div class="more-row-title">${item.title}</div>
            <div class="more-row-desc">${item.desc}</div>
          </div>
        </button>
      `).join('')}
    </div>
  `;

  container.querySelectorAll('[data-more-route]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.navigate(btn.dataset.moreRoute));
  });
}
