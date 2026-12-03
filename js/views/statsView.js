/**
 * Stats & Streak Calendar View (StatsFragment.java conversion)
 */

import { getAllTasks, getPrefs } from '../storage.js';
import { formatDbDate, startOfCurrentWeekMillis } from '../dateUtil.js';
import { syncStreakWithToday } from '../streakService.js';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function renderStatsView(container) {
  const allTasks = getAllTasks();
  const dailyGoal = getPrefs().dailyGoal;
  const weekStart = startOfCurrentWeekMillis();

  let completedThisWeek = 0;
  let totalDone = 0;
  let onTimeDone = 0;
  const totalPerDate = {};
  const completedPerDate = {};

  allTasks.forEach((t) => {
    if (t.date) {
      totalPerDate[t.date] = (totalPerDate[t.date] || 0) + 1;
      if (t.completed) {
        completedPerDate[t.date] = (completedPerDate[t.date] || 0) + 1;
      }
    }
    if (t.completed) {
      totalDone++;
      if (/^\d{4}-\d{2}-\d{2}$/.test(t.date || '')) {
        const [year, month, day] = t.date.split('-').map(Number);
        const hasDeadline = /^\d{2}:\d{2}$/.test(t.deadline || '');
        const deadline = hasDeadline
          ? new Date(year, month - 1, day, ...t.deadline.split(':').map(Number)).getTime()
          : new Date(year, month - 1, day + 1).getTime();
        if (Number(t.completedAt) > 0 && Number(t.completedAt) < deadline) onTimeDone++;
      }
      if ((t.completedAt || 0) >= weekStart) {
        completedThisWeek++;
      }
    }
  });

  const onTimeRate = totalDone === 0 ? 0 : Math.round((onTimeDone * 100) / totalDone);
  const streak = syncStreakWithToday();

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayDay = now.getDate();

  const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    .map((d) => `<div class="cal-header">${d}</div>`)
    .join('');

  let cellsHtml = '';
  for (let i = 0; i < firstDayOfWeek; i++) {
    cellsHtml += '<div class="cal-cell" aria-hidden="true"></div>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dbDate = formatDbDate(new Date(year, month, day));
    const total = totalPerDate[dbDate] || 0;
    const done = completedPerDate[dbDate] || 0;
    const isToday = day === todayDay;
    const required = Math.min(dailyGoal, total);
    const isGoalMet = total > 0 && done >= required;
    const isSoftGreen = !isGoalMet && (done > 0 || isToday);

    const classes = [
      'cal-cell',
      isGoalMet ? 'cal-cell--done' : '',
      isSoftGreen ? 'cal-cell--partial' : '',
      isToday ? 'cal-cell--today' : ''
    ].filter(Boolean).join(' ');

    const title = total > 0 ? `${dbDate}: ${done}/${required} daily goal tasks` : dbDate;
    cellsHtml += `<div class="${classes}" title="${title}">${isGoalMet ? '✓' : day}</div>`;
  }

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Progress</h1>
        <p class="page-subtitle">Your consistency metrics and monthly streak calendar.</p>
      </div>
    </div>

    <div class="stats-kpi-grid">
      <div class="card">
        <p class="kpi-title">Tasks Completed This Week</p>
        <p class="kpi-number">${completedThisWeek}</p>
      </div>
      <div class="card">
        <p class="kpi-title">On-time Rate</p>
        <p class="kpi-number kpi-number--green">${onTimeRate}%</p>
      </div>
      <div class="card">
        <p class="kpi-title">Current Streak 🔥</p>
        <p class="kpi-number kpi-number--red">${streak} ${streak === 1 ? 'day' : 'days'}</p>
      </div>
    </div>

    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <h2 style="margin:0; font-size:1.2rem; font-weight:800;">Streak Calendar</h2>
        <span style="font-weight:700; color:var(--maroon);">${MONTH_NAMES[month]} ${year}</span>
      </div>

      <div class="calendar-grid">
        ${dayHeaders}
        ${cellsHtml}
      </div>

      <div class="calendar-legend">
        <span><span class="legend-dot" style="background:var(--green);"></span>Daily goal met (streak day)</span>
        <span><span class="legend-dot" style="background:var(--green-soft); border:1px solid var(--green);"></span>In progress / Today</span>
      </div>
    </div>
  `;
}
