/**
 * Focus Timer View (FocusTimerActivity.java conversion)
 * Supports Pomodoro (25:00), Short Break (05:00), Long Break (15:00),
 * Custom duration, linked Task dropdown, Start/Pause/Reset, audio chime,
 * and optional browser notification when Settings -> Notification is enabled.
 */

import { getAllTasks, getPrefs } from '../storage.js';
import { escapeHtml } from '../dateUtil.js';
import { showToast } from '../components/toast.js';

const PRESETS = {
  pomodoro: { seconds: 25 * 60, label: 'Work Time' },
  short: { seconds: 5 * 60, label: 'Short Break' },
  long: { seconds: 15 * 60, label: 'Long Break' }
};

const timerState = {
  mode: 'pomodoro', // 'pomodoro' | 'short' | 'long' | 'custom'
  totalSeconds: PRESETS.pomodoro.seconds,
  remainingSeconds: PRESETS.pomodoro.seconds,
  label: PRESETS.pomodoro.label,
  isRunning: false,
  selectedTaskName: '',
  intervalId: null
};

export function setFocusTimerTask(taskName) {
  if (taskName) timerState.selectedTaskName = taskName;
}

export function setFocusTimerDurationMinutes(minutes, label = 'AI Focus Sprint') {
  if (timerState.isRunning) {
    clearInterval(timerState.intervalId);
    timerState.isRunning = false;
  }
  const mins = Math.max(1, Math.min(180, Number(minutes) || 25));
  timerState.mode = 'custom';
  timerState.totalSeconds = mins * 60;
  timerState.remainingSeconds = mins * 60;
  timerState.label = label;
}

function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.46);
    });
  } catch {
    // Audio playback optional if blocked by browser autoplay policy
  }
}

function notifyFinish() {
  const prefs = getPrefs();
  if (prefs.focusReminders) playCompletionChime();
  const msg = timerState.selectedTaskName
    ? `Focus session complete for "${timerState.selectedTaskName}"!`
    : "Time's up! Focus session complete.";
  if (prefs.focusReminders) showToast(msg, 'success', 4500);

  if (prefs.focusReminders && prefs.notifications && 'Notification' in window && Notification.permission === 'granted') {
    new Notification('ANAYNAM Focus Timer', { body: msg, icon: 'assets/img/logo-icon.png' });
  }
}

function formatMMSS(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function renderFocusTimerView(container, ctx) {
  const tasks = getAllTasks().filter((t) => !t.completed);
  const taskNames = tasks.length ? tasks.map((t) => t.name) : ['Math Assignment'];
  if (!timerState.selectedTaskName || !taskNames.includes(timerState.selectedTaskName)) {
    timerState.selectedTaskName = taskNames[0];
  }

  const pct = timerState.totalSeconds > 0
    ? ((timerState.totalSeconds - timerState.remainingSeconds) / timerState.totalSeconds) * 100
    : 0;
  const r = 108;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (pct / 100) * circ;

  const isPomodoroTab = timerState.mode !== 'custom';

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <button type="button" class="btn-back" data-back="more" aria-label="Back">&larr;</button>
        <div>
          <h1 class="page-title">Focus Timer</h1>
          <p class="page-subtitle">Stay locked in on one task without distractions.</p>
        </div>
      </div>
    </div>

    <div class="card timer-shell">
      <div class="timer-mode-tabs">
        <button type="button" id="tab-pomodoro" class="pill ${isPomodoroTab ? 'active' : ''}">Pomodoro</button>
        <button type="button" id="tab-custom" class="pill ${!isPomodoroTab ? 'active' : ''}">Custom</button>
      </div>

      <div id="custom-duration-bar" class="form-group ${timerState.mode === 'custom' ? '' : 'hidden'}" style="margin-bottom:18px;">
        <label class="field-label" for="custom-minutes-input">Custom Duration (1–180 minutes)</label>
        <div style="display:flex; gap:8px;">
          <input id="custom-minutes-input" class="field-input" type="number" min="1" max="180" value="${Math.max(1, Math.round(timerState.totalSeconds / 60))}" />
          <button id="btn-apply-custom" class="btn btn-primary btn-sm" type="button">Set</button>
        </div>
        <span id="custom-minutes-error" class="field-error"></span>
      </div>

      <div class="timer-circle-wrap">
        <svg width="240" height="240" viewBox="0 0 240 240" aria-hidden="true">
          <circle cx="120" cy="120" r="${r}" fill="var(--bg-cream)" stroke="var(--border-warm)" stroke-width="10" />
          <circle
            id="timer-progress-arc"
            cx="120" cy="120" r="${r}"
            fill="none" stroke="var(--maroon)" stroke-width="10"
            stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(2)}"
            stroke-dashoffset="${dashOffset.toFixed(2)}"
            transform="rotate(-90 120 120)" />
        </svg>
        <div class="timer-circle-inner">
          <div id="timer-digits" class="timer-digits">${formatMMSS(timerState.remainingSeconds)}</div>
          <div id="timer-label" class="timer-label">${escapeHtml(timerState.label)}</div>
        </div>
      </div>

      <div class="form-group">
        <label class="field-label" for="timer-task-select">Task</label>
        <select id="timer-task-select" class="field-select">
          ${taskNames.map((name) => `
            <option value="${escapeHtml(name)}" ${name === timerState.selectedTaskName ? 'selected' : ''}>
              ${escapeHtml(name)}
            </option>
          `).join('')}
        </select>
      </div>

      <div class="timer-controls-row">
        <button id="btn-timer-start" type="button" class="btn btn-primary" style="flex:1;">
          ${timerState.isRunning ? 'Pause' : 'Start'}
        </button>
        <button id="btn-timer-reset" type="button" class="btn btn-secondary">
          Reset
        </button>
      </div>

      <div class="timer-presets">
        <button type="button" class="timer-preset-card ${timerState.mode === 'pomodoro' ? 'active' : ''}" data-preset="pomodoro">
          <span>⏱</span>
          <span>Pomodoro</span>
          <small>25 min</small>
        </button>
        <button type="button" class="timer-preset-card ${timerState.mode === 'short' ? 'active' : ''}" data-preset="short">
          <span>☕</span>
          <span>Short Break</span>
          <small>5 min</small>
        </button>
        <button type="button" class="timer-preset-card ${timerState.mode === 'long' ? 'active' : ''}" data-preset="long">
          <span>🌿</span>
          <span>Long Break</span>
          <small>15 min</small>
        </button>
      </div>
    </div>
  `;

  container.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('more'));

  const digitsEl = container.querySelector('#timer-digits');
  const labelEl = container.querySelector('#timer-label');
  const arcEl = container.querySelector('#timer-progress-arc');
  const startBtn = container.querySelector('#btn-timer-start');

  const syncVisualTick = () => {
    if (!document.body.contains(digitsEl)) return;
    digitsEl.textContent = formatMMSS(timerState.remainingSeconds);
    labelEl.textContent = timerState.label;
    startBtn.textContent = timerState.isRunning ? 'Pause' : 'Start';
    const progress = timerState.totalSeconds > 0
      ? ((timerState.totalSeconds - timerState.remainingSeconds) / timerState.totalSeconds) * 100
      : 0;
    arcEl.setAttribute('stroke-dashoffset', (circ - (progress / 100) * circ).toFixed(2));
  };

  const selectPreset = (presetKey) => {
    if (timerState.isRunning) {
      showToast('Pause the timer before switching modes.', 'info');
      return;
    }
    const p = PRESETS[presetKey];
    timerState.mode = presetKey;
    timerState.totalSeconds = p.seconds;
    timerState.remainingSeconds = p.seconds;
    timerState.label = p.label;
    renderFocusTimerView(container, ctx);
  };

  container.querySelector('#tab-pomodoro').addEventListener('click', () => selectPreset('pomodoro'));

  container.querySelector('#tab-custom').addEventListener('click', () => {
    if (timerState.isRunning) {
      showToast('Pause the timer before switching modes.', 'info');
      return;
    }
    timerState.mode = 'custom';
    timerState.label = 'Custom';
    renderFocusTimerView(container, ctx);
  });

  container.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => selectPreset(btn.dataset.preset));
  });

  const applyCustomBtn = container.querySelector('#btn-apply-custom');
  if (applyCustomBtn) {
    applyCustomBtn.addEventListener('click', () => {
      if (timerState.isRunning) return;
      const input = container.querySelector('#custom-minutes-input');
      const err = container.querySelector('#custom-minutes-error');
      const mins = Number(input.value);
      if (!Number.isInteger(mins) || mins < 1 || mins > 180) {
        err.textContent = 'Enter a whole number between 1 and 180 minutes.';
        input.classList.add('is-invalid');
        return;
      }
      err.textContent = '';
      input.classList.remove('is-invalid');
      timerState.totalSeconds = mins * 60;
      timerState.remainingSeconds = mins * 60;
      timerState.label = 'Custom';
      syncVisualTick();
      showToast(`Custom timer set to ${mins} minutes`, 'success');
    });
  }

  container.querySelector('#timer-task-select').addEventListener('change', (e) => {
    timerState.selectedTaskName = e.target.value;
  });

  startBtn.addEventListener('click', () => {
    if (timerState.isRunning) {
      clearInterval(timerState.intervalId);
      timerState.isRunning = false;
      syncVisualTick();
    } else {
      if (timerState.remainingSeconds <= 0) {
        timerState.remainingSeconds = timerState.totalSeconds;
      }
      timerState.isRunning = true;
      if (timerState.label === "Time's up!") {
        timerState.label = timerState.mode === 'custom' ? 'Custom' : PRESETS[timerState.mode].label;
      }
      syncVisualTick();
      timerState.intervalId = setInterval(() => {
        if (timerState.remainingSeconds > 0) {
          timerState.remainingSeconds -= 1;
          syncVisualTick();
        }
        if (timerState.remainingSeconds <= 0) {
          clearInterval(timerState.intervalId);
          timerState.isRunning = false;
          timerState.label = "Time's up!";
          syncVisualTick();
          notifyFinish();
        }
      }, 1000);
    }
  });

  container.querySelector('#btn-timer-reset').addEventListener('click', () => {
    clearInterval(timerState.intervalId);
    timerState.isRunning = false;
    timerState.remainingSeconds = timerState.totalSeconds;
    timerState.label = timerState.mode === 'custom' ? 'Custom' : PRESETS[timerState.mode].label;
    syncVisualTick();
  });
}
