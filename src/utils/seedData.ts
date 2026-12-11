import type { Habit } from '../types/habit';
import { addDays, getTodayKey } from './dateUtils';

function deterministicCheck(seed: number, rate: number): boolean {
  const val = Math.abs(Math.sin(seed * 9301 + 49297)) % 1;
  return val < rate;
}

/**
 * Generates realistic initial habits with multi-week history spanning
 * last month and the current week so weekly consistency graphs & complete-week
 * monthly PDF reports are rich and testable right away.
 */
export function createSeedHabits(): Habit[] {
  const today = getTodayKey();
  const createdAt = addDays(today, -45);

  const rawHabits: Omit<Habit, 'completions'>[] = [
    {
      id: 'hab-deep-work',
      name: 'Deep Focus Block',
      description: '90 minutes of distraction-free deep work',
      category: 'Focus',
      color: '#4F46E5',
      checkpoints: [
        { id: 'cp-dw-1', label: 'Morning 45m sprint' },
        { id: 'cp-dw-2', label: 'Afternoon 45m sprint' },
      ],
      reminder: {
        enabled: true,
        time: '09:00',
        days: [1, 2, 3, 4, 5],
      },
      createdAt,
    },
    {
      id: 'hab-hydrate',
      name: 'Daily Hydration (3L)',
      description: 'Consistent water checkpoints morning through evening',
      category: 'Health',
      color: '#0EA5E9',
      checkpoints: [
        { id: 'cp-hy-1', label: 'Morning 1L' },
        { id: 'cp-hy-2', label: 'Afternoon 1L' },
        { id: 'cp-hy-3', label: 'Evening 1L' },
      ],
      reminder: {
        enabled: true,
        time: '14:00',
        days: [0, 1, 2, 3, 4, 5, 6],
      },
      createdAt,
    },
    {
      id: 'hab-workout',
      name: 'Strength & Mobility',
      description: '35-minute training or stretching session',
      category: 'Fitness',
      color: '#10B981',
      checkpoints: [{ id: 'cp-wo-1', label: 'Complete 35m session' }],
      reminder: {
        enabled: true,
        time: '18:00',
        days: [1, 2, 3, 4, 5, 6],
      },
      createdAt,
    },
    {
      id: 'hab-reading',
      name: 'Read 20 Pages',
      description: 'Non-fiction or technical reading before sleep',
      category: 'Learning',
      color: '#F59E0B',
      checkpoints: [{ id: 'cp-rd-1', label: '20 pages read' }],
      reminder: {
        enabled: true,
        time: '21:30',
        days: [0, 1, 2, 3, 4, 5, 6],
      },
      createdAt,
    },
  ];

  const rates = [0.86, 0.9, 0.76, 0.82];

  const yesterday = addDays(today, -1);

  return rawHabits.map((h, hIdx) => {
    const completions: Record<string, string[]> = {};
    const missedReasons: Record<string, string> = {};
    // Populate past 42 days (excluding today so user can interactively check off today's checkpoints,
    // except pre-check 1 checkpoint on Hydration to show partial daily checkpoint progress!)
    for (let offset = -42; offset <= -1; offset++) {
      const dateKey = addDays(today, offset);
      // Keep yesterday's Read 20 Pages incomplete so the post-day missed-reason prompt reflects after the day
      if (h.id === 'hab-reading' && dateKey === yesterday) {
        continue;
      }
      const doneIds: string[] = [];
      h.checkpoints.forEach((cp, cpIdx) => {
        if (deterministicCheck((offset + 50) * 13 + hIdx * 31 + cpIdx * 7, rates[hIdx])) {
          doneIds.push(cp.id);
        }
      });
      if (doneIds.length > 0) {
        completions[dateKey] = doneIds;
      } else if (offset <= -2 && offset >= -4 && hIdx === 2) {
        missedReasons[dateKey] = 'Rest & muscle recovery day';
      }
    }

    // Give today partial progress on first two habits so today feels alive
    if (hIdx === 1) {
      completions[today] = ['cp-hy-1'];
    } else if (hIdx === 0) {
      completions[today] = ['cp-dw-1'];
    }

    return {
      ...h,
      completions,
      missedReasons,
    };
  });
}
