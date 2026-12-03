/**
 * Dynamic streak & Mañana score calculations.
 * Preserves Android MananaMeterActivity and HomeFragment logic while
 * dynamically updating the user's streak when tasks are completed or unmarked.
 */

import { getAllTasks, getPrefs } from './storage.js';
import { getLastNDays, shiftDbDate, today } from './dateUtil.js';

export function syncStreakWithToday() {
  const prefs = getPrefs();
  const allTasks = getAllTasks();
  const todayStr = today();
  let streak = 0;
  let date = todayStr;

  const meetsGoal = (dbDate) => {
    const tasks = allTasks.filter((task) => task.date === dbDate);
    if (tasks.length === 0) return false;
    const required = Math.min(Math.max(1, Number(prefs.dailyGoal) || 1), tasks.length);
    return tasks.filter((task) => task.completed).length >= required;
  };

  if (!meetsGoal(todayStr)) {
    date = shiftDbDate(todayStr, -1);
  }

  while (meetsGoal(date)) {
    streak++;
    date = shiftDbDate(date, -1);
  }
  return streak;
}

export function getMananaScore() {
  const allTasks = getAllTasks();
  const scores = getLastNDays(7).map(({ dbDate, shortDay }) => {
    const dayTasks = allTasks.filter((task) => task.date === dbDate);
    const completed = dayTasks.filter((task) => task.completed).length;
    return {
      dbDate,
      shortDay,
      score: dayTasks.length ? Math.round((completed * 100) / dayTasks.length) : null,
      completed,
      scheduled: dayTasks.length
    };
  });
  const scheduled = scores.reduce((sum, day) => sum + day.scheduled, 0);
  const completed = scores.reduce((sum, day) => sum + day.completed, 0);
  const score = scheduled ? Math.round((completed * 100) / scheduled) : null;

  let classification;
  if (score === null) {
    classification = {
      level: 'No data',
      headline: 'No tasks scheduled yet',
      subtext: 'Schedule tasks to see your Mañana Level.',
      colorVar: 'var(--text-gray)'
    };
  } else if (score >= 66) {
    classification = {
      level: 'Low',
      headline: "You're Doing Great",
      subtext: 'Keep it up!',
      colorVar: 'var(--green-dark)'
    };
  } else if (score >= 33) {
    classification = {
      level: 'Medium',
      headline: 'You Can Do Better',
      subtext: 'A few tasks slipped — try Today Only Mode.',
      colorVar: 'var(--gold-dark)'
    };
  } else {
    classification = {
      level: 'High',
      headline: 'Mañana Habit Alert',
      subtext: "Let's turn it around today.",
      colorVar: 'var(--red-dark)'
    };
  }

  return { scores, score, classification };
}

