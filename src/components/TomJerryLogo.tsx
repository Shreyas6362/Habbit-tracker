import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ShinyText } from './reactbits/ShinyText';

interface TomJerryLogoProps {
  /** Incrementing counter triggered whenever user completes a habit */
  celebrationTrigger: number;
  subtitle: React.ReactNode;
}

const TOM_QUIPS = [
  'Purr-fect habit!',
  'Teamwork! 🐾',
  'Keep that streak!',
  'High-five, Jerry!',
];

const JERRY_QUIPS = [
  'Made it to Tommy!',
  'Streak locked in! 🧀',
  'Sprint complete!',
  'Unstoppable duo!',
];

/**
 * Interactive Web Logo featuring Cartoon Tommy perched on the logo badge.
 * When a habit is completed (`celebrationTrigger` increments), Jerry runs across
 * from the right toward Tommy and both sit side-by-side on top of the logo.
 */
export const TomJerryLogo: React.FC<TomJerryLogoProps> = ({
  celebrationTrigger,
  subtitle,
}) => {
  const [phase, setPhase] = useState<'idle' | 'running' | 'together'>('idle');
  const [quip, setQuip] = useState<string | null>(null);
  const [earWiggle, setEarWiggle] = useState(false);

  useEffect(() => {
    if (celebrationTrigger === 0) return;

    const startTimer = setTimeout(() => {
      setPhase('running');
      setQuip('Jerry sprinting to Tommy!');
    }, 10);

    const arriveTimer = setTimeout(() => {
      setPhase('together');
      setEarWiggle(true);
      setQuip(JERRY_QUIPS[celebrationTrigger % JERRY_QUIPS.length]);
    }, 960);

    const hideQuipTimer = setTimeout(() => {
      setQuip(null);
      setEarWiggle(false);
    }, 3400);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(arriveTimer);
      clearTimeout(hideQuipTimer);
    };
  }, [celebrationTrigger]);

  const handleInteractiveClick = () => {
    setEarWiggle(true);
    if (phase === 'idle') {
      setPhase('running');
      setQuip('Jerry dashing over!');
      setTimeout(() => {
        setPhase('together');
        setQuip('Tom & Jerry ready!');
      }, 950);
    } else {
      const nextQuip = TOM_QUIPS[Math.floor(Math.random() * TOM_QUIPS.length)];
      setQuip(nextQuip);
    }
    setTimeout(() => {
      setEarWiggle(false);
      setQuip(null);
    }, 2400);
  };

  return (
    <div className="relative flex items-center gap-2.5 sm:gap-3">
      {/* Interactive Logo Container with Tom & Jerry sitting on top */}
      <button
        type="button"
        onClick={handleInteractiveClick}
        title="Click Tommy & Jerry to interact!"
        aria-label="Cadence logo with interactive Tommy and Jerry"
        className="group relative mt-3 flex h-10 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition-transform hover:scale-105 active:scale-95 cursor-pointer"
      >
        <CheckCircle2 className="h-5 w-5 text-emerald-400" />

        {/* TOMMY (Cartoon Cat) sitting on top-left of the logo */}
        <svg
          viewBox="0 0 44 36"
          className={`pointer-events-none absolute -top-5 -left-1 h-7 w-9 drop-shadow-xs transition-transform duration-300 ${
            earWiggle ? '-translate-y-0.5 scale-110' : 'group-hover:-translate-y-0.5'
          }`}
          aria-hidden="true"
        >
          {/* Tail curling behind */}
          <path
            d="M 8 28 Q 2 22 5 16"
            fill="none"
            stroke="#475569"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Sitting body */}
          <ellipse cx="18" cy="27" rx="9" ry="7" fill="#64748b" />
          <ellipse cx="19" cy="28" rx="5.5" ry="5" fill="#f1f5f9" />
          {/* Paws resting on logo edge */}
          <ellipse cx="14" cy="33" rx="3" ry="1.8" fill="#f8fafc" />
          <ellipse cx="22" cy="33" rx="3" ry="1.8" fill="#f8fafc" />
          {/* Cat Ears */}
          <polygon points="10,14 12,3 17,11" fill="#64748b" />
          <polygon points="11.5,12 12.8,5.5 16,10.5" fill="#fda4af" />
          <polygon points="20,11 25,3 27,14" fill="#64748b" />
          <polygon points="21,10.5 24.2,5.5 25.5,12" fill="#fda4af" />
          {/* Head */}
          <circle cx="18.5" cy="15.5" r="8" fill="#64748b" />
          {/* Cheek/muzzle patch */}
          <ellipse cx="18.5" cy="18" rx="5.5" ry="3.8" fill="#f8fafc" />
          {/* Eyes */}
          <ellipse cx="15.5" cy="14.2" rx="1.7" ry="2" fill="#fef08a" />
          <ellipse cx="21.5" cy="14.2" rx="1.7" ry="2" fill="#fef08a" />
          <circle cx="15.8" cy="14.4" r="0.9" fill="#0f172a" />
          <circle cx="21.8" cy="14.4" r="0.9" fill="#0f172a" />
          {/* Nose & happy smile */}
          <polygon points="17.5,16.5 19.5,16.5 18.5,17.8" fill="#fb7185" />
          <path
            d={
              phase === 'together'
                ? 'M 16 19 Q 18.5 21 21 19'
                : 'M 16.5 19.2 Q 18.5 20.2 20.5 19.2'
            }
            fill="none"
            stroke="#334155"
            strokeWidth="1"
            strokeLinecap="round"
          />
          {/* Whiskers */}
          <line x1="9.5" y1="16.5" x2="13.5" y2="17" stroke="#cbd5e1" strokeWidth="0.8" />
          <line x1="9.5" y1="18.5" x2="13.5" y2="18.2" stroke="#cbd5e1" strokeWidth="0.8" />
          <line x1="23.5" y1="17" x2="27.5" y2="16.5" stroke="#cbd5e1" strokeWidth="0.8" />
          <line x1="23.5" y1="18.2" x2="27.5" y2="18.5" stroke="#cbd5e1" strokeWidth="0.8" />
        </svg>

        {/* JERRY (Cartoon Mouse): waits on right side, runs to Tommy on completion, sits beside Tommy! */}
        <div
          data-testid="jerry-character"
          data-phase={phase}
          className="pointer-events-none absolute -top-4 left-0 z-20 transition-all ease-out"
          style={{
            transform:
              phase === 'together'
                ? 'translate(23px, -1px) scale(1)'
                : phase === 'running'
                  ? 'translate(24px, -4px) scale(1.08)'
                  : 'translate(104px, -8px) scale(0.9)',
            opacity: phase === 'idle' ? 0.8 : 1,
            transitionDuration: phase === 'running' ? '900ms' : '350ms',
          }}
        >
          <svg
            viewBox="0 0 32 30"
            className={`h-6 w-6 drop-shadow-xs ${
              phase === 'running' ? 'animate-bounce' : ''
            }`}
            aria-hidden="true"
          >
            {/* Mouse Tail */}
            <path
              d="M 22 23 Q 29 21 28 15"
              fill="none"
              stroke="#f472b6"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Big Round Mouse Ears */}
            <circle cx="9.5" cy="9" r="5" fill="#92400e" />
            <circle cx="9.5" cy="9" r="3" fill="#fbcfe8" />
            <circle cx="20.5" cy="9" r="5" fill="#92400e" />
            <circle cx="20.5" cy="9" r="3" fill="#fbcfe8" />
            {/* Sitting Body */}
            <ellipse cx="15" cy="22" rx="6.5" ry="5.5" fill="#b45309" />
            <ellipse cx="14.5" cy="22.8" rx="4" ry="4" fill="#fde68a" />
            {/* Running or Sitting Feet */}
            {phase === 'running' ? (
              <>
                <ellipse cx="10" cy="27.5" rx="2.5" ry="1.3" fill="#fbbf24" transform="rotate(-18 10 27.5)" />
                <ellipse cx="19" cy="26.5" rx="2.5" ry="1.3" fill="#fbbf24" transform="rotate(18 19 26.5)" />
              </>
            ) : (
              <>
                <ellipse cx="11.5" cy="27.2" rx="2.2" ry="1.3" fill="#fbbf24" />
                <ellipse cx="18" cy="27.2" rx="2.2" ry="1.3" fill="#fbbf24" />
              </>
            )}
            {/* Head */}
            <circle cx="15" cy="14" r="6" fill="#b45309" />
            <ellipse cx="14.5" cy="16" rx="4" ry="2.8" fill="#fef3c7" />
            {/* Eyes */}
            <circle cx="12.5" cy="13" r="1.2" fill="#0f172a" />
            <circle cx="16.8" cy="13" r="1.2" fill="#0f172a" />
            <circle cx="12.2" cy="12.6" r="0.4" fill="#ffffff" />
            <circle cx="16.5" cy="12.6" r="0.4" fill="#ffffff" />
            {/* Cute Pink Nose & Happy Grin */}
            <circle cx="14.6" cy="15.3" r="1.1" fill="#ec4899" />
            <path
              d="M 12.8 16.8 Q 14.6 18.4 16.4 16.8"
              fill="none"
              stroke="#78350f"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Heart/Sparkle Badge when Tom & Jerry sit together on the logo */}
        {phase === 'together' && (
          <span
            className="pointer-events-none absolute -top-6 left-4 text-[11px] animate-pulse"
            aria-hidden="true"
          >
            ✨
          </span>
        )}

        {/* Interactive Speech Bubble (positioned below logo so it stays inside the viewport) */}
        {quip && (
          <span className="pointer-events-none absolute top-full left-0 z-40 mt-1.5 whitespace-nowrap rounded-xl border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 shadow-lg">
            {quip}
          </span>
        )}
      </button>

      {/* Brand Wordmark + Subtitle */}
      <div>
        <div className="flex items-center gap-2">
          <ShinyText
            text="Cadence"
            className="font-display text-lg font-extrabold tracking-tight sm:text-xl"
          />
          <span className="hidden rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 sm:inline-block">
            {phase === 'together' ? 'Tom & Jerry Synced' : 'Habit Tracker'}
          </span>
        </div>
        {subtitle}
      </div>
    </div>
  );
};
