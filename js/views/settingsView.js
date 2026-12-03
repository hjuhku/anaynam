/**
 * Settings View (SettingsActivity.java conversion)
 */

import { clearAllTasks, getPrefs, updatePrefs } from '../storage.js';
import { escapeHtml } from '../dateUtil.js';
import { openConfirmModal, openInfoModal } from '../components/modals.js';
import { showToast } from '../components/toast.js';

export function renderSettingsView(container, ctx) {
  const prefs = getPrefs();
  const notificationsEnabled = prefs.notifications &&
    'Notification' in window && Notification.permission === 'granted';

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <button type="button" class="btn-back" data-back="more" aria-label="Back">&larr;</button>
        <div>
          <h1 class="page-title">Settings</h1>
          <p class="page-subtitle">Manage preferences, daily goals, backups, and AI integration.</p>
        </div>
      </div>
    </div>

    <h2 style="font-size:0.95rem; font-weight:800; margin:0 0 10px;">Preferences</h2>

    <div class="card card-sm settings-row">
      <div class="settings-row-left">
        <img src="assets/img/fr.png" alt="" />
        <div>
          <strong>Focus Reminders</strong>
          <div style="font-size:0.82rem; color:var(--text-gray);">Play a sound and notify when a focus timer ends</div>
        </div>
      </div>
      <label class="switch" aria-label="Focus Reminders">
        <input id="toggle-focus-reminders" type="checkbox" ${prefs.focusReminders ? 'checked' : ''} />
        <span class="switch-slider"></span>
      </label>
    </div>

    <div class="card card-sm settings-row">
      <div class="settings-row-left">
        <img src="assets/img/dg.png" alt="" />
        <div>
          <strong>Daily Goal</strong>
          <div style="font-size:0.82rem; color:var(--text-gray);">Target tasks to finish per day (1–15)</div>
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <button id="goal-dec" class="btn btn-secondary btn-sm" type="button" aria-label="Decrease Daily Goal">-</button>
        <strong id="goal-value-text" style="min-width:68px; text-align:center;">${prefs.dailyGoal} Tasks</strong>
        <button id="goal-inc" class="btn btn-secondary btn-sm" type="button" aria-label="Increase Daily Goal">+</button>
      </div>
    </div>

    <div class="card card-sm settings-row">
      <div class="settings-row-left">
        <img src="assets/img/notifications.png" alt="" />
        <div>
          <strong>Notifications</strong>
          <div style="font-size:0.82rem; color:var(--text-gray);">Browser alerts at task start times and deadlines</div>
        </div>
      </div>
      <label class="switch" aria-label="Notifications">
        <input id="toggle-notifications" type="checkbox" ${notificationsEnabled ? 'checked' : ''} />
        <span class="switch-slider"></span>
      </label>
    </div>

    <h2 style="font-size:0.95rem; font-weight:800; margin:22px 0 10px;">Emerging Tech: Live Gemini AI (Optional)</h2>
    <div class="card card-sm" style="margin-bottom:14px;">
      <p style="margin:0 0 10px; font-size:0.86rem; color:var(--text-gray);">
        ANAYNAM includes an offline Smart Behavioral Engine by default. Optionally paste a personal Google Gemini API key below (saved only in your browser's localStorage) to enable live generative coaching.
      </p>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <input
          id="gemini-key-input"
          class="field-input"
          type="password"
          placeholder="Optional Gemini API Key (AIza...)"
          value="${escapeHtml(prefs.geminiApiKey || '')}"
          style="flex:1; min-width:210px;" />
        <button id="btn-save-gemini-key" type="button" class="btn btn-primary btn-sm">Save Key</button>
        <button id="btn-clear-gemini-key" type="button" class="btn btn-secondary btn-sm">Clear</button>
      </div>
    </div>

    <h2 style="font-size:0.95rem; font-weight:800; margin:22px 0 10px;">Data &amp; Backup</h2>
    <button id="settings-backup-btn" type="button" class="more-row" style="margin-bottom:12px;">
      <img src="assets/img/lb.png" alt="" />
      <div>
        <div class="more-row-title">Backup &amp; Export</div>
        <div class="more-row-desc">Last Backup: ${escapeHtml(prefs.lastBackup)}</div>
      </div>
    </button>

    <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:20px;">
      <button id="btn-clear-tasks" type="button" class="btn btn-outline-red" style="flex:1;">
        Clear All Tasks
      </button>
      <button id="btn-log-out" type="button" class="btn btn-outline-red" style="flex:1;">
        Log Out
      </button>
    </div>
  `;

  container.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('more'));
  container.querySelector('#settings-backup-btn').addEventListener('click', () => ctx.navigate('backup'));

  container.querySelector('#toggle-focus-reminders').addEventListener('change', (e) => {
    updatePrefs({ focusReminders: e.target.checked });
    showToast(`Focus reminders ${e.target.checked ? 'enabled' : 'disabled'}`, 'info');
  });

  container.querySelector('#toggle-notifications').addEventListener('change', async (e) => {
    let enabled = e.target.checked;
    if (enabled && !('Notification' in window)) {
      enabled = false;
      e.target.checked = false;
      showToast('This browser does not support notifications', 'error');
      return;
    }
    if (enabled && Notification.permission !== 'granted') {
      let permission = Notification.permission;
      if (permission === 'default') {
        try {
          permission = await Notification.requestPermission();
        } catch (error) {
          e.target.checked = false;
          showToast(`Could not request notification permission: ${error.message}`, 'error');
          return;
        }
      }
      if (permission !== 'granted') {
        enabled = false;
        e.target.checked = false;
        showToast('Notification permission was not granted', 'error');
        return;
      }
    }
    updatePrefs({ notifications: enabled });
    showToast(`Notifications ${enabled ? 'enabled' : 'disabled'}`, 'info');
  });

  const updateGoal = (delta) => {
    const current = getPrefs().dailyGoal;
    const next = Math.max(1, Math.min(15, current + delta));
    updatePrefs({ dailyGoal: next });
    container.querySelector('#goal-value-text').textContent = `${next} Tasks`;
  };
  container.querySelector('#goal-dec').addEventListener('click', () => updateGoal(-1));
  container.querySelector('#goal-inc').addEventListener('click', () => updateGoal(1));

  container.querySelector('#btn-save-gemini-key').addEventListener('click', () => {
    const key = container.querySelector('#gemini-key-input').value.trim();
    updatePrefs({ geminiApiKey: key });
    showToast(key ? 'Live Gemini AI key saved locally' : 'Gemini key cleared (Offline AI active)', 'success');
  });

  container.querySelector('#btn-clear-gemini-key').addEventListener('click', () => {
    container.querySelector('#gemini-key-input').value = '';
    updatePrefs({ geminiApiKey: '' });
    showToast('Switched to Offline Smart Behavioral Engine', 'info');
  });

  container.querySelector('#btn-clear-tasks').addEventListener('click', () => {
    openConfirmModal({
      title: 'Clear All Tasks',
      message: 'Delete all saved tasks? Your excuse history and preferences will be kept.',
      confirmLabel: 'Clear Tasks',
      danger: true,
      onConfirm: () => {
        clearAllTasks();
        showToast('All tasks cleared', 'success');
        ctx.refreshCurrent();
      }
    });
  });

  container.querySelector('#btn-log-out').addEventListener('click', () => {
    openInfoModal(
      'Log Out',
      "This is a local-only offline app, so there's no account to log out of — preserving the original ANAYNAM no-login design."
    );
  });
}
