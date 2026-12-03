/**
 * Daily Planner View (PlannerFragment.java conversion)
 * Chronological vertical timeline with < Date > controls and date picker.
 */

import { getTasksByDate } from '../storage.js';
import { displayDateFromDbDate, displayTimeNoAmPm, shiftDbDate, today, escapeHtml } from '../dateUtil.js';

let plannerDate = today();

export function renderPlannerView(container, ctx) {
  const tasks = getTasksByDate(plannerDate);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Daily Planner</h1>
        <p class="page-subtitle">Visualize your schedule hour by hour.</p>
      </div>
      <button id="planner-today-btn" class="btn btn-secondary btn-sm" type="button">Jump to Today</button>
    </div>

    <div class="card">
      <div class="planner-date-bar">
        <button id="planner-prev" class="btn-back" type="button" aria-label="Previous Day">&lt;</button>
        <span class="planner-date-text">${displayDateFromDbDate(plannerDate)}</span>
        <button id="planner-next" class="btn-back" type="button" aria-label="Next Day">&gt;</button>
        <input id="planner-date-picker" class="field-input" type="date" value="${plannerDate}" style="max-width:165px; padding:8px 12px;" aria-label="Choose Planner Date" />
      </div>

      <div id="planner-timeline-host"></div>
    </div>
  `;

  container.querySelector('#planner-prev').addEventListener('click', () => {
    plannerDate = shiftDbDate(plannerDate, -1);
    renderPlannerView(container, ctx);
  });

  container.querySelector('#planner-next').addEventListener('click', () => {
    plannerDate = shiftDbDate(plannerDate, 1);
    renderPlannerView(container, ctx);
  });

  container.querySelector('#planner-today-btn').addEventListener('click', () => {
    plannerDate = today();
    renderPlannerView(container, ctx);
  });

  container.querySelector('#planner-date-picker').addEventListener('change', (e) => {
    if (e.target.value) {
      plannerDate = e.target.value;
      renderPlannerView(container, ctx);
    }
  });

  const host = container.querySelector('#planner-timeline-host');
  if (tasks.length === 0) {
    host.innerHTML = `
      <div class="empty-state" style="border:none;">
        <p>No tasks scheduled for ${displayDateFromDbDate(plannerDate)}.</p>
        <button id="planner-add-for-day" class="btn btn-primary btn-sm" type="button">+ Schedule Task for This Day</button>
      </div>
    `;
    host.querySelector('#planner-add-for-day').addEventListener('click', () => ctx.openAddTask(plannerDate));
    return;
  }

  host.innerHTML = `
    <div class="planner-timeline">
      ${tasks.map((t) => `
        <div class="planner-row">
          <div class="planner-time">${displayTimeNoAmPm(t.time)}</div>
          <div class="planner-node" style="${t.completed ? 'background:var(--green); box-shadow:0 0 0 2px var(--green);' : ''}"></div>
          <div class="card card-sm planner-slot-card">
            <div>
              <strong style="${t.completed ? 'text-decoration:line-through; color:var(--text-gray);' : ''}">${escapeHtml(t.name)}</strong>
              <div style="font-size:0.8rem; color:var(--text-gray); margin-top:2px;">
                ${escapeHtml(t.category)} &bull; ${escapeHtml(t.priority)} Priority
              </div>
            </div>
            <span class="priority-badge ${t.completed ? 'priority-low' : 'priority-medium'}">
              ${t.completed ? '✓ Done' : 'Pending'}
            </span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}
