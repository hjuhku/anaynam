/**
 * Mañana Meter View (MananaMeterActivity.java conversion)
 * Displays semicircle GaugeView, Mañana Level classification,
 * 7-day history chart, and AI procrastination diagnosis.
 */

import { getMananaScore } from '../streakService.js';
import { drawHistoryLineChart, drawMananaGauge } from '../charts.js';
import { analyzeHabits } from '../aiCoach.js';
import { escapeHtml } from '../dateUtil.js';

export function renderMananaMeterView(container, ctx) {
  const { scores, score, classification } = getMananaScore();
  const ai = analyzeHabits();

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <button type="button" class="btn-back" data-back="more" aria-label="Back">&larr;</button>
        <div>
          <h1 class="page-title">Mañana Meter</h1>
          <p class="page-subtitle">Measures how strongly you beat the procrastination habit.</p>
        </div>
      </div>
    </div>

    <div class="meter-layout">
      <div class="card gauge-wrapper">
        <canvas id="manana-gauge-canvas" class="gauge-canvas ${score === null ? 'hidden' : ''}" aria-label="Mañana Meter Gauge"></canvas>
        <h2 style="margin:6px 0 4px; font-size:1.3rem; font-weight:800;">${classification.headline}</h2>
        <div style="font-size:0.9rem; color:var(--text-gray);">Mañana Level (7-day score: ${score === null ? 'No data' : `${score}%`})</div>
        <div class="meter-level-big" style="color:${classification.colorVar};">${classification.level}</div>
        <p style="margin:0 0 14px; color:var(--text-dark);">${classification.subtext}</p>
        ${score !== null && score < 66 ? `
          <button type="button" id="meter-today-only-btn" class="btn btn-primary btn-sm">
            Open Today Only Mode
          </button>
        ` : ''}
      </div>

      <div class="card">
        <h2 style="margin:0 0 6px; font-size:1.15rem; font-weight:800;">History (Last 7 days)</h2>
        <p style="margin:0 0 12px; font-size:0.85rem; color:var(--text-gray);">Completed tasks ÷ scheduled tasks for each day. Days with no tasks are marked no data.</p>
        <canvas id="manana-history-canvas" class="chart-canvas" aria-label="7-Day Mañana Meter History Chart"></canvas>
      </div>
    </div>

    <div class="card ai-banner-card" style="margin-top:18px; margin-bottom:0;">
      <div>
        <div class="ai-chip">✨ AI Behavioral Diagnosis</div>
        <h3 style="margin:0 0 4px; font-size:1rem; font-weight:800;">${escapeHtml(ai.insightTitle)}</h3>
        <p style="margin:0; font-size:0.9rem; color:var(--text-gray);">${escapeHtml(ai.diagnosis)} ${escapeHtml(ai.strategy)}</p>
      </div>
      <button type="button" id="meter-ai-btn" class="btn btn-outline-maroon btn-sm" style="white-space:nowrap;">
        Open AI Coach
      </button>
    </div>
  `;

  container.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('more'));
  container.querySelector('#meter-ai-btn').addEventListener('click', () => ctx.navigate('ai-coach'));
  const tomBtn = container.querySelector('#meter-today-only-btn');
  if (tomBtn) tomBtn.addEventListener('click', () => ctx.navigate('today-only'));

  // Draw canvases after layout settles
  requestAnimationFrame(() => {
    if (score !== null) drawMananaGauge(container.querySelector('#manana-gauge-canvas'), score);
    drawHistoryLineChart(container.querySelector('#manana-history-canvas'), scores);
  });
}
