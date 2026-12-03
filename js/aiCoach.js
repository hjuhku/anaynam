/**
 * Emerging Technology Module:
 * AI Anti-Procrastination Coach & Behavioral Pattern Analyzer.
 *
 * Dual-Engine Design:
 * 1. Built-in Smart Behavioral Engine (Offline): Analyzes Task deadlines,
 *    priorities, completion rates, and ExcuseLog frequencies to diagnose
 *    procrastination triggers and generate 5-minute starter micro-steps.
 * 2. Optional Live Google Gemini API Mode: Uses a user-provided Gemini API key
 *    (stored locally in browser preferences) for live generative AI coaching,
 *    with automatic fallback to the Smart Behavioral Engine.
 */

import { getAllTasks, getAllExcuses, getPrefs } from './storage.js';
import { currentTimeHHmm, today } from './dateUtil.js';

const REASON_STRATEGIES = {
  'Overwhelmed': {
    diagnosis: 'Tasks feel too big to start all at once.',
    strategy: 'Break the task into a tiny 5-minute starter step and use Today Only Mode to hide future clutter.',
    timerMinutes: 15
  },
  'Too tired': {
    diagnosis: 'Low energy is triggering avoidance.',
    strategy: 'Try a short 10-minute low-friction sprint, then take a 5-minute restorative break.',
    timerMinutes: 10
  },
  'Forgot': {
    diagnosis: 'Tasks are slipping out of sight during busy hours.',
    strategy: 'Keep Focus Reminders enabled and pin your next task in Today Only Mode.',
    timerMinutes: 25
  },
  'Not ready yet': {
    diagnosis: 'Perfectionism or missing prep is delaying your start.',
    strategy: 'Spend 5 minutes just gathering materials and writing a rough outline—don’t aim for perfect yet.',
    timerMinutes: 15
  },
  'Not in the mood': {
    diagnosis: 'Emotional resistance before starting is high.',
    strategy: 'Use the 5-minute rule: commit to just 5 minutes on the Focus Timer—momentum follows action.',
    timerMinutes: 15
  },
  'Other': {
    diagnosis: 'External interruptions or shifting priorities are getting in the way.',
    strategy: 'Protect one distraction-free Focus Timer block for your top-priority task.',
    timerMinutes: 25
  }
};

function priorityWeight(priority) {
  if (priority === 'High') return 3;
  if (priority === 'Medium') return 2;
  return 1;
}

export function analyzeHabits() {
  const tasks = getAllTasks();
  const excuses = getAllExcuses();
  const prefs = getPrefs();
  const todayStr = today();
  const nowHHmm = currentTimeHHmm();

  const todayTasks = tasks.filter((t) => t.date === todayStr);
  const pendingToday = todayTasks.filter((t) => !t.completed);
  const overdueToday = pendingToday.filter((t) => t.deadline && t.deadline < nowHHmm);

  // Excuse frequency analysis
  const reasonCounts = {};
  excuses.forEach((e) => {
    const r = e.reason || 'Other';
    reasonCounts[r] = (reasonCounts[r] || 0) + 1;
  });

  let topExcuse = null;
  let topExcuseCount = 0;
  Object.entries(reasonCounts).forEach(([reason, count]) => {
    if (count > topExcuseCount) {
      topExcuse = reason;
      topExcuseCount = count;
    }
  });

  // Category risk analysis (incomplete + excused weight)
  const categoryScores = { School: 0, Work: 0, Personal: 0 };
  tasks.filter((t) => !t.completed).forEach((t) => {
    categoryScores[t.category] = (categoryScores[t.category] || 0) + priorityWeight(t.priority);
  });
  const topCategoryAtRisk = Object.entries(categoryScores)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'School';

  // Pick next best task to tackle
  const sortedPending = [...pendingToday].sort((a, b) => {
    const aOverdue = a.deadline && a.deadline < nowHHmm ? 1 : 0;
    const bOverdue = b.deadline && b.deadline < nowHHmm ? 1 : 0;
    if (aOverdue !== bOverdue) return bOverdue - aOverdue;
    const pw = priorityWeight(b.priority) - priorityWeight(a.priority);
    if (pw !== 0) return pw;
    return (a.time || '').localeCompare(b.time || '');
  });
  const recommendedTask = sortedPending[0] || tasks.find((t) => !t.completed) || null;

  // Risk calculation
  let riskLevel = 'Low';
  if (overdueToday.length >= 2 || excuses.length >= 3 || prefs.streak < 2) {
    riskLevel = 'High';
  } else if (overdueToday.length === 1 || pendingToday.length >= 3 || excuses.length >= 1) {
    riskLevel = 'Moderate';
  }

  const strategyInfo = REASON_STRATEGIES[topExcuse] || {
    diagnosis: overdueToday.length
      ? `You have ${overdueToday.length} overdue task${overdueToday.length > 1 ? 's' : ''} waiting today.`
      : 'Your schedule looks steady—keep protecting your daily focus blocks.',
    strategy: recommendedTask
      ? `Start with "${recommendedTask.name}" (${recommendedTask.priority} priority) using a 25-minute Focus Timer.`
      : 'All of today’s tasks are cleared! Great job beating the mañana habit.',
    timerMinutes: 25
  };

  let insightTitle = 'Ready to Beat Mañana Today';
  if (topExcuse) {
    insightTitle = `Top Trigger Detected: "${topExcuse}" (${topExcuseCount}x)`;
  } else if (overdueToday.length > 0) {
    insightTitle = `${overdueToday.length} Overdue Task${overdueToday.length > 1 ? 's' : ''} Need Action`;
  } else if (pendingToday.length === 0 && todayTasks.length > 0) {
    insightTitle = 'Today’s Checklist Complete!';
  }

  return {
    riskLevel,
    topExcuse,
    topExcuseCount,
    topCategoryAtRisk,
    pendingTodayCount: pendingToday.length,
    overdueTodayCount: overdueToday.length,
    recommendedTask,
    insightTitle,
    diagnosis: strategyInfo.diagnosis,
    strategy: strategyInfo.strategy,
    suggestedTimerMinutes: strategyInfo.timerMinutes,
    hasLiveGeminiKey: Boolean((prefs.geminiApiKey || '').trim())
  };
}

export function generateMicroStepsLocal(task) {
  if (!task) {
    return {
      source: 'Smart Behavioral Engine (Offline)',
      pepTalk: 'Pick one small task and give it just 5 focused minutes.',
      steps: [
        'Choose your highest-priority task for today.',
        'Clear distractions and open only what you need.',
        'Start a 15-minute Focus Timer to build momentum.'
      ]
    };
  }

  const lower = `${task.name} ${task.notes || ''}`.toLowerCase();
  let steps;

  if (/exam|review|study|quiz|read/.test(lower)) {
    steps = [
      `Open your notes or textbook for "${task.name}" and list the 3 key topics.`,
      'Read and summarize just the first topic for 5 minutes.',
      'Write 3 quick self-test questions from memory.'
    ];
  } else if (/assign|math|homework|problem|code|lab/.test(lower)) {
    steps = [
      `Read the prompt/instructions for "${task.name}" and mark what is required.`,
      'Complete only the easiest question or setup step first (5 mins).',
      'Run a 20-minute Focus Timer to finish the main section.'
    ];
  } else if (/project|slides|present|group|report/.test(lower)) {
    steps = [
      `Create a quick 3-bullet outline for "${task.name}".`,
      'Draft the opening section or first slide without over-editing.',
      'Message teammates or save your milestone progress.'
    ];
  } else if (/exercise|workout|walk|run|routine/.test(lower)) {
    steps = [
      'Put on comfortable clothes or shoes right now.',
      'Commit to just a 3-minute warm-up or short walk.',
      'Continue at your own pace once you have started.'
    ];
  } else {
    steps = [
      `Gather everything you need to begin "${task.name}" (2 mins).`,
      'Finish the very first small action step without aiming for perfection.',
      `Stay in Focus Timer mode for 15 minutes to lock in progress.`
    ];
  }

  const pepTalk = task.priority === 'High'
    ? `High-priority win: finishing even Step 1 of "${task.name}" cuts tomorrow's stress in half.`
    : `Small wins beat mañana: just 5 minutes on "${task.name}" breaks inertia.`;

  return {
    source: 'Smart Behavioral Engine (Offline)',
    pepTalk,
    steps
  };
}

async function callGemini(promptText) {
  const apiKey = (getPrefs().geminiApiKey || '').trim();
  if (!apiKey) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/interactions';
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
        'Api-Revision': '2026-05-20'
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'gemini-3.5-flash-lite',
        input: promptText,
        store: false,
        generation_config: { temperature: 0.6, max_output_tokens: 350 }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.message || `Gemini HTTP ${response.status}`);
    }

    const outputSteps = Array.isArray(data?.steps)
      ? data.steps.filter((step) => step.type === 'model_output')
      : [];
    const text = outputSteps
      .flatMap((step) => Array.isArray(step.content) ? step.content : [])
      .filter((content) => content.type === 'text')
      .map((content) => content.text || '')
      .join('')
      .trim();
    if (!text) {
      const reason = data?.status;
      throw new Error(reason
        ? `Gemini returned no answer (interaction status: ${reason}).`
        : 'Gemini returned no answer. Check the key, API access, and quota.');
    }
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateMicroStepsWithAI(task) {
  const localFallback = generateMicroStepsLocal(task);
  if (!task) return localFallback;

  const apiKey = (getPrefs().geminiApiKey || '').trim();
  if (!apiKey) return localFallback;

  const prompt = [
    'You are ANAYNAM AI Coach, an anti-procrastination assistant helping a student/user beat the "mañana habit".',
    `Task: "${task.name}" (Category: ${task.category}, Priority: ${task.priority}, Notes: "${task.notes || 'none'}").`,
    'Reply ONLY with valid JSON (no markdown fences) using keys:',
    '{"pepTalk": "1 short encouraging sentence", "steps": ["step 1 (<=15 words)", "step 2 (<=15 words)", "step 3 (<=15 words)"]}'
  ].join('\n');

  try {
    const raw = await callGemini(prompt);
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed.steps) && parsed.steps.length >= 2) {
      return {
        source: 'Google Gemini AI (Live)',
        pepTalk: String(parsed.pepTalk || localFallback.pepTalk),
        steps: parsed.steps.slice(0, 3).map(String)
      };
    }
    throw new Error('Gemini response did not include at least two starter steps.');
  } catch (error) {
    return {
      ...localFallback,
      source: 'Smart Behavioral Engine (Fallback)',
      warning: error instanceof Error ? error.message : String(error)
    };
  }
}

export async function askAiCoach(userQuestion) {
  const analysis = analyzeHabits();
  const tasks = getAllTasks();
  const excuses = getAllExcuses();
  const question = String(userQuestion || '').trim();

  const buildLocalReply = () => {
    const lower = question.toLowerCase();
    const rec = analysis.recommendedTask;

    if (lower.includes('excuse') || lower.includes('postpon')) {
      if (!excuses.length) {
        return {
          source: 'Smart Behavioral Engine (Offline)',
          reply: `You have no postponed excuses logged yet. ${rec ? `Start "${rec.name}" with a five-minute first step, then log what gets in the way if you postpone it.` : 'Log a reason if you postpone a task so I can help identify patterns.'}`
        };
      }
      return {
        source: 'Smart Behavioral Engine (Offline)',
        reply: `Your most frequent excuse is "${analysis.topExcuse}" (${analysis.topExcuseCount}x). ${analysis.diagnosis} Strategy: ${analysis.strategy}`
      };
    }

    if (/consisten|motivat|routine|habit|discipline/.test(lower)) {
      const taskContext = analysis.pendingTodayCount
        ? `Your task list shows ${analysis.pendingTodayCount} unfinished task${analysis.pendingTodayCount === 1 ? '' : 's'} today${analysis.overdueTodayCount ? `, including ${analysis.overdueTodayCount} overdue` : ''}.`
        : 'Your task list alone can’t show what is making consistency difficult.';
      return {
        source: 'Smart Behavioral Engine (Offline)',
        reply: `${taskContext} Consistency often improves when you rely on a small repeatable cue instead of waiting for motivation. ${rec ? `Choose "${rec.name}" and do one five-minute first step at the same time each day.` : 'Choose one small task and set a regular time to begin it.'} Track showing up, not finishing everything.`
      };
    }

    if (lower.includes('30') || lower.includes('plan') || lower.includes('next') || lower.includes('focus')) {
      if (!rec) {
        return {
          source: 'Smart Behavioral Engine (Offline)',
          reply: 'All of today’s scheduled tasks are complete! Review tomorrow in the Daily Planner or add a stretch goal.'
        };
      }
      return {
        source: 'Smart Behavioral Engine (Offline)',
        reply: `Next 30-Minute Action Plan: Start "${rec.name}" (${rec.priority} priority) with a ${analysis.suggestedTimerMinutes}-minute Focus Timer, followed by a 5-minute break.`
      };
    }

    return {
      source: 'Smart Behavioral Engine (Offline)',
      reply: `${analysis.insightTitle}. ${analysis.strategy}${rec ? ` Recommended next task: "${rec.name}".` : ''}`
    };
  };

  const apiKey = (getPrefs().geminiApiKey || '').trim();
  if (!apiKey) return buildLocalReply();

  const contextSummary = [
    `Pending tasks today: ${analysis.pendingTodayCount}, Overdue today: ${analysis.overdueTodayCount}.`,
    `Top task to do next: ${analysis.recommendedTask ? `${analysis.recommendedTask.name} (${analysis.recommendedTask.priority})` : 'None'}.`,
    `Top excuse: ${analysis.topExcuse || 'None'} (${analysis.topExcuseCount} times). Total tasks: ${tasks.length}.`,
    `User question: "${question}"`,
    'Answer the user question directly before offering advice. Use only the context provided; do not claim to know causes that the data cannot establish. If context is insufficient, say so and ask one useful follow-up question. Respond in 2-4 concise, practical sentences as ANAYNAM AI Coach helping stop procrastination today.'
  ].join('\n');

  try {
    const reply = await callGemini(contextSummary);
    if (reply) {
      return { source: 'Google Gemini AI (Live)', reply };
    }
    return buildLocalReply();
  } catch (error) {
    return {
      ...buildLocalReply(),
      source: 'Smart Behavioral Engine (Fallback)',
      warning: error instanceof Error ? error.message : String(error)
    };
  }
}
