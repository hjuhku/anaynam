/**
 * Client-side persistence layer (localStorage) preserving ANAYNAM's
 * offline/no-login architecture and Room/SharedPreferences schemas.
 */

import { today, shiftDbDate } from './dateUtil.js';

const KEYS = {
  TASKS: 'anaynam_v1_tasks',
  EXCUSES: 'anaynam_v1_excuse_logs',
  PREFS: 'anaynam_v1_prefs',
  INITIALIZED: 'anaynam_v1_initialized'
};

const DEFAULT_PREFS = {
  focusReminders: true,
  notifications: true,
  dailyGoal: 4,
  lastBackup: 'No backup yet',
  streak: 7,
  baseStreak: 6,
  lastCompletionDate: '',
  geminiApiKey: ''
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function nextId(items) {
  if (!items.length) return 1;
  return Math.max(...items.map((item) => Number(item.id) || 0)) + 1;
}

/**
 * Seeds starter tasks matching AppDatabase.java so first-time users and
 * evaluators immediately experience a populated dashboard.
 */
function buildSeedTasks() {
  const todayStr = today();
  const yesterdayStr = shiftDbDate(todayStr, -1);
  const now = Date.now();

  return [
    {
      id: 1,
      name: 'Morning Routine',
      category: 'Personal',
      priority: 'Low',
      date: todayStr,
      time: '07:00',
      deadline: '08:00',
      notes: 'Hydrate, stretch, and review daily goals.',
      completed: true,
      completedAt: now - 3600 * 1000
    },
    {
      id: 2,
      name: 'Math Assignment',
      category: 'School',
      priority: 'High',
      date: todayStr,
      time: '08:00',
      deadline: '11:30',
      notes: 'Finish problem set #4 before lunch.',
      completed: true,
      completedAt: now - 1800 * 1000
    },
    {
      id: 3,
      name: 'Review for Exam',
      category: 'School',
      priority: 'High',
      date: todayStr,
      time: '09:00',
      deadline: '12:00',
      notes: 'Summarize IS107 chapters and review rubric.',
      completed: false,
      completedAt: 0
    },
    {
      id: 4,
      name: 'Lunch Break',
      category: 'Personal',
      priority: 'Low',
      date: todayStr,
      time: '12:00',
      deadline: '13:00',
      notes: 'Step away from screens for 30 minutes.',
      completed: false,
      completedAt: 0
    },
    {
      id: 5,
      name: 'Group Project',
      category: 'School',
      priority: 'Medium',
      date: todayStr,
      time: '13:30',
      deadline: '17:00',
      notes: 'Coordinate website conversion milestones with BSIS 2B team.',
      completed: false,
      completedAt: 0
    },
    {
      id: 6,
      name: 'Exercise',
      category: 'Personal',
      priority: 'Medium',
      date: todayStr,
      time: '19:00',
      deadline: '20:00',
      notes: '30-minute walk or home workout.',
      completed: false,
      completedAt: 0
    },
    {
      id: 7,
      name: 'Prepare Presentation Slides',
      category: 'Work',
      priority: 'High',
      date: yesterdayStr,
      time: '16:00',
      deadline: '18:00',
      notes: 'Draft outline for project showcase.',
      completed: true,
      completedAt: now - 24 * 3600 * 1000
    }
  ];
}

export function initStorageIfNeeded() {
  if (!localStorage.getItem(KEYS.INITIALIZED)) {
    writeJson(KEYS.TASKS, buildSeedTasks());
    writeJson(KEYS.EXCUSES, []);
    writeJson(KEYS.PREFS, { ...DEFAULT_PREFS, lastCompletionDate: today() });
    localStorage.setItem(KEYS.INITIALIZED, '1');
  }
}

export function resetToDemoData() {
  writeJson(KEYS.TASKS, buildSeedTasks());
  writeJson(KEYS.EXCUSES, []);
  writeJson(KEYS.PREFS, { ...DEFAULT_PREFS, lastCompletionDate: today() });
  localStorage.setItem(KEYS.INITIALIZED, '1');
}

/* ---------------- Tasks CRUD ---------------- */

export function getAllTasks() {
  initStorageIfNeeded();
  const tasks = readJson(KEYS.TASKS, []);
  return Array.isArray(tasks) ? tasks : [];
}

export function getTasksByDate(dbDate) {
  return getAllTasks()
    .filter((t) => t.date === dbDate)
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
}

export function addTask(taskInput) {
  const tasks = getAllTasks();
  const newTask = {
    id: nextId(tasks),
    name: String(taskInput.name || '').trim(),
    category: ['School', 'Work', 'Personal'].includes(taskInput.category) ? taskInput.category : 'School',
    priority: ['High', 'Medium', 'Low'].includes(taskInput.priority) ? taskInput.priority : 'Medium',
    date: taskInput.date || today(),
    time: taskInput.time || '09:00',
    deadline: taskInput.deadline || '',
    notes: String(taskInput.notes || '').trim(),
    completed: Boolean(taskInput.completed),
    completedAt: taskInput.completed ? (taskInput.completedAt || Date.now()) : 0
  };
  tasks.push(newTask);
  writeJson(KEYS.TASKS, tasks);
  return newTask;
}

export function updateTask(updatedTask) {
  const tasks = getAllTasks();
  const idx = tasks.findIndex((t) => t.id === updatedTask.id);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...updatedTask };
  writeJson(KEYS.TASKS, tasks);
  return tasks[idx];
}

export function deleteTask(taskId) {
  const tasks = getAllTasks().filter((t) => t.id !== taskId);
  writeJson(KEYS.TASKS, tasks);
  deleteExcusesByTaskId(taskId);
}

/* ---------------- Excuse Logs CRUD ---------------- */

export function getAllExcuses() {
  initStorageIfNeeded();
  const logs = readJson(KEYS.EXCUSES, []);
  return Array.isArray(logs)
    ? [...logs].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
    : [];
}

export function getExcusedTaskIdSet() {
  return new Set(getAllExcuses().map((e) => e.taskId).filter((id) => id > 0));
}

export function addExcuseLog({ taskId = -1, taskName = '', reason = 'Not specified', note = '' }) {
  const logs = getAllExcuses();
  const entry = {
    id: nextId(logs),
    taskId: Number(taskId) || -1,
    taskName: String(taskName || '').trim(),
    reason: String(reason || 'Not specified').trim(),
    note: String(note || '').trim(),
    timestamp: Date.now()
  };
  logs.unshift(entry);
  writeJson(KEYS.EXCUSES, logs);
  return entry;
}

export function deleteExcusesByTaskId(taskId) {
  const logs = getAllExcuses().filter((e) => e.taskId !== taskId);
  writeJson(KEYS.EXCUSES, logs);
}

/* ---------------- Preferences ---------------- */

export function getPrefs() {
  initStorageIfNeeded();
  return { ...DEFAULT_PREFS, ...readJson(KEYS.PREFS, {}) };
}

export function updatePrefs(partial) {
  const next = { ...getPrefs(), ...partial };
  writeJson(KEYS.PREFS, next);
  return next;
}

/* ---------------- Backup Export & Import ---------------- */

export function buildBackupPayload() {
  const tasks = getAllTasks();
  const excuseLogs = getAllExcuses();
  const prefs = getPrefs();
  return {
    app: 'ANAYNAM',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    tasks,
    excuseLogs,
    prefs: {
      dailyGoal: prefs.dailyGoal,
      focusReminders: prefs.focusReminders,
      notifications: prefs.notifications
    }
  };
}

/**
 * Validates and imports tasks (and optional excuse logs) from a parsed JSON backup.
 * Supports both Android BackupExportActivity format ({ tasks: [...] }) and full web backups.
 */
export function importBackupPayload(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Selected file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks)) {
    throw new Error('Backup file must contain a "tasks" array.');
  }

  let importedCount = 0;
  for (const item of parsed.tasks) {
    if (!item || typeof item !== 'object' || !String(item.name || '').trim()) {
      continue;
    }
    addTask({
      name: item.name,
      category: item.category,
      priority: item.priority,
      date: /^\d{4}-\d{2}-\d{2}$/.test(item.date || '') ? item.date : today(),
      time: /^\d{2}:\d{2}$/.test(item.time || '') ? item.time : '09:00',
      deadline: /^\d{2}:\d{2}$/.test(item.deadline || '') ? item.deadline : '',
      notes: item.notes || '',
      completed: Boolean(item.completed),
      completedAt: item.completed ? (Number(item.completedAt) || Date.now()) : 0
    });
    importedCount++;
  }

  if (Array.isArray(parsed.excuseLogs)) {
    for (const log of parsed.excuseLogs) {
      if (log && typeof log === 'object' && log.reason) {
        addExcuseLog({
          taskId: -1,
          taskName: log.taskName || '',
          reason: log.reason,
          note: log.note || ''
        });
      }
    }
  }

  if (importedCount === 0) {
    throw new Error('No valid tasks were found in the selected backup file.');
  }

  return importedCount;
}
