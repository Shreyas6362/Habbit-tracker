import React, { useState } from 'react';
import { AlertCircle, CalendarX2, Check, Lock, MessageSquareWarning, X } from 'lucide-react';
import type { Habit } from '../types/habit';
import { formatShortDate } from '../utils/dateUtils';
import { ReactBitsButton } from './reactbits/ReactBitsButton';

export interface PendingMissedEntry {
  habit: Habit;
  dateKey: string;
}

interface MissedReasonModalProps {
  open: boolean;
  title: string;
  subtitle: string;
  entries: PendingMissedEntry[];
  onSaveReason: (habitId: string, dateKey: string, reason: string) => void;
  onClose: () => void;
}

const PRESET_REASONS = [
  'Too busy / Schedule overload',
  'Low energy / Fatigue',
  'Travel / Away from routine',
  'Forgot / Missed reminder',
  'Rest & recovery day',
];

export const MissedReasonModal: React.FC<MissedReasonModalProps> = ({
  open,
  title,
  subtitle,
  entries,
  onSaveReason,
  onClose,
}) => {
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    entries.forEach(({ habit, dateKey }) => {
      const key = `${habit.id}::${dateKey}`;
      initial[key] = habit.missedReasons?.[dateKey] ?? '';
    });
    return initial;
  });

  if (!open || entries.length === 0) return null;

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    entries.forEach(({ habit, dateKey }) => {
      const key = `${habit.id}::${dateKey}`;
      const val = drafts[key]?.trim();
      if (val) {
        onSaveReason(habit.id, dateKey, val);
      }
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
              <MessageSquareWarning className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                {title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close missed reason dialog"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Strict Day Notice */}
        <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-600">
          <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          <span>
            Strict daily mode: previous days are locked and cannot be marked complete retroactively.
          </span>
        </div>

        {/* Entries Form */}
        <form onSubmit={handleSaveAll} className="mt-4 space-y-4">
          {entries.map(({ habit, dateKey }) => {
            const key = `${habit.id}::${dateKey}`;
            const currentVal = drafts[key] ?? '';

            return (
              <div
                key={key}
                className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: habit.color }}
                    />
                    <span className="text-sm font-bold text-slate-900">
                      {habit.name}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-800">
                    <CalendarX2 className="h-3 w-3" />
                    {formatShortDate(dateKey)}
                  </span>
                </div>

                {/* Preset Quick-Pick Reasons */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {PRESET_REASONS.map((preset) => {
                    const selected = currentVal === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setDrafts((prev) => ({ ...prev, [key]: preset }))
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          selected
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Reason Input */}
                <input
                  type="text"
                  value={currentVal}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  placeholder="Write reason why unable to complete..."
                  className="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 sm:text-sm"
                />
              </div>
            );
          })}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Dismiss</span>
            </button>

            <ReactBitsButton type="submit" variant="star" size="md">
              <Check className="h-4 w-4" />
              <span>Save Reason{entries.length > 1 ? 's' : ''}</span>
            </ReactBitsButton>
          </div>
        </form>
      </div>
    </div>
  );
};
