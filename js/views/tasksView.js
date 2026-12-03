/**
 * All Tasks View (TasksFragment.java conversion)
 * Supports category filter pills (All, School, Work, Personal), search,
 * completed-first sorting, status badges (✓ / X), and Unmark / Remove actions.
 */

import { getAllTasks, getExcusedTaskIdSet } from '../storage.js';
import { createTaskCard } from '../components/taskCard.js';

const CATEGORIES = ['All', 'School', 'Work', 'Personal'];

let currentFilter = 'All';
let currentSearch = '';

export function renderTasksView(container, ctx) {
  const excusedSet = getExcusedTaskIdSet();
  let tasks = getAllTasks();

  if (currentFilter !== 'All') {
    tasks = tasks.filter((t) => t.category === currentFilter);
  }

  if (currentSearch.trim()) {
    const q = currentSearch.trim().toLowerCase();
    tasks = tasks.filter((t) =>
      t.name.toLowerCase().includes(q) ||
      (t.notes || '').toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    );
  }

  // Sort completed tasks to the top (newest completedAt first), then date/time ascending
  tasks.sort((a, b) => {
    if (a.completed && b.completed) {
      return (b.completedAt || 0) - (a.completedAt || 0);
    }
    if (a.completed) return -1;
    if (b.completed) return 1;
    const dateCmp = (a.date || '').localeCompare(b.date || '');
    if (dateCmp !== 0) return dateCmp;
    return (a.time || '').localeCompare(b.time || '');
  });

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">All Task</h1>
        <p class="page-subtitle">Filter by category, complete tasks, or unmark/remove entries.</p>
      </div>
    </div>

    <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; margin-bottom:14px;">
      <div class="filter-pills" style="margin-bottom:0;" role="tablist" aria-label="Task Categories">
        ${CATEGORIES.map((cat) => `
          <button
            type="button"
            class="pill ${currentFilter === cat ? 'active' : ''}"
            data-filter="${cat}"
            role="tab"
            aria-selected="${currentFilter === cat}">
            ${cat}
          </button>
        `).join('')}
      </div>

      <input
        id="tasks-search-input"
        class="field-input"
        type="search"
        placeholder="Search tasks..."
        value="${currentSearch.replace(/"/g, '&quot;')}"
        style="max-width:260px; padding:9px 14px;"
        aria-label="Search tasks" />
    </div>

    <div id="all-tasks-list" class="task-list"></div>
  `;

  container.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      renderTasksView(container, ctx);
    });
  });

  const searchInput = container.querySelector('#tasks-search-input');
  searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value;
    renderTasksView(container, ctx);
    const nextInput = container.querySelector('#tasks-search-input');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(currentSearch.length, currentSearch.length);
    }
  });

  const listEl = container.querySelector('#all-tasks-list');
  if (tasks.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <p>No tasks in this category yet.</p>
        <button id="tasks-empty-add" class="btn btn-primary btn-sm" type="button">+ Add Task</button>
      </div>
    `;
    listEl.querySelector('#tasks-empty-add').addEventListener('click', () => ctx.openAddTask());
  } else {
    tasks.forEach((task) => {
      const card = createTaskCard(task, {
        showCheckbox: true,
        showPriorityBadge: true,
        showDate: true,
        isExcused: excusedSet.has(task.id),
        onComplete: ctx.completeTask,
        onExcuse: ctx.excuseTask,
        onUnmark: ctx.unmarkTask,
        onRemove: ctx.removeTask,
        onBreakdownAI: ctx.openAISteps
      });
      listEl.appendChild(card);
    });
  }
}
