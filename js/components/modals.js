/**
 * Unified accessible modal system converting Android's dialog & form activities:
 * - AddTaskActivity -> openAddTaskModal()
 * - ExcuseLogActivity (triggered by swipe/button) -> openExcuseLogModal()
 * - FutureYouDialogFragment -> openFutureYouModal()
 * - AlertDialog confirmations -> openConfirmModal()
 * - AboutActivity dialogs -> openInfoModal()
 */

import { addExcuseLog, addTask, getAllTasks } from '../storage.js';
import { currentTimeHHmm, today, escapeHtml } from '../dateUtil.js';
import { generateMicroStepsWithAI } from '../aiCoach.js';
import { showToast } from './toast.js';

const EXCUSE_REASONS = [
  'Too tired',
  'Forgot',
  'Not ready yet',
  'Overwhelmed',
  'Not in the mood',
  'Other'
];

function getModalRoot() {
  return document.getElementById('modal-root');
}

export function closeModal() {
  const root = getModalRoot();
  if (root) root.innerHTML = '';
}

function mountModal(html) {
  const root = getModalRoot();
  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card">
        ${html}
      </div>
    </div>
  `;

  const backdrop = root.querySelector('.modal-backdrop');
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  const closeBtn = root.querySelector('[data-modal-close]');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  const onEsc = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', onEsc);
    }
  };
  document.addEventListener('keydown', onEsc);

  return root.querySelector('.modal-card');
}

export function openAddTaskModal(onSaved, presetDate = '') {
  const defaultDate = presetDate || today();
  const defaultTime = currentTimeHHmm();

  const modal = mountModal(`
    <div class="modal-header">
      <h2 class="modal-title">Add Task</h2>
      <button type="button" class="modal-close" data-modal-close aria-label="Close">✕</button>
    </div>
    <form id="add-task-form" novalidate>
      <div class="form-group">
        <label class="field-label" for="task-name-input">Task Name *</label>
        <input id="task-name-input" class="field-input" type="text" placeholder="e.g. Math Assignment" required maxlength="100" />
        <span id="task-name-error" class="field-error"></span>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label class="field-label" for="task-category-input">Category</label>
          <select id="task-category-input" class="field-select">
            <option value="School">School</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
          </select>
        </div>
        <div class="form-group">
          <label class="field-label" for="task-priority-input">Priority</label>
          <select id="task-priority-input" class="field-select">
            <option value="High">High</option>
            <option value="Medium" selected>Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label class="field-label" for="task-date-input">Date *</label>
        <input id="task-date-input" class="field-input" type="date" value="${defaultDate}" required />
        <span id="task-date-error" class="field-error"></span>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label class="field-label" for="task-time-input">Start Time</label>
          <input id="task-time-input" class="field-input" type="time" value="${defaultTime}" />
        </div>
        <div class="form-group">
          <label class="field-label" for="task-deadline-input">Deadline</label>
          <input id="task-deadline-input" class="field-input" type="time" value="${defaultTime}" />
          <span id="task-deadline-error" class="field-error"></span>
        </div>
      </div>

      <div class="form-group">
        <label class="field-label" for="task-notes-input">Notes (Optional)</label>
        <textarea id="task-notes-input" class="field-textarea" placeholder="Add note..." maxlength="400"></textarea>
      </div>

      <button type="submit" class="btn btn-primary btn-block">Add Task</button>
    </form>
  `);

  const form = modal.querySelector('#add-task-form');
  const nameInput = modal.querySelector('#task-name-input');
  const dateInput = modal.querySelector('#task-date-input');
  const timeInput = modal.querySelector('#task-time-input');
  const deadlineInput = modal.querySelector('#task-deadline-input');
  const nameError = modal.querySelector('#task-name-error');
  const dateError = modal.querySelector('#task-date-error');
  const deadlineError = modal.querySelector('#task-deadline-error');

  nameInput.focus();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    nameError.textContent = '';
    dateError.textContent = '';
    deadlineError.textContent = '';
    nameInput.classList.remove('is-invalid');
    dateInput.classList.remove('is-invalid');
    deadlineInput.classList.remove('is-invalid');

    const name = nameInput.value.trim();
    if (!name) {
      nameError.textContent = 'Task name is required.';
      nameInput.classList.add('is-invalid');
      valid = false;
    }

    const dateVal = dateInput.value;
    if (!dateVal) {
      dateError.textContent = 'Please select a scheduled date.';
      dateInput.classList.add('is-invalid');
      valid = false;
    }

    const timeVal = timeInput.value;
    const deadlineVal = deadlineInput.value;
    if (timeVal && deadlineVal && deadlineVal < timeVal) {
      deadlineError.textContent = 'Deadline cannot be earlier than start time.';
      deadlineInput.classList.add('is-invalid');
      valid = false;
    }

    if (!valid) return;

    addTask({
      name,
      category: modal.querySelector('#task-category-input').value,
      priority: modal.querySelector('#task-priority-input').value,
      date: dateVal,
      time: timeVal || '09:00',
      deadline: deadlineVal || '',
      notes: modal.querySelector('#task-notes-input').value.trim()
    });

    closeModal();
    showToast('Task added', 'success');
    onSaved?.();
  });
}

export function openExcuseLogModal(task, onSaved) {
  const allIncomplete = getAllTasks().filter((t) => !t.completed);
  const taskSelectHtml = task
    ? `<p style="margin:0 0 12px; font-weight:700; color:var(--maroon);">Task: ${escapeHtml(task.name)}</p>`
    : `
      <div class="form-group">
        <label class="field-label" for="excuse-task-select">Select Task</label>
        <select id="excuse-task-select" class="field-select">
          <option value="-1">General / Unlinked Excuse</option>
          ${allIncomplete.map((t) => `<option value="${t.id}">${escapeHtml(t.name)} (${escapeHtml(t.category)})</option>`).join('')}
        </select>
      </div>
    `;

  const modal = mountModal(`
    <div class="modal-header">
      <h2 class="modal-title">Excuse Log</h2>
      <button type="button" class="modal-close" data-modal-close aria-label="Close">✕</button>
    </div>
    <form id="excuse-modal-form">
      ${taskSelectHtml}
      <p class="field-label" style="margin-bottom:8px;">Why did you postpone this task?</p>
      <div class="radio-stack">
        ${EXCUSE_REASONS.map((reason, idx) => `
          <label class="radio-option">
            <input type="radio" name="excuseReason" value="${reason}" ${idx === 0 ? 'checked' : ''} />
            <span>${reason}</span>
          </label>
        `).join('')}
      </div>
      <div class="form-group">
        <label class="field-label" for="excuse-note-input">Add note (optional)</label>
        <textarea id="excuse-note-input" class="field-textarea" placeholder="What got in the way?"></textarea>
      </div>
      <button type="submit" class="btn btn-primary btn-block">Save Excuse Log</button>
    </form>
  `);

  modal.querySelector('#excuse-modal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const checked = modal.querySelector('input[name="excuseReason"]:checked');
    const reason = checked ? checked.value : 'Not specified';
    const note = modal.querySelector('#excuse-note-input').value.trim();

    let resolvedId = task?.id ?? -1;
    let resolvedName = task?.name ?? '';
    if (!task) {
      const sel = modal.querySelector('#excuse-task-select');
      resolvedId = Number(sel.value);
      const found = allIncomplete.find((t) => t.id === resolvedId);
      resolvedName = found ? found.name : 'General';
    }

    addExcuseLog({ taskId: resolvedId, taskName: resolvedName, reason, note });
    closeModal();
    showToast('Excuse logged', 'info');
    onSaved?.();
  });
}

export function openFutureYouModal(overdueTask, { onDoItNow, onOpenAI }) {
  const modal = mountModal(`
    <div class="modal-header">
      <h2 class="modal-title">From Future You</h2>
      <button type="button" class="modal-close" data-modal-close aria-label="Close">✕</button>
    </div>
    <div class="future-you-emoji" aria-hidden="true">😟</div>
    <p style="text-align:center; font-weight:700; font-size:1.05rem; margin:8px 0 8px;">
      You said you'll do <em>"${escapeHtml(overdueTask.name)}"</em> later...<br />
      Now I'm the one stressing about the deadline.
    </p>
    <p style="text-align:center; color:var(--text-gray); margin:0 0 20px;">
      Please, do it now for me.
    </p>
    <div style="display:flex; flex-direction:column; gap:10px;">
      <button type="button" id="btn-future-do-now" class="btn btn-primary btn-block">
        Got it, I'll do it now
      </button>
      <button type="button" id="btn-future-ai-steps" class="btn btn-outline-maroon btn-block">
        ✨ Break it into 5-min AI steps
      </button>
    </div>
  `);

  modal.querySelector('#btn-future-do-now').addEventListener('click', () => {
    closeModal();
    onDoItNow?.(overdueTask);
  });

  modal.querySelector('#btn-future-ai-steps').addEventListener('click', () => {
    closeModal();
    onOpenAI?.(overdueTask);
  });
}

export function openMicroStepsModal(task, onStartTimer) {
  const modal = mountModal(`
    <div class="modal-header">
      <h2 class="modal-title">✨ AI 5-Minute Starter Steps</h2>
      <button type="button" class="modal-close" data-modal-close aria-label="Close">✕</button>
    </div>
    <p style="margin:0 0 12px; font-weight:700; color:var(--maroon);">Task: ${escapeHtml(task.name)}</p>
    <div id="ai-steps-body">
      <p style="color:var(--text-gray);">Generating personalized starter steps...</p>
    </div>
  `);

  generateMicroStepsWithAI(task).then((res) => {
    const body = modal.querySelector('#ai-steps-body');
    if (!body) return;
    body.innerHTML = `
      <div class="ai-chip">${escapeHtml(res.source)}</div>
      <p style="margin:6px 0 12px; font-weight:600;">${escapeHtml(res.pepTalk)}</p>
      <ul class="microstep-list">
        ${res.steps.map((s, idx) => `
          <li class="microstep-item">
            <span class="microstep-num">${idx + 1}</span>
            <span>${escapeHtml(s)}</span>
          </li>
        `).join('')}
      </ul>
      <div style="margin-top:18px; display:flex; gap:10px;">
        <button type="button" id="btn-steps-timer" class="btn btn-primary btn-block">
          Start Focus Timer on This Task
        </button>
      </div>
    `;
    body.querySelector('#btn-steps-timer').addEventListener('click', () => {
      closeModal();
      onStartTimer?.(task);
    });
  });
}

export function openConfirmModal({ title, message, confirmLabel = 'Continue', danger = false, onConfirm }) {
  const modal = mountModal(`
    <div class="modal-header">
      <h2 class="modal-title">${escapeHtml(title)}</h2>
      <button type="button" class="modal-close" data-modal-close aria-label="Close">✕</button>
    </div>
    <p style="margin:0 0 22px; color:var(--text-dark);">${escapeHtml(message)}</p>
    <div style="display:flex; gap:10px; justify-content:flex-end;">
      <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
      <button type="button" id="btn-confirm-ok" class="btn ${danger ? 'btn-outline-red' : 'btn-primary'}">${escapeHtml(confirmLabel)}</button>
    </div>
  `);

  modal.querySelector('#btn-confirm-ok').addEventListener('click', () => {
    closeModal();
    onConfirm?.();
  });
}

export function openInfoModal(title, message) {
  mountModal(`
    <div class="modal-header">
      <h2 class="modal-title">${escapeHtml(title)}</h2>
      <button type="button" class="modal-close" data-modal-close aria-label="Close">✕</button>
    </div>
    <p style="margin:0 0 20px; color:var(--text-dark); line-height:1.6;">${escapeHtml(message)}</p>
    <button type="button" class="btn btn-primary btn-block" data-modal-close>Close</button>
  `);
}
