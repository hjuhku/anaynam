/**
 * Home Dashboard View (HomeFragment.java conversion)
 */

import { getTasksByDate, getPrefs } from '../storage.js';
import { currentTimeHHmm, getTimeGreeting, today, escapeHtml } from '../dateUtil.js';
import { syncStreakWithToday, getMananaScore } from '../streakService.js';
import { buildProgressRingSvg } from '../charts.js';
import { analyzeHabits } from '../aiCoach.js';
import { createTaskCard } from '../components/taskCard.js';
import { openFutureYouModal } from '../components/modals.js';

export function renderHomeView(container, ctx) {
  const todayStr = today();
  const todayTasks = getTasksByDate(todayStr);
  const incompleteTasks = todayTasks.filter((t) => !t.completed);
  const total = todayTasks.length;
  const done = total - incompleteTasks.length;
  const percent = total === 0 ? 0 : Math.round((done * 100) / total);

  const streak = syncStreakWithToday();
  const mananaLabel = getMananaScore().classification.level.toUpperCase();
  const prefs = getPrefs();
  const goalTarget = Math.min(prefs.dailyGoal, total);
  const aiInsight = analyzeHabits();

  container.innerHTML = `
    <div class="page-header home-page-header">
      <div>
        <h1 class="page-title">${getTimeGreeting()} 👋</h1>
        <p class="page-subtitle">Let's do it now. Daily Goal: ${prefs.dailyGoal} tasks</p>
      </div>
      <button id="home-today-only-btn" class="btn btn-outline-maroon btn-sm" type="button">
        Today Only Mode
      </button>
    </div>

    <div class="home-grid">
      <div class="card progress-card">
        <div>
          <h2 style="margin:0; font-size:1.1rem; font-weight:800;">Today's Progress</h2>
          <p style="margin:6px 0 0; color:var(--text-gray); font-size:0.95rem;">
            ${done} of ${total} scheduled tasks completed
          </p>
          <p style="margin:6px 0 0; color:var(--maroon); font-size:0.82rem; font-weight:700;">
            ${total === 0
              ? `0 of ${prefs.dailyGoal} goal tasks`
              : done >= goalTarget
                ? `🎉 ${done} of ${goalTarget} goal tasks — goal reached!`
                : `${done} of ${goalTarget} goal tasks`}
          </p>
        </div>
        <div class="progress-ring-wrap">
          ${buildProgressRingSvg(percent)}
          <div class="progress-ring-label">${percent}%</div>
        </div>
      </div>

      <div class="home-metrics-pair">
        <div id="card-streak-link" class="card card-interactive metric-mini-card" role="button" tabindex="0" title="View Streak Calendar">
          <div class="metric-emoji" aria-hidden="true">🔥</div>
          <div class="metric-value">${streak} ${streak === 1 ? 'DAY' : 'DAYS'}</div>
          <div class="metric-label">STREAK</div>
        </div>
        <div id="card-manana-link" class="card card-interactive metric-mini-card" role="button" tabindex="0" title="Open Mañana Meter">
          <div class="metric-emoji" aria-hidden="true">📈</div>
          <div class="metric-value" style="color:${mananaLabel === 'LOW' ? 'var(--green-dark)' : mananaLabel === 'MEDIUM' ? 'var(--gold-dark)' : mananaLabel === 'NO DATA' ? 'var(--text-gray)' : 'var(--red-dark)'};">${mananaLabel}</div>
          <div class="metric-label">MAÑANA</div>
        </div>
      </div>
    </div>

    <div class="card ai-banner-card">
      <div>
        <div class="ai-chip">✨ AI Anti-Procrastination Coach &bull; Risk: ${aiInsight.riskLevel}</div>
        <h3 style="margin:0 0 4px; font-size:1.02rem; font-weight:800;">${escapeHtml(aiInsight.insightTitle)}</h3>
        <p style="margin:0; font-size:0.9rem; color:var(--text-gray);">${escapeHtml(aiInsight.strategy)}</p>
      </div>
      <button id="home-open-ai-btn" class="btn btn-primary btn-sm" type="button" style="white-space:nowrap;">
        Open AI Coach &rarr;
      </button>
    </div>

    <div class="section-heading-row">
      <h2 class="section-heading">Today's focus <span>(${incompleteTasks.length})</span></h2>
      <span class="swipe-tip">Choose what deserves your attention next</span>
    </div>

    <div id="home-today-list" class="task-list"></div>
  `;

  container.querySelector('#home-today-only-btn').addEventListener('click', () => ctx.navigate('today-only'));
  container.querySelector('#home-open-ai-btn').addEventListener('click', () => ctx.navigate('ai-coach'));

  const goStats = () => ctx.navigate('stats');
  const goMeter = () => ctx.navigate('manana-meter');
  [
    [container.querySelector('#card-streak-link'), goStats],
    [container.querySelector('#card-manana-link'), goMeter]
  ].forEach(([card, navigate]) => {
    card.addEventListener('click', navigate);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        navigate();
      }
    });
  });

  const listEl = container.querySelector('#home-today-list');
  if (incompleteTasks.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <p>No incomplete tasks left today — tap <strong>+</strong> to add one!</p>
        <button id="home-empty-add" class="btn btn-primary btn-sm" type="button">+ Add Task</button>
      </div>
    `;
    listEl.querySelector('#home-empty-add').addEventListener('click', () => ctx.openAddTask());
  } else {
    incompleteTasks.forEach((task) => {
      const card = createTaskCard(task, {
        showCheckbox: false,
        showPriorityBadge: false,
        showDate: false,
        onComplete: ctx.completeTask,
        onExcuse: ctx.excuseTask,
        onBreakdownAI: ctx.openAISteps
      });
      listEl.appendChild(card);
    });
  }

  // Trigger "From Future You" overdue nudge once per session (matching HomeFragment.java)
  const nowHHmm = currentTimeHHmm();
  const overdueTask = incompleteTasks.find((t) => t.deadline && t.deadline < nowHHmm);
  if (prefs.focusReminders && overdueTask && !ctx.hasShownFutureYou()) {
    ctx.markFutureYouShown();
    openFutureYouModal(overdueTask, {
      onDoItNow: (t) => {
        const target = listEl.querySelector(`[data-task-id="${t.id}"]`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      onOpenAI: (t) => ctx.openAISteps(t)
    });
  }
}
