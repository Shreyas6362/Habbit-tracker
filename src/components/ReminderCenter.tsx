import React from 'react';
import { Bell, BellRing, Volume2, VolumeX, Send, CheckCircle2 } from 'lucide-react';
import type { Habit } from '../types/habit';
import type { NotificationStatus } from '../hooks/useHabitStore';
import { formatTime12h } from '../utils/dateUtils';
import { SpotlightCard } from './reactbits/SpotlightCard';
import { ReactBitsButton } from './reactbits/ReactBitsButton';

interface ReminderCenterProps {
  habits: Habit[];
  notificationStatus: NotificationStatus;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRequestPermission: () => void;
  onUpdateReminder: (habitId: string, patch: Partial<Habit['reminder']>) => void;
  onTestReminder: (habit: Habit) => void;
}

export const ReminderCenter: React.FC<ReminderCenterProps> = ({
  habits,
  notificationStatus,
  soundEnabled,
  onToggleSound,
  onRequestPermission,
  onUpdateReminder,
  onTestReminder,
}) => {
  const activeCount = habits.filter((h) => h.reminder.enabled).length;

  return (
    <SpotlightCard className="p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <BellRing className="h-4 w-4" />
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Notification Reminders
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            {activeCount} active daily schedule{activeCount === 1 ? '' : 's'} with browser &amp; in-app alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute reminder chime' : 'Enable reminder chime'}
          className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
            soundEnabled
              ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              : 'border-slate-200 bg-slate-100 text-slate-400'
          }`}
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-indigo-600" />
              <span>Chime On</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5" />
              <span>Muted</span>
            </>
          )}
        </button>
      </div>

      {/* Browser Notification Permission Bar */}
      <div className="mt-4 flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs">
          {notificationStatus === 'granted' ? (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span className="font-semibold text-emerald-800">
                Browser notifications enabled
              </span>
            </>
          ) : notificationStatus === 'denied' ? (
            <>
              <Bell className="h-4 w-4 shrink-0 text-amber-600" />
              <span className="text-slate-600">
                Browser alerts blocked — in-app toast &amp; chime reminders stay active.
              </span>
            </>
          ) : (
            <>
              <Bell className="h-4 w-4 shrink-0 text-indigo-600" />
              <span className="text-slate-700">
                Allow browser notifications for lock-screen &amp; desktop alerts.
              </span>
            </>
          )}
        </div>

        {notificationStatus === 'default' && (
          <ReactBitsButton
            variant="primary"
            size="sm"
            onClick={onRequestPermission}
          >
            Enable Alerts
          </ReactBitsButton>
        )}
      </div>

      {/* Habit Reminder List */}
      <div className="mt-4 space-y-2">
        {habits.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            No habits added yet.
          </div>
        ) : (
          habits.map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: h.color }}
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-slate-800 sm:text-sm">
                    {h.name}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {h.reminder.enabled
                      ? `Daily at ${formatTime12h(h.reminder.time)}`
                      : 'Paused'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={h.reminder.time}
                  onChange={(e) =>
                    onUpdateReminder(h.id, { time: e.target.value, enabled: true })
                  }
                  aria-label={`Reminder time for ${h.name}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                />

                <button
                  type="button"
                  onClick={() => onTestReminder(h)}
                  title="Send test notification now"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600 cursor-pointer"
                >
                  <Send className="h-3 w-3" />
                  <span className="hidden sm:inline">Test</span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={h.reminder.enabled}
                  aria-label={`Toggle reminder for ${h.name}`}
                  onClick={() =>
                    onUpdateReminder(h.id, { enabled: !h.reminder.enabled })
                  }
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    h.reminder.enabled ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      h.reminder.enabled ? 'translate-x-4.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </SpotlightCard>
  );
};
