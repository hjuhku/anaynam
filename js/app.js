/**
 * ANAYNAM Main Application Controller & Hash Router
 */

import { initStorageIfNeeded, updateTask, deleteTask, deleteExcusesByTaskId, updatePrefs } from './storage.js';
import { today } from './dateUtil.js';
import { syncStreakWithToday } from './streakService.js';
import { showToast } from './components/toast.js';
import {
  openAddTaskModal,
  openConfirmModal,
  openExcuseLogModal,
  openMicroStepsModal
} from './components/modals.js';

import { renderHomeView } from './views/homeView.js';
import { renderTasksView } from './views/tasksView.js';
import { renderPlannerView } from './views/plannerView.js';
import { renderStatsView } from './views/statsView.js';
import { renderMoreView } from './views/moreView.js';
import { renderMananaMeterView } from './views/mananaMeterView.js';
import { renderTodayOnlyView } from './views/todayOnlyView.js';
import {
  renderFocusTimerView,
  setFocusTimerDurationMinutes,
  setFocusTimerTask
} from './views/focusTimerView.js';
import { renderExcuseLogView } from './views/excuseLogView.js';
import { renderAiCoachView } from './views/aiCoachView.js';
import { renderBackupView } from './views/backupView.js';
import { renderSettingsView } from './views/settingsView.js';
import { renderAboutView } from './views/aboutView.js';

const ROUTES = {
  home: renderHomeView,
  tasks: renderTasksView,
  planner: renderPlannerView,
  stats: renderStatsView,
  more: renderMoreView,
  'manana-meter': renderMananaMeterView,
  'today-only': renderTodayOnlyView,
  'focus-timer': renderFocusTimerView,
  'excuse-log': renderExcuseLogView,
  'ai-coach': renderAiCoachView,
  backup: renderBackupView,
  settings: renderSettingsView,
  about: renderAboutView
};

const MORE_SUBROUTES = new Set([
  'manana-meter', 'today-only', 'focus-timer', 'excuse-log', 'ai-coach', 'backup', 'settings', 'about'
]);

let currentRoute = 'home';
let futureYouShownThisSession = false;

function getRouteFromHash() {
  const hash = window.location.hash.replace(/^#/, '').trim();
  return ROUTES[hash] ? hash : 'home';
}

function updateActiveNav(route) {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.route === route);
  });

  const bottomRoute = MORE_SUBROUTES.has(route) ? 'more' : route;
  document.querySelectorAll('.bottom-nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.route === bottomRoute);
  });
}

function renderRoute(route) {
  const resolved = ROUTES[route] ? route : 'home';
  currentRoute = resolved;
  updateActiveNav(resolved);

  const container = document.getElementById('view-container');
  container.innerHTML = '';
  ROUTES[resolved](container, appContext);
}

const appContext = {
  navigate(route) {
    const target = ROUTES[route] ? route : 'home';
    if (window.location.hash !== `#${target}`) {
      window.location.hash = `#${target}`;
    } else {
      renderRoute(target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  refreshCurrent() {
    renderRoute(currentRoute);
  },

  hasShownFutureYou() {
    return futureYouShownThisSession;
  },

  markFutureYouShown() {
    futureYouShownThisSession = true;
  },

  openAddTask(presetDate = '') {
    openAddTaskModal(() => renderRoute(currentRoute), presetDate);
  },

  completeTask(task) {
    updateTask({
      ...task,
      completed: true,
      completedAt: Date.now()
    });
    updatePrefs({ lastCompletionDate: today() });
    syncStreakWithToday();
    showToast(`Task completed: ${task.name}`, 'success');
    renderRoute(currentRoute);
  },

  excuseTask(task) {
    openExcuseLogModal(task, () => renderRoute(currentRoute));
  },

  unmarkTask(task) {
    openConfirmModal({
      title: 'Unmark Task',
      message: `Are you sure you want to unmark "${task.name}"?`,
      confirmLabel: 'Continue',
      onConfirm: () => {
        if (task.completed) {
          updateTask({ ...task, completed: false, completedAt: 0 });
        }
        deleteExcusesByTaskId(task.id);
        syncStreakWithToday();
        showToast(`Task unmarked: ${task.name}`, 'info');
        renderRoute(currentRoute);
      }
    });
  },

  removeTask(task) {
    openConfirmModal({
      title: 'Remove Task',
      message: `Are you sure you want to remove "${task.name}"?`,
      confirmLabel: 'Remove',
      danger: true,
      onConfirm: () => {
        deleteTask(task.id);
        syncStreakWithToday();
        showToast(`Task removed: ${task.name}`, 'info');
        renderRoute(currentRoute);
      }
    });
  },

  openAISteps(task) {
    openMicroStepsModal(task, (targetTask) => {
      setFocusTimerTask(targetTask.name);
      setFocusTimerDurationMinutes(15, 'AI Starter Sprint');
      appContext.navigate('focus-timer');
    });
  }
};

function enterWorkspace() {
  document.getElementById('splash-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
  sessionStorage.setItem('anaynam_entered', '1');
  renderRoute(getRouteFromHash());
}

function boot() {
  initStorageIfNeeded();

  const splashBtn = document.getElementById('btn-get-started');
  splashBtn.addEventListener('click', enterWorkspace);

  // If user already entered or deep-linked to a hash route, jump right in
  if (sessionStorage.getItem('anaynam_entered') === '1' || window.location.hash.length > 1) {
    enterWorkspace();
  }

  document.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => appContext.navigate(btn.dataset.route));
  });

  document.getElementById('btn-sidebar-add').addEventListener('click', () => appContext.openAddTask());
  document.getElementById('fab-add-task').addEventListener('click', () => appContext.openAddTask());
  document.getElementById('btn-mobile-ai').addEventListener('click', () => appContext.navigate('ai-coach'));

  window.addEventListener('hashchange', () => {
    if (!document.getElementById('app-shell').classList.contains('hidden')) {
      renderRoute(getRouteFromHash());
    }
  });
}

document.addEventListener('DOMContentLoaded', boot);
