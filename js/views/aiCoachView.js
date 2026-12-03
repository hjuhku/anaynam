/**
 * AI Anti-Procrastination Coach View (Emerging Technology Integration)
 * Combines:
 * 1. Behavioral Habit & Excuse Pattern Analyzer
 * 2. 5-Minute Micro-Step Task Breaker (with 1-click Focus Timer launch)
 * 3. Interactive Ask-the-Coach Q&A (Local Engine + Optional Live Gemini API)
 */

import { getAllTasks } from '../storage.js';
import { escapeHtml } from '../dateUtil.js';
import { analyzeHabits, askAiCoach, generateMicroStepsWithAI } from '../aiCoach.js';
import { setFocusTimerDurationMinutes, setFocusTimerTask } from './focusTimerView.js';
import { showToast } from '../components/toast.js';

export function renderAiCoachView(container, ctx) {
  const analysis = analyzeHabits();
  const pendingTasks = getAllTasks().filter((t) => !t.completed);
  const selectedTask = analysis.recommendedTask || pendingTasks[0] || null;

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <button type="button" class="btn-back" data-back="more" aria-label="Back">&larr;</button>
        <div>
          <h1 class="page-title">✨ AI Anti-Procrastination Coach</h1>
          <p class="page-subtitle">
            Engine: ${analysis.hasLiveGeminiKey ? 'Google Gemini AI (Live + Offline Fallback)' : 'Smart Behavioral Engine (Offline Mode)'}
          </p>
        </div>
      </div>
      <button type="button" id="ai-settings-link" class="btn btn-secondary btn-sm">Configure AI Key</button>
    </div>

    <div class="ai-grid">
      <!-- Card 1: Behavioral Diagnosis -->
      <div class="card">
        <div class="ai-chip">Behavioral Pattern Diagnosis</div>
        <h2 style="margin:6px 0 8px; font-size:1.15rem; font-weight:800;">${escapeHtml(analysis.insightTitle)}</h2>
        <p style="margin:0 0 12px; color:var(--text-dark);">${escapeHtml(analysis.diagnosis)}</p>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:14px;">
          <div style="background:var(--input-bg); padding:12px; border-radius:14px;">
            <div style="font-size:0.78rem; color:var(--text-gray); font-weight:700;">Procrastination Risk</div>
            <div style="font-size:1.15rem; font-weight:800; color:${analysis.riskLevel === 'High' ? 'var(--red-dark)' : analysis.riskLevel === 'Moderate' ? 'var(--gold-dark)' : 'var(--green-dark)'};">
              ${analysis.riskLevel}
            </div>
          </div>
          <div style="background:var(--input-bg); padding:12px; border-radius:14px;">
            <div style="font-size:0.78rem; color:var(--text-gray); font-weight:700;">Category Needing Focus</div>
            <div style="font-size:1.15rem; font-weight:800;">${escapeHtml(analysis.topCategoryAtRisk)}</div>
          </div>
        </div>

        <p style="margin:0 0 14px; font-size:0.92rem; color:var(--text-gray);">
          <strong>Recommended Strategy:</strong> ${escapeHtml(analysis.strategy)}
        </p>

        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button type="button" id="ai-launch-timer" class="btn btn-primary btn-sm">
            ⏱ Start ${analysis.suggestedTimerMinutes}-Min Sprint
          </button>
          <button type="button" id="ai-launch-today-only" class="btn btn-outline-maroon btn-sm">
            Open Today Only Mode
          </button>
        </div>
      </div>

      <!-- Card 2: 5-Minute Micro-Step Breaker -->
      <div class="card">
        <div class="ai-chip">5-Minute Micro-Step Breaker</div>
        <h2 style="margin:6px 0 10px; font-size:1.15rem; font-weight:800;">Overcome Task Paralysis</h2>

        ${pendingTasks.length === 0 ? `
          <div class="empty-state" style="border:none;">
            <p>All tasks are completed! Add a new task to generate starter steps.</p>
            <button type="button" id="ai-add-task-btn" class="btn btn-primary btn-sm">+ Add Task</button>
          </div>
        ` : `
          <div class="form-group">
            <label class="field-label" for="ai-task-select">Pick a pending task to break down</label>
            <select id="ai-task-select" class="field-select">
              ${pendingTasks.map((t) => `
                <option value="${t.id}" ${selectedTask && t.id === selectedTask.id ? 'selected' : ''}>
                  ${escapeHtml(t.name)} (${escapeHtml(t.priority)} &bull; ${escapeHtml(t.category)})
                </option>
              `).join('')}
            </select>
          </div>
          <button type="button" id="btn-generate-steps" class="btn btn-primary btn-block">
            ✨ Generate 5-Minute Starter Steps
          </button>
          <div id="ai-microsteps-output" style="margin-top:14px;"></div>
        `}
      </div>
    </div>

    <!-- Card 3: Interactive Coach Chat -->
    <div class="card" style="margin-top:18px;">
      <div class="ai-chip">Interactive Anti-Procrastination Assistant</div>
      <h2 style="margin:6px 0 8px; font-size:1.15rem; font-weight:800;">Ask ANAYNAM AI Coach</h2>
      <div class="filter-pills" style="margin-bottom:12px;">
        <button type="button" class="pill" data-ai-prompt="Why do I keep postponing tasks?">Why do I keep postponing?</button>
        <button type="button" class="pill" data-ai-prompt="Plan my next 30 minutes">Plan my next 30 minutes</button>
        <button type="button" class="pill" data-ai-prompt="Give me a quick anti-mañana pep talk">Quick anti-mañana pep talk</button>
      </div>

      <form id="ai-ask-form" style="display:flex; gap:10px; flex-wrap:wrap;">
        <input
          id="ai-question-input"
          class="field-input"
          type="text"
          placeholder="Ask e.g. How should I start my overdue school work?"
          style="flex:1; min-width:220px;"
          required />
        <button type="submit" class="btn btn-primary">Ask Coach</button>
      </form>

      <div id="ai-coach-answer" style="margin-top:14px;"></div>
    </div>
  `;

  container.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('more'));
  container.querySelector('#ai-settings-link').addEventListener('click', () => ctx.navigate('settings'));
  container.querySelector('#ai-launch-today-only').addEventListener('click', () => ctx.navigate('today-only'));

  container.querySelector('#ai-launch-timer').addEventListener('click', () => {
    if (selectedTask) setFocusTimerTask(selectedTask.name);
    setFocusTimerDurationMinutes(analysis.suggestedTimerMinutes, 'AI Focus Sprint');
    ctx.navigate('focus-timer');
  });

  const emptyAddBtn = container.querySelector('#ai-add-task-btn');
  if (emptyAddBtn) emptyAddBtn.addEventListener('click', () => ctx.openAddTask());

  const stepsOutput = container.querySelector('#ai-microsteps-output');
  const genBtn = container.querySelector('#btn-generate-steps');
  const taskSelect = container.querySelector('#ai-task-select');

  const runSteps = async () => {
    if (!taskSelect || !stepsOutput) return;
    const taskId = Number(taskSelect.value);
    const task = pendingTasks.find((t) => t.id === taskId);
    if (!task) return;

    genBtn.disabled = true;
    stepsOutput.innerHTML = `<p style="color:var(--text-gray);">Analyzing "${escapeHtml(task.name)}"...</p>`;
    const res = await generateMicroStepsWithAI(task);
    genBtn.disabled = false;

    stepsOutput.innerHTML = `
      <div style="font-size:0.78rem; font-weight:700; color:var(--maroon); margin-bottom:4px;">${escapeHtml(res.source)}</div>
      <p style="margin:0 0 8px; font-weight:600;">${escapeHtml(res.pepTalk)}</p>
      ${res.warning ? `<p role="alert" style="margin:0 0 8px; color:var(--red-dark); font-size:0.86rem;">Gemini request failed: ${escapeHtml(res.warning)}</p>` : ''}
      <ul class="microstep-list">
        ${res.steps.map((s, i) => `
          <li class="microstep-item">
            <span class="microstep-num">${i + 1}</span>
            <span>${escapeHtml(s)}</span>
          </li>
        `).join('')}
      </ul>
      <button type="button" id="ai-start-selected-task-timer" class="btn btn-outline-maroon btn-sm" style="margin-top:12px;">
        ⏱ Focus on "${escapeHtml(task.name)}" Now
      </button>
    `;
    stepsOutput.querySelector('#ai-start-selected-task-timer').addEventListener('click', () => {
      setFocusTimerTask(task.name);
      setFocusTimerDurationMinutes(analysis.suggestedTimerMinutes, 'AI Focus Sprint');
      ctx.navigate('focus-timer');
    });
  };

  if (genBtn) {
    genBtn.addEventListener('click', runSteps);
    runSteps();
  }

  const answerBox = container.querySelector('#ai-coach-answer');
  const qInput = container.querySelector('#ai-question-input');

  const submitPrompt = async (q) => {
    if (!q.trim()) {
      showToast('Please enter a question for the AI Coach.', 'error');
      return;
    }
    answerBox.innerHTML = `<div class="card card-sm" style="background:var(--input-bg);">Thinking...</div>`;
    const res = await askAiCoach(q);
    answerBox.innerHTML = `
      <div class="card card-sm" style="background:var(--input-bg);">
        <div style="font-size:0.76rem; font-weight:700; color:var(--maroon); margin-bottom:4px;">${escapeHtml(res.source)}</div>
        <p style="margin:0; line-height:1.55;">${escapeHtml(res.reply)}</p>
        ${res.warning ? `<p role="alert" style="margin:8px 0 0; color:var(--red-dark); font-size:0.86rem;">Gemini request failed: ${escapeHtml(res.warning)}</p>` : ''}
      </div>
    `;
  };

  container.querySelectorAll('[data-ai-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      qInput.value = btn.dataset.aiPrompt;
      submitPrompt(btn.dataset.aiPrompt);
    });
  });

  container.querySelector('#ai-ask-form').addEventListener('submit', (e) => {
    e.preventDefault();
    submitPrompt(qInput.value);
  });
}
