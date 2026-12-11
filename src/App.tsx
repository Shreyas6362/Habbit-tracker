import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  CheckCircle2,
  BarChart3,
  Bell,
  FileText,
  Sparkles,
  RotateCcw,
  Undo2,
  X,
  CalendarDays,
  LogOut,
  Trophy,
  MessageSquareWarning,
} from 'lucide-react';
import { useAuth, type AuthUser } from './hooks/useAuth';
import { useHabitStore } from './hooks/useHabitStore';
import type { Habit } from './types/habit';
import {
  addDays,
  analyzeWeek,
  formatShortDate,
  getHabitDayCompletionCount,
  getTodayKey,
  getWeekStartMonday,
  isHabitCompletedOnDay,
  MONTH_NAMES,
  parseDateKey,
} from './utils/dateUtils';
import { CountUp } from './components/reactbits/CountUp';
import { ReactBitsButton } from './components/reactbits/ReactBitsButton';
import { HabitCard } from './components/HabitCard';
import { AddHabitModal } from './components/AddHabitModal';
import { WeeklyConsistencyChart } from './components/WeeklyConsistencyChart';
import { ReminderCenter } from './components/ReminderCenter';
import { MonthlyPdfReport } from './components/MonthlyPdfReport';
import { LoginScreen } from './components/LoginScreen';
import { Ambient3DBackground } from './components/three/Ambient3DBackground';
import { TomJerryLogo } from './components/TomJerryLogo';
import { FriendsCompetition } from './components/FriendsCompetition';
import {
  MissedReasonModal,
  type PendingMissedEntry,
} from './components/MissedReasonModal';

type MobileTab = 'today' | 'analytics' | 'friends' | 'reminders' | 'pdf';

interface AuthenticatedDashboardProps {
  user: AuthUser;
  onLogout: () => void;
}

function AuthenticatedDashboard({ user, onLogout }: AuthenticatedDashboardProps) {
  const {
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
  } = useHabitStore(user.id);

  const [todayKey] = useState(() => getTodayKey());
  const yesterdayKey = addDays(todayKey, -1);
  const currentMondayKey = getWeekStartMonday(todayKey);

  const [selectedMondayKey, setSelectedMondayKey] = useState<string>(currentMondayKey);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('today');
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);

  // Post-day missed reason state & manual "Unable today" modal state
  const postDayPromptStorageKey = `cadence_postday_prompt_${user.id}_${todayKey}`;
  const [postDayOpen, setPostDayOpen] = useState(false);
  const [unableTodayHabit, setUnableTodayHabit] = useState<Habit | null>(null);

  const yesterdayMissedEntries: PendingMissedEntry[] = useMemo(() => {
    return habits
      .filter(
        (h) =>
          h.createdAt <= yesterdayKey &&
          !isHabitCompletedOnDay(h, yesterdayKey) &&
          !h.missedReasons?.[yesterdayKey],
      )
      .map((habit) => ({ habit, dateKey: yesterdayKey }));
  }, [habits, yesterdayKey]);

  // Automatically pop up after the day ends if yesterday had incomplete habits with no reason yet
  useEffect(() => {
    if (yesterdayMissedEntries.length === 0) return;
    try {
      if (localStorage.getItem(postDayPromptStorageKey) === 'dismissed') {
        return;
      }
    } catch {
      // ignore
    }
    const timer = setTimeout(() => {
      setPostDayOpen(true);
    }, 550);
    return () => clearTimeout(timer);
  }, [yesterdayMissedEntries.length, postDayPromptStorageKey]);

  const handleClosePostDayModal = () => {
    setPostDayOpen(false);
    try {
      localStorage.setItem(postDayPromptStorageKey, 'dismissed');
    } catch {
      // ignore
    }
  };

  const handleToggleCheckpoint = (
    habitId: string,
    dateKey: string,
    checkpointId: string,
  ) => {
    const habit = habits.find((h) => h.id === habitId);
    if (habit && dateKey === todayKey) {
      const wasDone = isHabitCompletedOnDay(habit, todayKey);
      const existing = habit.completions[todayKey] ?? [];
      const willHave = existing.includes(checkpointId)
        ? existing.filter((id) => id !== checkpointId)
        : [...existing, checkpointId];
      const willBeDone =
        habit.checkpoints.length > 0 &&
        habit.checkpoints.every((cp) => willHave.includes(cp.id));

      if (!wasDone && willBeDone) {
        setCelebrationTrigger((c) => c + 1);
      }
    }
    toggleCheckpoint(habitId, dateKey, checkpointId);
  };

  const handleToggleAllDay = (habitId: string, dateKey: string) => {
    const habit = habits.find((h) => h.id === habitId);
    if (habit && dateKey === todayKey && !isHabitCompletedOnDay(habit, todayKey)) {
      setCelebrationTrigger((c) => c + 1);
    }
    toggleHabitDayAll(habitId, dateKey);
  };

  const todayDateObj = parseDateKey(todayKey);
  const todayReadable = `${
    ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
      todayDateObj.getDay()
    ]
  }, ${MONTH_NAMES[todayDateObj.getMonth()].slice(0, 3)} ${todayDateObj.getDate()}`;

  const todayTotals = useMemo(() => {
    let done = 0;
    let total = 0;
    for (const h of habits) {
      total += h.checkpoints.length;
      done += getHabitDayCompletionCount(h, todayKey);
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { done, total, pct };
  }, [habits, todayKey]);

  const weekAnalysis = useMemo(
    () => analyzeWeek(habits, selectedMondayKey, todayKey, 1),
    [habits, selectedMondayKey, todayKey],
  );

  const isCurrentWeek = selectedMondayKey === currentMondayKey;

  return (
    <div className="relative min-h-dvh pb-28 text-slate-900 lg:pb-12">
      {/* Live 3D Spatial WebGL Background */}
      <Ambient3DBackground />

      {/* Top Sticky Navbar (iPhone 15 Dynamic Island safe-area aware) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <TomJerryLogo
            celebrationTrigger={celebrationTrigger}
            subtitle={
              <div className="flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-500">
                <CalendarDays className="h-3 w-3 shrink-0" />
                <span className="sm:hidden">
                  {MONTH_NAMES[todayDateObj.getMonth()].slice(0, 3)} {todayDateObj.getDate()}
                </span>
                <span className="hidden sm:inline">{todayReadable}</span>
                <span className="text-slate-300">•</span>
                <span className="font-mono font-semibold text-indigo-600">
                  {todayTotals.pct}% today
                </span>
              </div>
            }
          />

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/90 px-2.5 py-1.5 md:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="max-w-[110px] truncate text-xs font-semibold text-slate-700">
                {user.name}
              </span>
            </div>

            <div className="hidden sm:block">
              <ReactBitsButton
                variant="ghost"
                size="sm"
                onClick={resetToSampleData}
                title="Restore sample habit history"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Demo Data</span>
              </ReactBitsButton>
            </div>

            <ReactBitsButton
              variant="star"
              size="sm"
              onClick={() => setIsAddOpen(true)}
            >
              <Plus className="h-4 w-4" />
              <span>Add Habit</span>
            </ReactBitsButton>

            <button
              type="button"
              onClick={onLogout}
              title={`Sign out (${user.email})`}
              aria-label="Sign out"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Active Reminder Toast Notifications */}
      {activeAlerts.length > 0 && (
        <div className="fixed right-4 top-18 z-40 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
          {activeAlerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-indigo-200 bg-white/95 p-3.5 shadow-lg backdrop-blur-md"
            >
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Bell className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Reminder · {alert.triggeredAt}
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    {alert.habitName}
                  </div>
                  <div className="text-xs text-slate-500">
                    {alert.remainingCheckpoints > 0
                      ? `${alert.remainingCheckpoints} checkpoint(s) left today`
                      : 'All checkpoints completed!'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissAlert(alert.id)}
                aria-label="Dismiss alert"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Undo Remove Toast */}
      {recentlyRemoved && (
        <div className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white shadow-xl lg:bottom-6">
          <span className="text-xs sm:text-sm">
            Removed <strong>{recentlyRemoved.name}</strong>
          </span>
          <button
            type="button"
            onClick={undoRemoveHabit}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-500 px-2.5 py-1 text-xs font-bold text-white hover:bg-indigo-400 cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
        </div>
      )}

      {/* Main Content Container */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-7">
        {/* Top Summary Strip */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/85 bg-white/88 p-4 shadow-2xs backdrop-blur-md">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Today&apos;s Checkpoints
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-extrabold text-slate-900">
                <CountUp to={todayTotals.done} />
              </span>
              <span className="font-mono text-sm font-semibold text-slate-400">
                / {todayTotals.total}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${todayTotals.pct}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/85 bg-white/88 p-4 shadow-2xs backdrop-blur-md">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Weekly Consistency
            </div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-indigo-600">
              <CountUp to={weekAnalysis.overallConsistencyPct} suffix="%" />
            </div>
            <div className="mt-1 text-xs text-slate-500">{weekAnalysis.label}</div>
          </div>

          <div className="rounded-2xl border border-slate-200/85 bg-white/88 p-4 shadow-2xs backdrop-blur-md">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Habits
            </div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-slate-900">
              <CountUp to={habits.length} />
            </div>
            <div className="mt-1 text-xs text-slate-500">Tracked daily</div>
          </div>

          <div className="rounded-2xl border border-slate-200/85 bg-white/88 p-4 shadow-2xs backdrop-blur-md">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Reminders
            </div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-amber-600">
              <CountUp to={habits.filter((h) => h.reminder.enabled).length} />
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {notificationStatus === 'granted' ? 'Push + In-app' : 'In-app alerts'}
            </div>
          </div>
        </section>

        {/* Responsive Grid: Desktop shows 2 columns simultaneously; Phone switches cleanly via bottom nav */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN (Today's Daily Checkpoints + Weekly Consistency Graph) */}
          <div className="space-y-6 lg:col-span-7">
            <section
              className={
                mobileTab === 'today' ? 'block' : 'hidden lg:block'
              }
            >
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h1 className="font-display text-lg font-extrabold text-slate-900 sm:text-xl">
                    Daily Checkpoints
                  </h1>
                  <p className="text-xs text-slate-500 sm:text-sm">
                    Strict daily mode — complete today&apos;s checkpoints or log a reason if unable.
                  </p>
                </div>

                <ReactBitsButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsAddOpen(true)}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Habit</span>
                </ReactBitsButton>
              </div>

              {/* Post-day Missed Reason Reflection Banner (if yesterday has unlogged missed habits) */}
              {yesterdayMissedEntries.length > 0 && (
                <div className="mb-3.5 flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5 text-xs text-amber-950">
                    <MessageSquareWarning className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <span className="font-bold">
                        {yesterdayMissedEntries.length} habit
                        {yesterdayMissedEntries.length > 1 ? 's' : ''} not completed yesterday (
                        {formatShortDate(yesterdayKey)})
                      </span>
                      <p className="text-amber-800/80">
                        Previous day is locked — log why you were unable to complete it.
                      </p>
                    </div>
                  </div>
                  <ReactBitsButton
                    variant="secondary"
                    size="sm"
                    onClick={() => setPostDayOpen(true)}
                    className="border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
                  >
                    Log Reason
                  </ReactBitsButton>
                </div>
              )}

              {habits.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/90 p-8 text-center backdrop-blur-md">
                  <Sparkles className="mx-auto h-8 w-8 text-indigo-500" />
                  <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                    No habits tracked yet
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Add your first habit with daily checkpoints and reminder times.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <ReactBitsButton
                      variant="star"
                      onClick={() => setIsAddOpen(true)}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Your First Habit</span>
                    </ReactBitsButton>
                    <ReactBitsButton
                      variant="secondary"
                      onClick={resetToSampleData}
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Load Sample Habits</span>
                    </ReactBitsButton>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {habits.map((habit) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      todayKey={todayKey}
                      onToggleCheckpoint={handleToggleCheckpoint}
                      onToggleAllDay={handleToggleAllDay}
                      onRemoveHabit={removeHabit}
                      onToggleReminder={(id, enabled) =>
                        updateHabitReminder(id, { enabled })
                      }
                      onOpenUnableModal={(h) => setUnableTodayHabit(h)}
                    />
                  ))}
                </div>
              )}
            </section>

            <section
              className={
                mobileTab === 'analytics' ? 'block' : 'hidden lg:block'
              }
            >
              <WeeklyConsistencyChart
                analysis={weekAnalysis}
                onPrevWeek={() =>
                  setSelectedMondayKey((prev) => addDays(prev, -7))
                }
                onNextWeek={() =>
                  setSelectedMondayKey((prev) => addDays(prev, 7))
                }
                onCurrentWeek={() => setSelectedMondayKey(currentMondayKey)}
                isCurrentWeek={isCurrentWeek}
              />
            </section>
          </div>

          {/* RIGHT COLUMN (Friends Streak Arena + Notification Reminders + Monthly Complete-Week PDF Reflection) */}
          <div className="space-y-6 lg:col-span-5">
            <section
              className={
                mobileTab === 'friends' ? 'block' : 'hidden lg:block'
              }
            >
              <FriendsCompetition
                userId={user.id}
                userName={user.name}
                habits={habits}
                todayKey={todayKey}
                weeklyConsistencyPct={weekAnalysis.overallConsistencyPct}
              />
            </section>

            <section
              className={
                mobileTab === 'reminders' ? 'block' : 'hidden lg:block'
              }
            >
              <ReminderCenter
                habits={habits}
                notificationStatus={notificationStatus}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((s) => !s)}
                onRequestPermission={requestNotificationPermission}
                onUpdateReminder={updateHabitReminder}
                onTestReminder={(h) => fireAlert(h, true)}
              />
            </section>

            <section
              className={
                mobileTab === 'pdf' ? 'block' : 'hidden lg:block'
              }
            >
              <MonthlyPdfReport habits={habits} />
            </section>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar (iPhone 15 Home Indicator safe-area aware) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 gap-1 px-1.5 py-1.5">
          {[
            { id: 'today' as MobileTab, label: 'Habits', icon: CheckCircle2 },
            { id: 'analytics' as MobileTab, label: 'Graph', icon: BarChart3 },
            { id: 'friends' as MobileTab, label: 'Friends', icon: Trophy },
            { id: 'reminders' as MobileTab, label: 'Alerts', icon: Bell },
            { id: 'pdf' as MobileTab, label: 'PDF', icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileTab(tab.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Add Habit Modal */}
      <AddHabitModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={addHabit}
      />

      {/* Automatic After-Day Missed Reason Modal */}
      <MissedReasonModal
        key={`postday-${yesterdayMissedEntries.map((e) => e.habit.id).join(',')}`}
        open={postDayOpen}
        title="Yesterday's Missed Checkpoints"
        subtitle={`End-of-day reflection for ${formatShortDate(yesterdayKey)} — record why these weren't completed.`}
        entries={yesterdayMissedEntries}
        onSaveReason={logMissedReason}
        onClose={handleClosePostDayModal}
      />

      {/* Manual "Unable to Complete Today" Reason Modal */}
      <MissedReasonModal
        key={`unable-${unableTodayHabit?.id ?? 'none'}`}
        open={Boolean(unableTodayHabit)}
        title="Unable to Complete Today?"
        subtitle="Log a reason if you can't complete this habit by the end of the day."
        entries={
          unableTodayHabit ? [{ habit: unableTodayHabit, dateKey: todayKey }] : []
        }
        onSaveReason={logMissedReason}
        onClose={() => setUnableTodayHabit(null)}
      />
    </div>
  );
}

export function App() {
  const { user, login, signup, loginWithDemo, logout } = useAuth();

  if (!user) {
    return (
      <LoginScreen
        onLogin={login}
        onSignup={signup}
        onDemoLogin={loginWithDemo}
      />
    );
  }

  return <AuthenticatedDashboard key={user.id} user={user} onLogout={logout} />;
}

export default App;
