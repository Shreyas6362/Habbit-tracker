import { useState, useEffect, useCallback, useRef } from 'react';
import type { Habit, ReminderAlert } from '../types/habit';
import { getTodayKey, isHabitCompletedOnDay } from '../utils/dateUtils';
import { createSeedHabits } from '../utils/seedData';
import { playReminderChime } from '../utils/reminderSound';

const STORAGE_PREFIX = 'cadence_habits_v1';
const SOUND_KEY = 'cadence_sound_enabled_v1';
const FIRED_KEY = 'cadence_fired_reminders_v1';

export type NotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

function getInitialNotificationStatus(): NotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission as NotificationStatus;
}

function loadUserHabits(userId: string): Habit[] {
  try {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}_${userId}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback below
  }
  return userId === 'demo-user' ? createSeedHabits() : [];
}

export function useHabitStore(userId: string) {
  const [habits, setHabits] = useState<Habit[]>(() => loadUserHabits(userId));

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [notificationStatus, setNotificationStatus] = useState<NotificationStatus>(
    getInitialNotificationStatus,
  );
  const [activeAlerts, setActiveAlerts] = useState<ReminderAlert[]>([]);
  const [recentlyRemoved, setRecentlyRemoved] = useState<Habit | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}_${userId}`, JSON.stringify(habits));
    } catch {
      // ignore storage quota errors
    }
  }, [habits, userId]);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_KEY, String(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationStatus('unsupported');
      return 'unsupported' as NotificationStatus;
    }
    const perm = (await Notification.requestPermission()) as NotificationStatus;
    setNotificationStatus(perm);
    return perm;
  }, []);

  const addHabit = useCallback((newHabit: Omit<Habit, 'id' | 'createdAt' | 'completions'>) => {
    const habit: Habit = {
      ...newHabit,
      id: `hab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: getTodayKey(),
      completions: {},
      missedReasons: {},
    };
    setHabits((prev) => [habit, ...prev]);
    return habit;
  }, []);

  const removeHabit = useCallback((habitId: string) => {
    setHabits((prev) => {
      const target = prev.find((h) => h.id === habitId) ?? null;
      if (target) {
        setRecentlyRemoved(target);
        if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
        undoTimerRef.current = setTimeout(() => {
          setRecentlyRemoved(null);
        }, 6000);
      }
      return prev.filter((h) => h.id !== habitId);
    });
  }, []);

  const undoRemoveHabit = useCallback(() => {
    if (!recentlyRemoved) return;
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    const restored = recentlyRemoved;
    setRecentlyRemoved(null);
    setHabits((prev) => [restored, ...prev]);
  }, [recentlyRemoved]);

  const toggleCheckpoint = useCallback(
    (habitId: string, dateKey: string, checkpointId: string) => {
      // Strict daily rule: only today's checkpoints can be toggled (no previous/future chance)
      if (dateKey !== getTodayKey()) return;

      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== habitId) return h;
          const existing = h.completions[dateKey] ?? [];
          const has = existing.includes(checkpointId);
          const nextIds = has
            ? existing.filter((id) => id !== checkpointId)
            : [...existing, checkpointId];
          const nextCompletions = { ...h.completions };
          if (nextIds.length === 0) {
            delete nextCompletions[dateKey];
          } else {
            nextCompletions[dateKey] = nextIds;
          }

          // If all checkpoints are now completed today, clear any "unable to complete" reason for today
          const allDone =
            h.checkpoints.length > 0 &&
            h.checkpoints.every((cp) => nextIds.includes(cp.id));
          let nextReasons = h.missedReasons;
          if (allDone && nextReasons?.[dateKey]) {
            nextReasons = { ...nextReasons };
            delete nextReasons[dateKey];
          }

          return {
            ...h,
            completions: nextCompletions,
            missedReasons: nextReasons,
          };
        }),
      );
    },
    [],
  );

  const toggleHabitDayAll = useCallback((habitId: string, dateKey: string) => {
    // Strict daily rule: only today can be marked complete (no previous/future chance)
    if (dateKey !== getTodayKey()) return;

    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const allIds = h.checkpoints.map((c) => c.id);
        const existing = h.completions[dateKey] ?? [];
        const isAllDone = allIds.every((id) => existing.includes(id));
        const nextCompletions = { ...h.completions };
        let nextReasons = h.missedReasons;

        if (isAllDone) {
          delete nextCompletions[dateKey];
        } else {
          nextCompletions[dateKey] = allIds;
          if (nextReasons?.[dateKey]) {
            nextReasons = { ...nextReasons };
            delete nextReasons[dateKey];
          }
        }
        return {
          ...h,
          completions: nextCompletions,
          missedReasons: nextReasons,
        };
      }),
    );
  }, []);

  const logMissedReason = useCallback(
    (habitId: string, dateKey: string, reason: string) => {
      const trimmed = reason.trim();
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== habitId) return h;
          const nextReasons = { ...(h.missedReasons ?? {}) };
          if (!trimmed) {
            delete nextReasons[dateKey];
          } else {
            nextReasons[dateKey] = trimmed;
          }
          return { ...h, missedReasons: nextReasons };
        }),
      );
    },
    [],
  );

  const updateHabitReminder = useCallback(
    (habitId: string, patch: Partial<Habit['reminder']>) => {
      setHabits((prev) =>
        prev.map((h) =>
          h.id === habitId
            ? { ...h, reminder: { ...h.reminder, ...patch } }
            : h,
        ),
      );
    },
    [],
  );

  const fireAlert = useCallback(
    (habit: Habit, isTest = false) => {
      const todayKey = getTodayKey();
      const completedCount = (habit.completions[todayKey] ?? []).length;
      const remaining = Math.max(0, habit.checkpoints.length - completedCount);

      const alert: ReminderAlert = {
        id: `alert-${habit.id}-${Date.now()}`,
        habitId: habit.id,
        habitName: habit.name,
        time: habit.reminder.time,
        triggeredAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        remainingCheckpoints: remaining,
      };

      setActiveAlerts((prev) => [alert, ...prev.slice(0, 4)]);

      if (soundEnabled) {
        playReminderChime();
      }

      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(
            isTest ? `Test Reminder: ${habit.name}` : `Habit Reminder: ${habit.name}`,
            {
              body:
                remaining > 0
                  ? `${remaining} daily checkpoint${remaining > 1 ? 's' : ''} remaining today.`
                  : 'Keep your weekly consistency strong!',
              tag: isTest ? undefined : `habit-${habit.id}-${todayKey}`,
            },
          );
        } catch {
          // Fallback handled by in-app alert banner
        }
      }
    },
    [soundEnabled],
  );

  const dismissAlert = useCallback((alertId: string) => {
    setActiveAlerts((prev) => prev.filter((a) => a.id !== alertId));
  }, []);

  const resetToSampleData = useCallback(() => {
    setHabits(createSeedHabits());
  }, []);

  const clearAllHabits = useCallback(() => {
    setHabits([]);
  }, []);

  // Scheduled Reminder Polling Loop (checks local HH:MM every 12 seconds)
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const dayOfWeek = now.getDay();
      const todayKey = getTodayKey();

      let firedMap: Record<string, string> = {};
      try {
        firedMap = JSON.parse(localStorage.getItem(FIRED_KEY) || '{}');
      } catch {
        firedMap = {};
      }

      let updated = false;

      for (const habit of habits) {
        if (!habit.reminder.enabled) continue;
        if (!habit.reminder.days.includes(dayOfWeek)) continue;
        if (habit.reminder.time !== currentHHMM) continue;
        if (isHabitCompletedOnDay(habit, todayKey)) continue;

        const fireToken = `${todayKey}_${currentHHMM}`;
        if (firedMap[habit.id] === fireToken) continue;

        firedMap[habit.id] = fireToken;
        updated = true;
        fireAlert(habit, false);
      }

      if (updated) {
        try {
          localStorage.setItem(FIRED_KEY, JSON.stringify(firedMap));
        } catch {
          // ignore
        }
      }
    };

    checkReminders();
    const timer = setInterval(checkReminders, 12000);
    return () => clearInterval(timer);
  }, [habits, fireAlert]);

  return {
    habits,
    soundEnabled,
    setSoundEnabled,
    notificationStatus,
    requestNotificationPermission,
    activeAlerts,
    dismissAlert,
    fireAlert,
    addHabit,
    removeHabit,
    recentlyRemoved,
    undoRemoveHabit,
    toggleCheckpoint,
    toggleHabitDayAll,
    logMissedReason,
    updateHabitReminder,
    resetToSampleData,
    clearAllHabits,
  };
}
