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
  notifications: false,
  dailyGoal: 4,
  lastBackup: 'No backup yet',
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
    writeJson(KEYS.PREFS, { ...DEFAULT_PREFS });
    localStorage.setItem(KEYS.INITIALIZED, '1');
  }
}

export function resetToDemoData() {
  writeJson(KEYS.TASKS, buildSeedTasks());
  writeJson(KEYS.EXCUSES, []);
  writeJson(KEYS.PREFS, { ...DEFAULT_PREFS });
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

export function deleteExcuseLog(logId) {
  const logs = getAllExcuses().filter((entry) => entry.id !== logId);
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
    version: 2,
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

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day;
}

function isValidTime(value, optional = false) {
  return (optional && value === '') || (
    /^\d{2}:\d{2}$/.test(value || '') &&
    Number(value.slice(0, 2)) <= 23 &&
    Number(value.slice(3, 5)) <= 59
  );
}

function taskDuplicateKey(task) {
  return [task.name.trim().toLowerCase(), task.date, task.time, task.category, task.notes || ''].join('|');
}

function excuseDuplicateKey(log) {
  return [log.taskId, log.taskName, log.reason, log.note, log.timestamp].join('|');
}

/**
 * Validates a complete versioned backup before writing any imported data.
 * The default merge mode skips tasks and excuse entries already present.
 */
export function importBackupPayload(rawText, mode = 'skip-duplicates') {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Selected file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object' || parsed.app !== 'ANAYNAM' || parsed.version !== 2 ||
    typeof parsed.exportedAt !== 'string' || !Number.isFinite(Date.parse(parsed.exportedAt)) ||
    !Array.isArray(parsed.tasks) || !Array.isArray(parsed.excuseLogs)) {
    throw new Error('Unsupported or invalid ANAYNAM backup. Choose a version 2 export.');
  }

  if (!['skip-duplicates', 'replace-all'].includes(mode)) {
    throw new Error('Choose whether to skip duplicates or replace all data.');
  }

  const taskIds = new Set();
  for (const task of parsed.tasks) {
    if (!task || typeof task !== 'object' || !Number.isInteger(Number(task.id)) || Number(task.id) < 1 ||
      taskIds.has(Number(task.id)) || typeof task.name !== 'string' || !task.name.trim() ||
      !isValidDate(task.date) || !isValidTime(task.time) ||
      !isValidTime(task.deadline, true) ||
      !['School', 'Work', 'Personal'].includes(task.category) ||
      !['High', 'Medium', 'Low'].includes(task.priority) ||
      typeof task.completed !== 'boolean' ||
      (task.completed && (!Number.isFinite(Number(task.completedAt)) || Number(task.completedAt) <= 0)) ||
      (task.notes !== undefined && typeof task.notes !== 'string')) {
      throw new Error('Backup contains an invalid task. No data was imported.');
    }
    taskIds.add(Number(task.id));
  }

  for (const log of parsed.excuseLogs) {
    if (!log || typeof log !== 'object' || !Number.isInteger(Number(log.id)) || Number(log.id) < 1 ||
      typeof log.reason !== 'string' || !log.reason.trim() ||
      typeof log.taskName !== 'string' || typeof log.note !== 'string' ||
      !Number.isFinite(Number(log.timestamp)) || Number(log.timestamp) <= 0 ||
      !Number.isInteger(Number(log.taskId))) {
      throw new Error('Backup contains an invalid excuse log. No data was imported.');
    }
  }

  if (!parsed.prefs || typeof parsed.prefs !== 'object' ||
    !Number.isInteger(parsed.prefs.dailyGoal) || parsed.prefs.dailyGoal < 1 || parsed.prefs.dailyGoal > 15 ||
    typeof parsed.prefs.focusReminders !== 'boolean' || typeof parsed.prefs.notifications !== 'boolean') {
    throw new Error('Backup contains invalid preferences. No data was imported.');
  }

  const replacing = mode === 'replace-all';
  const currentTasks = replacing ? [] : getAllTasks();
  const currentLogs = replacing ? [] : getAllExcuses();
  const nextTasks = [...currentTasks];
  const nextLogs = [...currentLogs];
  const idMap = new Map();
  let taskId = nextId(nextTasks);
  let logId = nextId(nextLogs);
  let importedCount = 0;

  parsed.tasks.forEach((source) => {
    const duplicate = nextTasks.find((task) => taskDuplicateKey(task) === taskDuplicateKey(source));
    if (duplicate) {
      idMap.set(Number(source.id), duplicate.id);
      return;
    }
    const imported = {
      ...source,
      id: replacing ? Number(source.id) : taskId++,
      completedAt: source.completed ? Number(source.completedAt) : 0
    };
    nextTasks.push(imported);
    idMap.set(Number(source.id), imported.id);
    importedCount++;
  });

  parsed.excuseLogs.forEach((source) => {
    const mappedTaskId = idMap.get(Number(source.taskId));
    const imported = {
      ...source,
      id: replacing ? Number(source.id) : logId++,
      taskId: mappedTaskId ?? -1
    };
    if (!nextLogs.some((log) => excuseDuplicateKey(log) === excuseDuplicateKey(imported))) {
      nextLogs.push(imported);
    }
  });

  const previous = {
    tasks: localStorage.getItem(KEYS.TASKS),
    excuses: localStorage.getItem(KEYS.EXCUSES),
    prefs: localStorage.getItem(KEYS.PREFS)
  };
  try {
    writeJson(KEYS.TASKS, nextTasks);
    writeJson(KEYS.EXCUSES, nextLogs);
    updatePrefs({
      dailyGoal: parsed.prefs.dailyGoal,
      focusReminders: parsed.prefs.focusReminders,
      notifications: parsed.prefs.notifications
    });
  } catch (error) {
    try {
      [
        [KEYS.TASKS, previous.tasks],
        [KEYS.EXCUSES, previous.excuses],
        [KEYS.PREFS, previous.prefs]
      ].forEach(([key, value]) => {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      });
    } catch (rollbackError) {
      throw new Error(`Import failed and previous data could not be fully restored: ${rollbackError.message}`);
    }
    throw error;
  }
  return importedCount;
}
