import type {
  DayConsistencyPoint,
  Habit,
  HabitWeekBreakdown,
  WeekAnalysis,
} from '../types/habit';

export const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MON_FIRST_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

/** Returns the Monday (YYYY-MM-DD) of the week containing `dateKey`. */
export function getWeekStartMonday(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const day = d.getDay(); // 0=Sun, 1=Mon...6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return toDateKey(d);
}

export function formatShortDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return `${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
}

export function formatWeekRange(startKey: string, endKey: string): string {
  const s = parseDateKey(startKey);
  const e = parseDateKey(endKey);
  const sMonth = MONTH_NAMES[s.getMonth()].slice(0, 3);
  const eMonth = MONTH_NAMES[e.getMonth()].slice(0, 3);
  if (sMonth === eMonth) {
    return `${sMonth} ${s.getDate()} – ${e.getDate()}`;
  }
  return `${sMonth} ${s.getDate()} – ${eMonth} ${e.getDate()}`;
}

export function getHabitDayCompletionCount(habit: Habit, dateKey: string): number {
  const completed = habit.completions[dateKey] ?? [];
  const validIds = new Set(habit.checkpoints.map((c) => c.id));
  return completed.filter((id) => validIds.has(id)).length;
}

export function isHabitCompletedOnDay(habit: Habit, dateKey: string): boolean {
  if (habit.checkpoints.length === 0) return false;
  return getHabitDayCompletionCount(habit, dateKey) >= habit.checkpoints.length;
}

export function getHabitStreak(habit: Habit, todayKey: string): number {
  let streak = 0;
  let cursor = todayKey;

  // If today isn't completed yet, start counting consecutive completed days from yesterday
  if (!isHabitCompletedOnDay(habit, cursor)) {
    cursor = addDays(cursor, -1);
  }

  for (let i = 0; i < 365; i++) {
    if (isHabitCompletedOnDay(habit, cursor)) {
      streak++;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Analyzes a Monday–Sunday week starting at `mondayKey`.
 */
export function analyzeWeek(
  habits: Habit[],
  mondayKey: string,
  todayKey: string,
  weekNumber = 1,
): WeekAnalysis {
  const endDateKey = addDays(mondayKey, 6);
  const isCompleteWeek = endDateKey <= todayKey;

  const days: DayConsistencyPoint[] = [];
  let totalCompleted = 0;
  let totalPossibleAllDays = 0;
  let totalPossibleElapsed = 0;
  let completedElapsed = 0;

  for (let i = 0; i < 7; i++) {
    const dateKey = addDays(mondayKey, i);
    const isFuture = dateKey > todayKey;
    const isToday = dateKey === todayKey;

    let dayDone = 0;
    let dayTotal = 0;

    for (const h of habits) {
      dayTotal += h.checkpoints.length;
      dayDone += getHabitDayCompletionCount(h, dateKey);
    }

    const consistencyPct =
      dayTotal > 0 ? Math.round((dayDone / dayTotal) * 100) : 0;

    days.push({
      dateKey,
      dayShort: MON_FIRST_SHORT[i],
      dayLabel: formatShortDate(dateKey),
      completedCheckpoints: dayDone,
      totalCheckpoints: dayTotal,
      consistencyPct,
      isToday,
      isFuture,
    });

    totalCompleted += dayDone;
    totalPossibleAllDays += dayTotal;
    if (!isFuture) {
      completedElapsed += dayDone;
      totalPossibleElapsed += dayTotal;
    }
  }

  const habitBreakdowns: HabitWeekBreakdown[] = habits.map((habit) => {
    let hDone = 0;
    let daysFull = 0;
    let hPossibleElapsed = 0;
    const hTotalWeek = habit.checkpoints.length * 7;

    for (let i = 0; i < 7; i++) {
      const dateKey = addDays(mondayKey, i);
      const count = getHabitDayCompletionCount(habit, dateKey);
      hDone += count;
      if (count >= habit.checkpoints.length && habit.checkpoints.length > 0) {
        daysFull++;
      }
      if (dateKey <= todayKey) {
        hPossibleElapsed += habit.checkpoints.length;
      }
    }

    const denom = isCompleteWeek ? hTotalWeek : hPossibleElapsed || hTotalWeek;
    const pct = denom > 0 ? Math.min(100, Math.round((hDone / denom) * 100)) : 0;

    return {
      habitId: habit.id,
      habitName: habit.name,
      category: habit.category,
      color: habit.color,
      completedCheckpoints: hDone,
      totalCheckpoints: hTotalWeek,
      consistencyPct: pct,
      daysCompletedFully: daysFull,
    };
  });

  const overallConsistencyPct =
    totalPossibleElapsed > 0
      ? Math.min(100, Math.round((completedElapsed / totalPossibleElapsed) * 100))
      : 0;

  const fullWeekConsistencyPct =
    totalPossibleAllDays > 0
      ? Math.min(100, Math.round((totalCompleted / totalPossibleAllDays) * 100))
      : 0;

  return {
    weekNumber,
    startDateKey: mondayKey,
    endDateKey,
    label: formatWeekRange(mondayKey, endDateKey),
    isCompleteWeek,
    days,
    overallConsistencyPct,
    fullWeekConsistencyPct,
    completedCheckpoints: totalCompleted,
    totalCheckpoints: totalPossibleAllDays,
    elapsedTotalCheckpoints: totalPossibleElapsed,
    habitBreakdowns,
  };
}

/**
 * Returns all Monday–Sunday weeks whose majority of days (>= 4 days) fall in the given month.
 * This ensures every complete week cleanly belongs to one calendar month without duplication.
 */
export function getMonthWeeks(
  habits: Habit[],
  year: number,
  monthIndex: number,
  todayKey: string,
): WeekAnalysis[] {
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const lastDay = new Date(year, monthIndex + 1, 0, 12, 0, 0, 0);

  let cursorMonday = getWeekStartMonday(toDateKey(firstDay));
  const lastDayKey = toDateKey(lastDay);

  const weeks: WeekAnalysis[] = [];
  let weekCounter = 1;

  while (cursorMonday <= lastDayKey) {
    let daysInMonth = 0;
    for (let i = 0; i < 7; i++) {
      const d = parseDateKey(addDays(cursorMonday, i));
      if (d.getFullYear() === year && d.getMonth() === monthIndex) {
        daysInMonth++;
      }
    }

    if (daysInMonth >= 4) {
      weeks.push(analyzeWeek(habits, cursorMonday, todayKey, weekCounter));
      weekCounter++;
    }

    cursorMonday = addDays(cursorMonday, 7);
  }

  return weeks;
}

export function isMonthCompleted(year: number, monthIndex: number, todayKey: string): boolean {
  const lastDayOfMonth = toDateKey(new Date(year, monthIndex + 1, 0, 12, 0, 0, 0));
  return lastDayOfMonth < todayKey;
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}
