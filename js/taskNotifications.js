import { getAllTasks, getPrefs } from './storage.js';
import { today } from './dateUtil.js';
import { showToast } from './components/toast.js';

const STORAGE_KEY = 'anaynam_v1_sent_task_reminders';
let intervalId = null;
let lastCheck = Date.now();

function readSentReminders() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return new Set(Array.isArray(stored) ? stored : []);
  } catch {
    return new Set();
  }
}

function sendReminder(task, kind, reminderKey) {
  const sent = readSentReminders();
  if (sent.has(reminderKey)) return;
  sent.add(reminderKey);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...sent].slice(-500)));

  const title = kind === 'start' ? 'Task starting now' : 'Task deadline reached';
  const body = task.name;
  try {
    new Notification(title, { body, icon: 'assets/img/logo-icon.png' });
  } catch (error) {
    showToast(`Could not show task reminder: ${error.message}`, 'error');
  }
}

function checkTaskReminders() {
  const now = Date.now();
  const prefs = getPrefs();
  if (!prefs.notifications || !('Notification' in window) || Notification.permission !== 'granted') {
    lastCheck = now;
    return;
  }

  const todayDate = today();
  getAllTasks().forEach((task) => {
    if (task.date !== todayDate || task.completed) return;
    const reminders = [
      { kind: 'start', time: task.time || '09:00' },
      { kind: 'deadline', time: task.deadline || '23:59' }
    ];
    reminders.forEach(({ kind, time }) => {
      const [hours, minutes] = time.split(':').map(Number);
      const eventTime = new Date(
        Number(task.date.slice(0, 4)),
        Number(task.date.slice(5, 7)) - 1,
        Number(task.date.slice(8, 10)),
        hours,
        minutes
      ).getTime();
      const key = `${task.id}:${task.date}:${kind}:${time}`;
      if (eventTime > lastCheck && eventTime <= now) sendReminder(task, kind, key);
    });
  });
  lastCheck = now;
}

export function startTaskNotifications() {
  if (intervalId !== null) return;
  lastCheck = Date.now() - 15000;
  intervalId = window.setInterval(checkTaskReminders, 15000);
  document.addEventListener('visibilitychange', checkTaskReminders);
}
