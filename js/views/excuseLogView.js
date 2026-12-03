/**
 * Excuse Log View (ExcuseLogActivity.java conversion + Excuse History list)
 */

import { addExcuseLog, deleteExcuseLog, getAllExcuses, getAllTasks } from '../storage.js';
import { escapeHtml, formatTimestamp } from '../dateUtil.js';
import { showToast } from '../components/toast.js';

const REASONS = [
  'Too tired',
  'Forgot',
  'Not ready yet',
  'Overwhelmed',
  'Not in the mood',
  'Other'
];

export function renderExcuseLogView(container, ctx) {
  const incompleteTasks = getAllTasks().filter((t) => !t.completed);
  const logs = getAllExcuses();
  const reasons = [...new Set([...REASONS, ...logs.map((log) => log.reason)])];
  const countsByReason = reasons.map((reason) => ({
    reason,
    count: logs.filter((log) => log.reason === reason).length
  }));

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <button type="button" class="btn-back" data-back="more" aria-label="Back">&larr;</button>
        <div>
          <h1 class="page-title">Excuse Log</h1>
          <p class="page-subtitle">Track why tasks get postponed so the AI Coach can help break the pattern.</p>
        </div>
      </div>
      <button type="button" id="excuse-to-ai-btn" class="btn btn-outline-maroon btn-sm">
        ✨ Analyze Patterns
      </button>
    </div>

    <div class="excuse-layout">
      <div class="card">
        <h2 style="margin:0 0 14px; font-size:1.1rem; font-weight:800;">Log a Postponed Task</h2>
        <form id="excuse-page-form">
          <div class="form-group">
            <label class="field-label" for="excuse-page-task">Task</label>
            <select id="excuse-page-task" class="field-select">
              <option value="-1">General / No specific task</option>
              ${incompleteTasks.map((t) => `
                <option value="${t.id}">${escapeHtml(t.name)} (${escapeHtml(t.category)})</option>
              `).join('')}
            </select>
          </div>

          <p class="field-label" style="margin-bottom:8px;">Why did you postpone this task?</p>
          <div class="radio-stack">
            ${REASONS.map((r, i) => `
              <label class="radio-option">
                <input type="radio" name="pageExcuseReason" value="${r}" ${i === 0 ? 'checked' : ''} />
                <span>${r}</span>
              </label>
            `).join('')}
          </div>

          <div class="form-group">
            <label class="field-label" for="excuse-page-note">Note (optional)</label>
            <textarea id="excuse-page-note" class="field-textarea" placeholder="Add note (optional)"></textarea>
          </div>

          <button type="submit" class="btn btn-primary btn-block">Save</button>
        </form>
      </div>

      <div class="card">
        <h2 style="margin:0 0 10px; font-size:1.1rem; font-weight:800;">Excuse History (${logs.length})</h2>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:14px;">
          ${countsByReason.map(({ reason, count }) => `
            <span class="priority-badge priority-medium">${escapeHtml(reason)}: ${count}</span>
          `).join('')}
        </div>
        <div id="excuse-history-list">
          ${logs.length === 0
            ? `<div class="empty-state" style="border:none;"><p>No excuses logged yet — keep crushing today's tasks!</p></div>`
            : logs.map((log) => `
              <div class="excuse-log-entry">
                <div style="display:flex; justify-content:space-between; gap:8px; align-items:center;">
                  <strong>${escapeHtml(log.taskName || 'General')}</strong>
                  <span class="priority-badge priority-medium">${escapeHtml(log.reason)}</span>
                </div>
                ${log.note ? `<p style="margin:6px 0 0; font-size:0.88rem;">${escapeHtml(log.note)}</p>` : ''}
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:8px;">
                  <span style="font-size:0.78rem; color:var(--text-gray);">${formatTimestamp(log.timestamp)}</span>
                  <button type="button" class="btn btn-outline-red btn-sm" data-delete-excuse="${log.id}">Delete</button>
                </div>
              </div>
            `).join('')}
        </div>
      </div>
    </div>
  `;

  container.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('more'));
  container.querySelector('#excuse-to-ai-btn').addEventListener('click', () => ctx.navigate('ai-coach'));
  container.querySelectorAll('[data-delete-excuse]').forEach((button) => {
    button.addEventListener('click', () => {
      deleteExcuseLog(Number(button.dataset.deleteExcuse));
      showToast('Excuse log deleted', 'info');
      renderExcuseLogView(container, ctx);
    });
  });

  container.querySelector('#excuse-page-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const sel = container.querySelector('#excuse-page-task');
    const taskId = Number(sel.value);
    const taskObj = incompleteTasks.find((t) => t.id === taskId);
    const reason = container.querySelector('input[name="pageExcuseReason"]:checked')?.value || 'Not specified';
    const note = container.querySelector('#excuse-page-note').value.trim();

    addExcuseLog({
      taskId,
      taskName: taskObj ? taskObj.name : 'General',
      reason,
      note
    });
    showToast('Excuse logged', 'info');
    renderExcuseLogView(container, ctx);
  });
}
