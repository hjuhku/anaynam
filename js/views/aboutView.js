/**
 * About ANAYNAM View (AboutActivity.java conversion)
 */

import { openInfoModal } from '../components/modals.js';

export function renderAboutView(container, ctx) {
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <button type="button" class="btn-back" data-back="more" aria-label="Back">&larr;</button>
        <div>
          <h1 class="page-title">About ANAYNAM</h1>
          <p class="page-subtitle">Application identity, mission, and course background.</p>
        </div>
      </div>
    </div>

    <div class="card" style="text-align:center; margin-bottom:18px;">
      <img src="assets/img/logo.png" alt="ANAYNAM Logo" style="width:110px; height:110px; object-fit:contain; margin:0 auto 12px;" />
      <h2 style="margin:0; font-size:1.9rem; font-weight:800; color:var(--maroon);">ANAYNAM</h2>
      <div style="font-weight:700; letter-spacing:0.06em; margin-top:2px;">TO DO BETTER</div>
      <div style="color:var(--text-gray); font-size:0.88rem; margin:8px 0 14px;">Version 1.0.0 &bull; Web Conversion</div>
      <p style="max-width:560px; margin:0 auto; color:var(--text-dark);">
        ANAYNAM is your productivity companion that helps you stop saying mañana and start doing today.
      </p>
    </div>

    <div class="more-list">
      <button id="about-mission" type="button" class="more-row">
        <img src="assets/img/dg.png" alt="" />
        <div>
          <div class="more-row-title">Our Mission</div>
          <div class="more-row-desc">Breaking the mañana habit one task at a time</div>
        </div>
      </button>

      <button id="about-how" type="button" class="more-row">
        <img src="assets/img/how.png" alt="" />
        <div>
          <div class="more-row-title">How ANAYNAM Works</div>
          <div class="more-row-desc">Tasks, Excuse Log, Mañana Meter &amp; AI Coach</div>
        </div>
      </button>

      <button id="about-credits" type="button" class="more-row">
        <img src="assets/img/credits.png" alt="" />
        <div>
          <div class="more-row-title">Credits</div>
          <div class="more-row-desc">IS107 Final Project &bull; University of Camarines Norte (BSIS 2B)</div>
        </div>
      </button>
    </div>

    <p style="text-align:center; color:var(--text-gray); font-size:0.82rem; margin-top:24px;">
      &copy; 2026 ANAYNAM. All rights reserved.
    </p>
  `;

  container.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('more'));

  container.querySelector('#about-mission').addEventListener('click', () => {
    openInfoModal(
      'Our Mission',
      'To help people break the "mañana habit" — the tendency to keep pushing tasks to tomorrow — by making it easy to plan, track, and actually finish what they start today.'
    );
  });

  container.querySelector('#about-how').addEventListener('click', () => {
    openInfoModal(
      'How ANAYNAM Works',
      'Add tasks with a category, priority, date, and deadline. ANAYNAM tracks what you complete, logs your excuses when you postpone something, calculates your Mañana Level, and uses an AI Anti-Procrastination Coach to break overwhelming tasks into 5-minute starter steps. All your data stays locally in your browser.'
    );
  });

  container.querySelector('#about-credits').addEventListener('click', () => {
    openInfoModal(
      'Credits',
      'ANAYNAM was originally built in Java/Android for IS107 Midterm and converted into a responsive web application with AI Anti-Procrastination Coaching for IS107 – Application Development and Emerging Technologies (University of Camarines Norte, BSIS 2B).'
    );
  });
}
