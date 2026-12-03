/**
 * Reusable TaskCard component converting Android item_task.xml + TaskAdapter.java.
 * Supports BOTH:
 * - Mobile touch-swipe gestures (swipe right -> complete, swipe left -> excuse / unmark)
 * - Accessible desktop & keyboard inline action buttons
 */

import { displayDateFromDbDate, displayTimeFromDbTime, currentTimeHHmm, today } from '../dateUtil.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getPriorityClass(priority) {
  if (priority === 'High') return 'priority-high';
  if (priority === 'Low') return 'priority-low';
  return 'priority-medium';
}

export function createTaskCard(task, options = {}) {
  const {
    showCheckbox = true,
    showPriorityBadge = true,
    showDate = false,
    isExcused = false,
    onComplete,
    onExcuse,
    onUnmark,
    onRemove,
    onBreakdownAI
  } = options;

  const isMarked = Boolean(task.completed) || Boolean(isExcused);
  const isOverdue = !task.completed && task.date === today() && task.deadline && task.deadline < currentTimeHHmm();

  const wrapper = document.createElement('article');
  wrapper.className = `task-item ${task.completed ? 'task-item--completed' : ''} ${isOverdue ? 'task-item--overdue' : ''}`;
  wrapper.dataset.taskId = String(task.id);

  let statusHtml = '';
  if (showCheckbox) {
    if (task.completed) {
      statusHtml = `<button type="button" class="task-status-box task-status-box--done" title="Completed (click to unmark)" aria-label="Task completed">✓</button>`;
    } else if (isExcused) {
      statusHtml = `<button type="button" class="task-status-box task-status-box--excused" title="Excused (click to unmark)" aria-label="Task excused">X</button>`;
    } else {
      statusHtml = `<button type="button" class="task-status-box" title="Mark task complete" aria-label="Complete ${escapeHtml(task.name)}"></button>`;
    }
  }

  const timeRange = task.time
    ? `${displayTimeFromDbTime(task.time)}${task.deadline ? ` – ${displayTimeFromDbTime(task.deadline)}` : ''}`
    : '';
  const datePart = showDate && task.date ? displayDateFromDbDate(task.date) : '';

  const actionsHtml = isMarked
    ? `
      <button type="button" class="task-action-btn task-action-btn--unmark" data-action="unmark">Unmark</button>
      <button type="button" class="task-action-btn task-action-btn--remove" data-action="remove">Remove</button>
    `
    : `
      <button type="button" class="task-action-btn task-action-btn--complete" data-action="complete" title="Complete task">✓ Done</button>
      <button type="button" class="task-action-btn task-action-btn--excuse" data-action="excuse" title="Log excuse / postpone">Excuse</button>
      ${onBreakdownAI ? `<button type="button" class="task-action-btn task-action-btn--ai" data-action="ai" title="AI 5-minute starter steps">✨ Steps</button>` : ''}
    `;

  wrapper.innerHTML = `
    <div class="task-swipe-bg" aria-hidden="true">
      <div class="task-swipe-hint-left">${isMarked ? 'Already marked' : '✓ Complete'}</div>
      <div class="task-swipe-hint-right">${isMarked ? 'Unmark / Remove' : 'Log Excuse'}</div>
    </div>
    <div class="task-foreground">
      ${statusHtml}
      <div class="task-body">
        <h3 class="task-name">${escapeHtml(task.name)}</h3>
        <div class="task-meta">
          <span class="task-category-tag">${escapeHtml(task.category)}</span>
          ${datePart ? `<span>${escapeHtml(datePart)}</span>` : ''}
          ${timeRange ? `<span>🕒 ${escapeHtml(timeRange)}</span>` : ''}
          ${isOverdue ? '<span class="task-overdue-tag">Overdue</span>' : ''}
        </div>
        ${task.notes ? `<div class="task-meta"><span>${escapeHtml(task.notes)}</span></div>` : ''}
      </div>
      ${showPriorityBadge ? `<span class="priority-badge ${getPriorityClass(task.priority)}">${escapeHtml(task.priority)}</span>` : ''}
      <div class="task-actions">
        ${actionsHtml}
      </div>
    </div>
  `;

  const fg = wrapper.querySelector('.task-foreground');
  const statusBtn = wrapper.querySelector('.task-status-box');

  if (statusBtn) {
    statusBtn.addEventListener('click', () => {
      if (isMarked) {
        onUnmark?.(task);
      } else {
        onComplete?.(task);
      }
    });
  }

  wrapper.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      if (action === 'complete') onComplete?.(task);
      if (action === 'excuse') onExcuse?.(task);
      if (action === 'unmark') onUnmark?.(task);
      if (action === 'remove') onRemove?.(task);
      if (action === 'ai') onBreakdownAI?.(task);
    });
  });

  // Touch swipe support (mirrors Android ItemTouchHelper)
  let startX = 0;
  let startY = 0;
  let dx = 0;
  let tracking = false;

  fg.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    dx = 0;
    tracking = true;
    fg.style.transition = 'none';
  }, { passive: true });

  fg.addEventListener('touchmove', (e) => {
    if (!tracking || e.touches.length !== 1) return;
    const curX = e.touches[0].clientX - startX;
    const curY = e.touches[0].clientY - startY;
    if (Math.abs(curY) > Math.abs(curX) && Math.abs(dx) < 10) {
      tracking = false;
      return;
    }
    dx = Math.max(-130, Math.min(130, curX));
    fg.style.transform = `translateX(${dx}px)`;
    wrapper.classList.toggle('swiping-right', dx > 25);
    wrapper.classList.toggle('swiping-left', dx < -25);
  }, { passive: true });

  fg.addEventListener('touchend', () => {
    if (!tracking) return;
    tracking = false;
    fg.style.transition = 'transform 200ms ease';
    fg.style.transform = 'translateX(0)';
    wrapper.classList.remove('swiping-right', 'swiping-left');

    if (dx > 80) {
      if (!isMarked) onComplete?.(task);
    } else if (dx < -80) {
      if (isMarked) onUnmark?.(task);
      else onExcuse?.(task);
    }
  });

  return wrapper;
}
