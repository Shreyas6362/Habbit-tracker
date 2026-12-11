import React, { useState } from 'react';
import { X, Plus, Trash2, Bell } from 'lucide-react';
import type { Habit, HabitCategory } from '../types/habit';
import { DAY_NAMES_SHORT } from '../utils/dateUtils';
import { ReactBitsButton } from './reactbits/ReactBitsButton';

interface AddHabitModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (habit: Omit<Habit, 'id' | 'createdAt' | 'completions'>) => void;
}

const CATEGORIES: HabitCategory[] = [
  'Focus',
  'Health',
  'Fitness',
  'Learning',
  'Mindfulness',
  'Custom',
];

const COLORS = [
  { name: 'Indigo', hex: '#4F46E5' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Sky', hex: '#0EA5E9' },
  { name: 'Amber', hex: '#F59E0B' },
  { name: 'Rose', hex: '#F43F5E' },
  { name: 'Violet', hex: '#8B5CF6' },
];

export const AddHabitModal: React.FC<AddHabitModalProps> = ({
  open,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<HabitCategory>('Focus');
  const [color, setColor] = useState('#4F46E5');
  const [checkpoints, setCheckpoints] = useState<string[]>(['Complete daily target']);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [reminderDays, setReminderDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleAddCheckpointField = () => {
    if (checkpoints.length >= 6) return;
    setCheckpoints((prev) => [...prev, `Checkpoint ${prev.length + 1}`]);
  };

  const handleRemoveCheckpointField = (index: number) => {
    if (checkpoints.length <= 1) return;
    setCheckpoints((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleDay = (dayIdx: number) => {
    setReminderDays((prev) =>
      prev.includes(dayIdx)
        ? prev.filter((d) => d !== dayIdx)
        : [...prev, dayIdx].sort(),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a habit name.');
      return;
    }

    const cleanedCheckpoints = checkpoints
      .map((label, i) => ({
        id: `cp-${Date.now()}-${i}`,
        label: label.trim() || `Checkpoint ${i + 1}`,
      }));

    onAdd({
      name: trimmed,
      description: description.trim() || undefined,
      category,
      color,
      checkpoints: cleanedCheckpoints,
      reminder: {
        enabled: reminderEnabled,
        time: reminderTime,
        days: reminderDays.length > 0 ? reminderDays : [0, 1, 2, 3, 4, 5, 6],
      },
    });

    // Reset form
    setName('');
    setDescription('');
    setCategory('Focus');
    setColor('#4F46E5');
    setCheckpoints(['Complete daily target']);
    setReminderEnabled(true);
    setReminderTime('09:00');
    setReminderDays([0, 1, 2, 3, 4, 5, 6]);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add new habit"
    >
      <div className="max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Create New Habit</h2>
            <p className="text-xs text-slate-500">
              Define daily checkpoints and notification reminders.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Habit Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Habit Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g., Morning Deep Work, Read 20 Pages"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
              autoFocus
            />
            {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
          </div>

          {/* Short Note */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Note (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why this habit matters or target details"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white"
            />
          </div>

          {/* Category & Color */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HabitCategory)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Accent Color
              </label>
              <div className="mt-2 flex items-center gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setColor(c.hex)}
                    aria-label={c.name}
                    className={`h-7 w-7 rounded-full transition-transform cursor-pointer ${
                      color === c.hex
                        ? 'scale-110 ring-2 ring-slate-900 ring-offset-2'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Daily Checkpoints */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Daily Checkpoints ({checkpoints.length})
              </label>
              {checkpoints.length < 6 && (
                <button
                  type="button"
                  onClick={handleAddCheckpointField}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add checkpoint
                </button>
              )}
            </div>

            <div className="mt-2 space-y-2">
              {checkpoints.map((cp, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={cp}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCheckpoints((prev) =>
                        prev.map((item, i) => (i === idx ? val : item)),
                      );
                    }}
                    placeholder={`Daily checkpoint ${idx + 1}`}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                  />
                  {checkpoints.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCheckpointField(idx)}
                      aria-label="Remove checkpoint"
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Notification Reminder */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-indigo-600" />
                <span className="text-sm font-bold text-slate-800">
                  Notification Reminder
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reminderEnabled}
                onClick={() => setReminderEnabled((v) => !v)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  reminderEnabled ? 'bg-indigo-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    reminderEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {reminderEnabled && (
              <div className="mt-3 space-y-3 border-t border-slate-200/80 pt-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-600">
                    Remind me at
                  </span>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-900 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-600">
                    Repeat days
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {DAY_NAMES_SHORT.map((d, idx) => {
                      const active = reminderDays.includes(idx);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleDay(idx)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-600 text-white'
                              : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-100'
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <ReactBitsButton variant="secondary" onClick={onClose}>
              Cancel
            </ReactBitsButton>
            <ReactBitsButton type="submit" variant="star">
              <Plus className="h-4 w-4" />
              <span>Add Habit</span>
            </ReactBitsButton>
          </div>
        </form>
      </div>
    </div>
  );
};
