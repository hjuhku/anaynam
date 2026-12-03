/**
 * Dynamic streak & Mañana score calculations.
 * Preserves Android MananaMeterActivity and HomeFragment logic while
 * dynamically updating the user's streak when tasks are completed or unmarked.
 */

import { getAllTasks, getPrefs, updatePrefs } from './storage.js';
import { getLastNDays, today } from './dateUtil.js';

export function syncStreakWithToday() {
  const prefs = getPrefs();
  const todayStr = today();
  const todayTasks = getAllTasks().filter((t) => t.date === todayStr);
  const completedToday = todayTasks.filter((t) => t.completed).length;

  const baseStreak = typeof prefs.baseStreak === 'number' ? prefs.baseStreak : 6;
  const updatedStreak = completedToday > 0 ? Math.max(1, baseStreak + 1) : baseStreak;

  if (updatedStreak !== prefs.streak || (completedToday > 0 && prefs.lastCompletionDate !== todayStr)) {
    updatePrefs({
      streak: updatedStreak,
      lastCompletionDate: completedToday > 0 ? todayStr : prefs.lastCompletionDate
    });
  }
  return updatedStreak;
}

export function getMananaHomeLabel(streak) {
  return streak >= 3 ? 'LOW' : 'HIGH';
}

export function getLast7DayScores() {
  const allTasks = getAllTasks();
  const days = getLastNDays(7);

  const scores = days.map(({ dbDate, shortDay }) => {
    const dayTasks = allTasks.filter((t) => t.date === dbDate);
    let score = 50; // neutral when no tasks exist, matching MananaMeterActivity
    if (dayTasks.length > 0) {
      const done = dayTasks.filter((t) => t.completed).length;
      score = (done * 100) / dayTasks.length;
    }
    return { dbDate, shortDay, score: Math.round(score) };
  });

  const todayScore = scores[scores.length - 1]?.score ?? 50;

  let classification;
  if (todayScore >= 66) {
    classification = {
      level: 'Low',
      headline: "You're Doing Great",
      subtext: 'Keep it up!',
      colorVar: 'var(--green-dark)'
    };
  } else if (todayScore >= 33) {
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

  return { scores, todayScore, classification };
}
