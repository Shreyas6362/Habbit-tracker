import React, { useState } from 'react';
import {
  Bell,
  BellOff,
  Check,
  Flame,
  Trash2,
  CheckCheck,
  X,
  Lock,
  MessageSquareWarning,
} from 'lucide-react';
import type { Habit } from '../types/habit';
import {
  addDays,
  formatTime12h,
  getHabitDayCompletionCount,
  getHabitStreak,
  getWeekStartMonday,
  isHabitCompletedOnDay,
  MON_FIRST_SHORT,
} from '../utils/dateUtils';
import { SpotlightCard } from './reactbits/SpotlightCard';
import { ClickSpark } from './reactbits/ClickSpark';
import { ReactBitsButton } from './reactbits/ReactBitsButton';

interface HabitCardProps {
  habit: Habit;
  todayKey: string;
  onToggleCheckpoint: (habitId: string, dateKey: string, checkpointId: string) => void;
  onToggleAllDay: (habitId: string, dateKey: string) => void;
  onRemoveHabit: (habitId: string) => void;
  onToggleReminder: (habitId: string, enabled: boolean) => void;
  onOpenUnableModal: (habit: Habit) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  todayKey,
  onToggleCheckpoint,
  onToggleAllDay,
  onRemoveHabit,
  onToggleReminder,
  onOpenUnableModal,
}) => {
  const [confirmRemove, setConfirmRemove] = useState(false);

  const completedTodayIds = habit.completions[todayKey] ?? [];
  const doneCount = getHabitDayCompletionCount(habit, todayKey);
  const totalCount = habit.checkpoints.length;
  const pctToday = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const isAllDoneToday = totalCount > 0 && doneCount >= totalCount;
  const streak = getHabitStreak(habit, todayKey);
  const todayReason = habit.missedReasons?.[todayKey];

  const mondayKey = getWeekStartMonday(todayKey);
  const weekDays = Array.from({ length: 7 }, (_, i) => ({
    dateKey: addDays(mondayKey, i),
    label: MON_FIRST_SHORT[i],
  }));

  return (
    <SpotlightCard
      className="p-4 sm:p-5"
      spotlightColor={`${habit.color}18`}
    >
      {/* Top Row: Title, Category, Streak & Remove */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: habit.color }}
            />
            <h3 className="truncate text-base font-bold text-slate-900">
              {habit.name}
            </h3>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {habit.category}
            </span>
          </div>
          {habit.description && (
            <p className="mt-1 text-xs text-slate-500 line-clamp-1">
              {habit.description}
            </p>
          )}
        </div>

        {/* Actions: Streak, Reminder quick toggle, Remove */}
        <div className="flex shrink-0 items-center gap-1.5">
          {streak > 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 font-mono text-[11px] font-bold text-amber-700"
              title="Current streak"
            >
              <Flame className="h-3 w-3 fill-amber-500 text-amber-500" />
              {streak}d
            </span>
          )}

          <button
            type="button"
            onClick={() => onToggleReminder(habit.id, !habit.reminder.enabled)}
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold transition-colors cursor-pointer ${
              habit.reminder.enabled
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                : 'border-slate-200 bg-white text-slate-400 hover:text-slate-600'
            }`}
            title={
              habit.reminder.enabled
                ? `Reminder active at ${formatTime12h(habit.reminder.time)}`
                : 'Enable reminder'
            }
          >
            {habit.reminder.enabled ? (
              <>
                <Bell className="h-3 w-3" />
                <span className="hidden sm:inline font-mono">
                  {formatTime12h(habit.reminder.time)}
                </span>
              </>
            ) : (
              <BellOff className="h-3 w-3" />
            )}
          </button>

          {!confirmRemove ? (
            <button
              type="button"
              onClick={() => setConfirmRemove(true)}
              aria-label={`Remove ${habit.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              title="Remove habit"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 p-0.5">
              <button
                type="button"
                onClick={() => onRemoveHabit(habit.id)}
                className="rounded-md bg-rose-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-rose-700 cursor-pointer"
              >
                Remove
              </button>
              <button
                type="button"
                onClick={() => setConfirmRemove(false)}
                aria-label="Cancel remove"
                className="rounded-md p-1 text-slate-500 hover:bg-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar & Quick Complete All / Unable Option */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-[120px] flex-1 items-center gap-2.5">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-all duration-400"
              style={{
                width: `${pctToday}%`,
                backgroundColor: isAllDoneToday ? '#10b981' : habit.color,
              }}
            />
          </div>
          <span className="font-mono text-xs font-semibold text-slate-600">
            {doneCount}/{totalCount}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {!isAllDoneToday && (
            <ReactBitsButton
              variant="ghost"
              size="sm"
              sparkColor="#f59e0b"
              onClick={() => onOpenUnableModal(habit)}
              title="Log reason if unable to complete today"
              className="border border-amber-200/80 bg-amber-50/70 text-amber-800 hover:bg-amber-100 hover:text-amber-900"
            >
              <MessageSquareWarning className="h-3.5 w-3.5" />
              <span>{todayReason ? 'Edit Reason' : 'Unable?'}</span>
            </ReactBitsButton>
          )}

          <ReactBitsButton
            variant={isAllDoneToday ? 'emerald' : 'secondary'}
            size="sm"
            sparkColor={habit.color}
            onClick={() => onToggleAllDay(habit.id, todayKey)}
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>{isAllDoneToday ? 'Done Today' : 'Check All'}</span>
          </ReactBitsButton>
        </div>
      </div>

      {/* Logged Reason Pill for Today (if unable to complete) */}
      {todayReason && !isAllDoneToday && (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/75 px-3 py-2 text-xs text-amber-900">
          <div className="flex items-center gap-2 min-w-0">
            <MessageSquareWarning className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span className="truncate">
              <strong>Unable today:</strong> {todayReason}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenUnableModal(habit)}
            className="shrink-0 font-semibold text-amber-800 underline hover:text-amber-950 cursor-pointer"
          >
            Edit
          </button>
        </div>
      )}

      {/* Daily Checkpoints List */}
      <div className="mt-3 space-y-1.5">
        {habit.checkpoints.map((cp) => {
          const checked = completedTodayIds.includes(cp.id);
          return (
            <ClickSpark
              key={cp.id}
              sparkColor={habit.color}
              sparkCount={8}
              sparkRadius={20}
              className="w-full"
            >
              <button
                type="button"
                onClick={() => onToggleCheckpoint(habit.id, todayKey, cp.id)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer active:scale-[0.99] ${
                  checked
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                    : 'border-slate-200/80 bg-slate-50/50 text-slate-700 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      checked
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      checked ? 'line-through decoration-emerald-500/60 text-emerald-900/80' : ''
                    }`}
                  >
                    {cp.label}
                  </span>
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {checked ? 'Done' : 'Checkpoint'}
                </span>
              </button>
            </ClickSpark>
          );
        })}
      </div>

      {/* 7-Day Strict Consistency Strip (Mon–Sun): Previous & Future days strictly locked */}
      <div className="mt-3.5 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
          <Lock className="h-3 w-3" />
          <span>This week (strict daily)</span>
        </div>
        <div className="flex items-center gap-1 sm:gap-1.5">
          {weekDays.map((day) => {
            const full = isHabitCompletedOnDay(habit, day.dateKey);
            const partial = !full && getHabitDayCompletionCount(habit, day.dateKey) > 0;
            const isToday = day.dateKey === todayKey;
            const isPast = day.dateKey < todayKey;
            const missedReason = habit.missedReasons?.[day.dateKey];

            const titleText = isToday
              ? `${day.label} (${day.dateKey}) — Today: click to toggle`
              : isPast
                ? missedReason
                  ? `${day.label} (${day.dateKey}) — Locked · Reason: ${missedReason}`
                  : `${day.label} (${day.dateKey}) — Locked (strict daily: previous days cannot be edited)`
                : `${day.label} (${day.dateKey}) — Upcoming`;

            return (
              <button
                key={day.dateKey}
                type="button"
                disabled={!isToday}
                onClick={
                  isToday ? () => onToggleAllDay(habit.id, day.dateKey) : undefined
                }
                title={titleText}
                aria-label={titleText}
                className={`flex flex-col items-center gap-1 rounded-lg px-1.5 py-1 transition-colors ${
                  isToday
                    ? 'bg-indigo-50/70 hover:bg-indigo-100/70 cursor-pointer ring-1 ring-indigo-300'
                    : 'opacity-75 cursor-not-allowed'
                }`}
              >
                <span
                  className={`text-[10px] font-semibold ${
                    isToday ? 'text-indigo-700 font-bold' : 'text-slate-400'
                  }`}
                >
                  {day.label.slice(0, 1)}
                </span>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] transition-all ${
                    full
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : missedReason && isPast
                        ? 'border-amber-400 bg-amber-50 text-amber-700'
                        : partial
                          ? 'border-amber-400 bg-amber-100 text-amber-700'
                          : isToday
                            ? 'border-indigo-400 bg-white'
                            : 'border-slate-200 bg-slate-100/70 text-slate-300'
                  }`}
                >
                  {full ? (
                    <Check className="h-3 w-3 stroke-[3]" />
                  ) : missedReason && isPast ? (
                    '!'
                  ) : partial ? (
                    '•'
                  ) : isPast ? (
                    <Lock className="h-2.5 w-2.5 text-slate-300" />
                  ) : (
                    ''
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </SpotlightCard>
  );
};
