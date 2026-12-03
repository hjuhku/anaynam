/**
 * Today Only Mode View (TodayOnlyModeActivity.java conversion)
 * Distraction-free screen showing only today's incomplete tasks.
 */

import { getTasksByDate } from '../storage.js';
import { today } from '../dateUtil.js';
import { createTaskCard } from '../components/taskCard.js';

export function renderTodayOnlyView(container, ctx) {
  const incompleteToday = getTasksByDate(today()).filter((t) => !t.completed);

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <button type="button" class="btn-back" data-back="more" aria-label="Back">&larr;</button>
        <div>
          <h1 class="page-title">Today Only Mode</h1>
          <p class="page-subtitle">Zero future clutter — only what matters right now.</p>
        </div>
      </div>
    </div>

    <div class="card today-only-hero">
      <img src="assets/img/tom.png" alt="Focus on Today" class="today-only-banner" />
      <h2 style="margin:0; font-size:1.35rem; font-weight:800; line-height:1.35;">
        Focus on Today.<br />Not on Someday.
      </h2>
    </div>

    <div class="section-heading-row">
      <h2 class="section-heading">Today's Task (${incompleteToday.length})</h2>
      <button type="button" id="today-only-timer-btn" class="btn btn-outline-maroon btn-sm">
        ⏱ Open Focus Timer
      </button>
    </div>

    <div id="today-only-list" class="task-list"></div>
  `;

  container.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('more'));
  container.querySelector('#today-only-timer-btn').addEventListener('click', () => ctx.navigate('focus-timer'));

  const listEl = container.querySelector('#today-only-list');
  if (incompleteToday.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <p>No incomplete tasks left today! You beat the mañana habit.</p>
        <button type="button" id="today-only-home-btn" class="btn btn-primary btn-sm">Return to Home</button>
      </div>
    `;
    listEl.querySelector('#today-only-home-btn').addEventListener('click', () => ctx.navigate('home'));
    return;
  }

  incompleteToday.forEach((task) => {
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
