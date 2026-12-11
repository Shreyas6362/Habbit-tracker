import React, { useEffect, useMemo, useState } from 'react';
import {
  Trophy,
  UserPlus,
  Flame,
  Copy,
  Check,
  Sparkles,
  Crown,
  X,
  Medal,
} from 'lucide-react';
import type { Habit } from '../types/habit';
import { getHabitStreak } from '../utils/dateUtils';
import { SpotlightCard } from './reactbits/SpotlightCard';
import { ReactBitsButton } from './reactbits/ReactBitsButton';
import { ClickSpark } from './reactbits/ClickSpark';
import { CountUp } from './reactbits/CountUp';

interface FriendEntry {
  id: string;
  name: string;
  handle: string;
  streakDays: number;
  weeklyConsistencyPct: number;
  cheers: number;
  avatarColor: string;
}

interface FriendsCompetitionProps {
  userId: string;
  userName: string;
  habits: Habit[];
  todayKey: string;
  weeklyConsistencyPct: number;
}

const FRIENDS_STORAGE_PREFIX = 'cadence_friends_v1';

const DEFAULT_FRIENDS: FriendEntry[] = [
  {
    id: 'fr-maya',
    name: 'Maya Lin',
    handle: 'CAD-9104',
    streakDays: 14,
    weeklyConsistencyPct: 91,
    cheers: 6,
    avatarColor: '#10b981',
  },
  {
    id: 'fr-rohan',
    name: 'Rohan Patel',
    handle: 'CAD-3382',
    streakDays: 9,
    weeklyConsistencyPct: 79,
    cheers: 4,
    avatarColor: '#6366f1',
  },
  {
    id: 'fr-chloe',
    name: 'Chloe Brooks',
    handle: 'CAD-5520',
    streakDays: 5,
    weeklyConsistencyPct: 68,
    cheers: 2,
    avatarColor: '#f59e0b',
  },
];

const AVATAR_COLORS = ['#4f46e5', '#10b981', '#0ea5e9', '#f59e0b', '#ec4899'];

function loadFriends(userId: string): FriendEntry[] {
  try {
    const raw = localStorage.getItem(`${FRIENDS_STORAGE_PREFIX}_${userId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_FRIENDS;
}

export const FriendsCompetition: React.FC<FriendsCompetitionProps> = ({
  userId,
  userName,
  habits,
  todayKey,
  weeklyConsistencyPct,
}) => {
  const [friends, setFriends] = useState<FriendEntry[]>(() => loadFriends(userId));
  const [showAddForm, setShowAddForm] = useState(false);
  const [friendName, setFriendName] = useState('');
  const [friendCode, setFriendCode] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        `${FRIENDS_STORAGE_PREFIX}_${userId}`,
        JSON.stringify(friends),
      );
    } catch {
      // ignore
    }
  }, [friends, userId]);

  const personalInviteCode = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      hash = (hash * 31 + userId.charCodeAt(i)) % 9000;
    }
    return `CAD-${1000 + Math.abs(hash)}`;
  }, [userId]);

  // User's live streak = best active streak across tracked habits
  const userBestStreak = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.max(...habits.map((h) => getHabitStreak(h, todayKey)));
  }, [habits, todayKey]);

  const leaderboard = useMemo(() => {
    const entries = [
      {
        id: 'you',
        name: `${userName} (You)`,
        handle: personalInviteCode,
        streakDays: userBestStreak,
        weeklyConsistencyPct,
        cheers: 0,
        avatarColor: '#0f172a',
        isYou: true,
      },
      ...friends.map((f) => ({ ...f, isYou: false })),
    ];

    return entries.sort((a, b) => {
      if (b.streakDays !== a.streakDays) return b.streakDays - a.streakDays;
      return b.weeklyConsistencyPct - a.weeklyConsistencyPct;
    });
  }, [friends, personalInviteCode, userBestStreak, userName, weeklyConsistencyPct]);

  const yourRank = leaderboard.findIndex((e) => e.isYou) + 1;
  const leader = leaderboard[0];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(personalInviteCode);
    } catch {
      // ignore clipboard errors in restricted environments
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = friendName.trim();
    if (!cleanName) return;

    const cleanCode =
      friendCode.trim().toUpperCase() ||
      `CAD-${Math.floor(1000 + Math.random() * 8999)}`;

    // Deterministic friendly streak between 3 and 16 days based on code/name
    const seed = cleanName.length * 7 + cleanCode.length * 3;
    const streakDays = 3 + (seed % 14);
    const pct = 62 + (seed % 34);

    const newFriend: FriendEntry = {
      id: `fr-${Date.now()}`,
      name: cleanName,
      handle: cleanCode,
      streakDays,
      weeklyConsistencyPct: pct,
      cheers: 1,
      avatarColor: AVATAR_COLORS[friends.length % AVATAR_COLORS.length],
    };

    setFriends((prev) => [newFriend, ...prev]);
    setFriendName('');
    setFriendCode('');
    setShowAddForm(false);
  };

  const handleCheer = (friendId: string) => {
    setFriends((prev) =>
      prev.map((f) =>
        f.id === friendId ? { ...f, cheers: f.cheers + 1 } : f,
      ),
    );
  };

  const handleRemoveFriend = (friendId: string) => {
    setFriends((prev) => prev.filter((f) => f.id !== friendId));
  };

  return (
    <SpotlightCard
      className="relative overflow-hidden p-4 sm:p-6"
      spotlightColor="rgba(245, 158, 11, 0.14)"
    >
      {/* Championship Trophy Cup Background Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -right-8 -top-8 h-56 w-56 rounded-full opacity-55 blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(251, 191, 36, 0.34) 0%, rgba(245, 158, 11, 0.06) 65%, transparent 100%)',
          }}
        />
        <svg
          viewBox="0 0 220 240"
          className="absolute -bottom-6 -right-4 h-56 w-52 text-amber-400/20 sm:h-64 sm:w-60"
          fill="currentColor"
        >
          {/* Cup Bowl */}
          <path d="M55 24h110v58c0 34-24.6 62-55 62S55 116 55 82V24z" />
          {/* Left Handle */}
          <path
            d="M55 38H33c-8 0-14 7-14 16v10c0 18 14 32 32 34v-14c-10-2-18-10-18-20V54c0-2 1.5-3 3-3h19V38z"
            opacity="0.85"
          />
          {/* Right Handle */}
          <path
            d="M165 38h22c8 0 14 7 14 16v10c0 18-14 32-32 34v-14c10-2 18-10 18-20V54c0-2-1.5-3-3-3h-19V38z"
            opacity="0.85"
          />
          {/* Stem & Pedestal */}
          <rect x="97" y="138" width="26" height="36" rx="4" />
          <path d="M72 174h76l10 22H62l10-22z" />
          <rect x="52" y="198" width="116" height="18" rx="6" />
          {/* Star emblem inside cup */}
          <path
            d="M110 48l6.5 13.5 14.8 2.1-10.7 10.4 2.5 14.7L110 81.8l-13.1 6.9 2.5-14.7-10.7-10.4 14.8-2.1L110 48z"
            fill="#ffffff"
            opacity="0.55"
          />
        </svg>
      </div>

      {/* Header */}
      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600 shadow-2xs">
              <Trophy className="h-4 w-4" />
            </span>
            <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
              Friends Streak Arena
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Connect with friends, compare maintained streaks, and compete for the Cup.
          </p>
        </div>

        <ReactBitsButton
          variant="secondary"
          size="sm"
          onClick={() => setShowAddForm((v) => !v)}
        >
          <UserPlus className="h-3.5 w-3.5 text-indigo-600" />
          <span>{showAddForm ? 'Close' : 'Connect Friend'}</span>
        </ReactBitsButton>
      </div>

      {/* Cup Competition Summary Banner */}
      <div className="relative z-10 mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/90 via-white/85 to-amber-50/75 p-3 backdrop-blur-xs">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700/80">
            Your Rank
          </div>
          <div className="mt-0.5 flex items-center gap-1 font-mono text-lg font-extrabold text-slate-900">
            <span>#{yourRank}</span>
            {yourRank === 1 && <Crown className="h-4 w-4 text-amber-500" />}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700/80">
            Your Streak
          </div>
          <div className="mt-0.5 font-mono text-lg font-extrabold text-amber-600">
            <CountUp to={userBestStreak} suffix="d" />
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700/80">
            Cup Leader
          </div>
          <div className="mt-0.5 truncate text-xs font-bold text-slate-900 sm:text-sm">
            {leader ? leader.name.replace(' (You)', '') : '—'}
          </div>
          <div className="font-mono text-[11px] font-semibold text-emerald-700">
            {leader ? `${leader.streakDays}d streak` : ''}
          </div>
        </div>
      </div>

      {/* Personal Invite Code Strip */}
      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-500">Your Friend Code:</span>
          <code className="rounded-md bg-slate-100 px-2 py-0.5 font-mono font-bold text-slate-800">
            {personalInviteCode}
          </code>
        </div>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-700">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Connect New Friend Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddFriend}
          className="relative z-10 mt-3 space-y-2.5 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-3.5"
        >
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-800">
            Add Friend to Streak Cup
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
              placeholder="Friend's name (e.g. Sam)"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 sm:text-sm"
              required
            />
            <input
              type="text"
              value={friendCode}
              onChange={(e) => setFriendCode(e.target.value)}
              placeholder="Code (optional, e.g. CAD-8291)"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <ReactBitsButton
              variant="secondary"
              size="sm"
              onClick={() => setShowAddForm(false)}
            >
              Cancel
            </ReactBitsButton>
            <ReactBitsButton type="submit" variant="primary" size="sm">
              <UserPlus className="h-3.5 w-3.5" />
              <span>Connect</span>
            </ReactBitsButton>
          </div>
        </form>
      )}

      {/* Streak Competition Leaderboard */}
      <div className="relative z-10 mt-4 space-y-2">
        {leaderboard.map((entry, idx) => {
          const rank = idx + 1;
          return (
            <div
              key={entry.id}
              className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 backdrop-blur-xs transition-all ${
                entry.isYou
                  ? 'border-indigo-300 bg-indigo-50/85 shadow-2xs'
                  : 'border-slate-200/80 bg-white/85 hover:border-amber-200'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {/* Rank Badge */}
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold ${
                    rank === 1
                      ? 'bg-amber-100 text-amber-700'
                      : rank === 2
                        ? 'bg-slate-200 text-slate-700'
                        : rank === 3
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {rank === 1 ? (
                    <Trophy className="h-3.5 w-3.5 text-amber-600" />
                  ) : rank <= 3 ? (
                    <Medal className="h-3.5 w-3.5" />
                  ) : (
                    `#${rank}`
                  )}
                </span>

                {/* Avatar */}
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: entry.avatarColor }}
                >
                  {entry.name.slice(0, 1).toUpperCase()}
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                      {entry.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-mono">{entry.weeklyConsistencyPct}% week</span>
                    <span>•</span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {entry.handle}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-xs font-bold text-amber-700">
                  <Flame className="h-3 w-3 fill-amber-500 text-amber-500" />
                  {entry.streakDays}d
                </span>

                {!entry.isYou && (
                  <>
                    <ClickSpark sparkColor="#f59e0b" sparkCount={7} sparkRadius={16}>
                      <button
                        type="button"
                        onClick={() => handleCheer(entry.id)}
                        title="Cheer friend's streak"
                        className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 cursor-pointer"
                      >
                        <Sparkles className="h-3 w-3 text-amber-500" />
                        <span className="font-mono">{entry.cheers}</span>
                      </button>
                    </ClickSpark>

                    <button
                      type="button"
                      onClick={() => handleRemoveFriend(entry.id)}
                      aria-label={`Remove ${entry.name}`}
                      title="Remove friend"
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </SpotlightCard>
  );
};
