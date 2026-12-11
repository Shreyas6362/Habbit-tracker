export type HabitCategory =
  | 'Health'
  | 'Focus'
  | 'Learning'
  | 'Mindfulness'
  | 'Fitness'
  | 'Custom';

export interface CheckpointDef {
  id: string;
  label: string;
}

export interface HabitReminder {
  enabled: boolean;
  time: string; // "HH:MM" 24h format
  days: number[]; // 0 (Sun) to 6 (Sat)
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  category: HabitCategory;
  color: string; // Hex color
  checkpoints: CheckpointDef[];
  reminder: HabitReminder;
  createdAt: string; // YYYY-MM-DD
  /** Maps YYYY-MM-DD -> array of completed CheckpointDef ids */
  completions: Record<string, string[]>;
  /** Maps YYYY-MM-DD -> reason logged when unable to complete by end of day */
  missedReasons?: Record<string, string>;
}

export interface DayConsistencyPoint {
  dateKey: string;
  dayShort: string; // Mon, Tue, ...
  dayLabel: string; // Dec 7
  completedCheckpoints: number;
  totalCheckpoints: number;
  consistencyPct: number; // 0..100
  isToday: boolean;
  isFuture: boolean;
}

export interface HabitWeekBreakdown {
  habitId: string;
  habitName: string;
  category: HabitCategory;
  color: string;
  completedCheckpoints: number;
  totalCheckpoints: number;
  consistencyPct: number;
  daysCompletedFully: number;
}

export interface WeekAnalysis {
  weekNumber: number;
  startDateKey: string; // Monday YYYY-MM-DD
  endDateKey: string; // Sunday YYYY-MM-DD
  label: string; // e.g. "Nov 30 – Dec 6"
  isCompleteWeek: boolean; // All 7 days have elapsed (endDateKey <= today)
  days: DayConsistencyPoint[];
  overallConsistencyPct: number; // Based on all 7 days (or elapsed days if current week)
  fullWeekConsistencyPct: number; // Based on 7 days total
  completedCheckpoints: number;
  totalCheckpoints: number;
  elapsedTotalCheckpoints: number;
  habitBreakdowns: HabitWeekBreakdown[];
}

export interface ReminderAlert {
  id: string;
  habitId: string;
  habitName: string;
  time: string;
  triggeredAt: string;
  remainingCheckpoints: number;
}
