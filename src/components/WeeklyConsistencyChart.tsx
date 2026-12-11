import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  CheckCircle2,
  Calendar,
  Award,
} from 'lucide-react';
import type { WeekAnalysis } from '../types/habit';
import { SpotlightCard } from './reactbits/SpotlightCard';
import { CountUp } from './reactbits/CountUp';
import { ReactBitsButton } from './reactbits/ReactBitsButton';

interface WeeklyConsistencyChartProps {
  analysis: WeekAnalysis;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onCurrentWeek: () => void;
  isCurrentWeek: boolean;
}

function getConsistencyMeta(pct: number): {
  label: string;
  badgeClass: string;
  barColor: string;
} {
  if (pct >= 85) {
    return {
      label: 'High Consistency',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      barColor: '#10b981',
    };
  }
  if (pct >= 65) {
    return {
      label: 'Steady Rhythm',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      barColor: '#6366f1',
    };
  }
  if (pct >= 40) {
    return {
      label: 'Building Momentum',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      barColor: '#f59e0b',
    };
  }
  return {
    label: 'Needs Focus',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    barColor: '#94a3b8',
  };
}

export const WeeklyConsistencyChart: React.FC<WeeklyConsistencyChartProps> = ({
  analysis,
  onPrevWeek,
  onNextWeek,
  onCurrentWeek,
  isCurrentWeek,
}) => {
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(() => {
    const todayIdx = analysis.days.findIndex((d) => d.isToday);
    return todayIdx >= 0 ? todayIdx : 6;
  });

  const meta = getConsistencyMeta(analysis.overallConsistencyPct);
  const activeDay = analysis.days[selectedDayIdx] ?? analysis.days[0];

  // SVG Chart dimensions (responsive viewBox)
  const svgW = 640;
  const svgH = 220;
  const padL = 38;
  const padR = 18;
  const padT = 22;
  const padB = 38;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const colW = plotW / 7;

  // Compute polyline coordinates for consistency trend across non-future days
  const pointCoords = analysis.days.map((day, idx) => {
    const cx = padL + colW * idx + colW / 2;
    const cy = padT + plotH - (day.consistencyPct / 100) * plotH;
    return { cx, cy, day };
  });

  const activePoints = pointCoords.filter((p) => !p.day.isFuture);
  const linePath =
    activePoints.length > 1
      ? activePoints
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.cy.toFixed(1)}`)
          .join(' ')
      : '';

  const areaPath =
    activePoints.length > 1
      ? `${linePath} L ${activePoints[activePoints.length - 1].cx.toFixed(1)} ${(
          padT + plotH
        ).toFixed(1)} L ${activePoints[0].cx.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const avgY = padT + plotH - (analysis.overallConsistencyPct / 100) * plotH;

  return (
    <SpotlightCard className="p-4 sm:p-6">
      {/* Header & Week Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <TrendingUp className="h-4 w-4" />
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Weekly Consistency Analysis
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Measures how consistently daily checkpoints were completed across the week.
          </p>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <ReactBitsButton
            variant="secondary"
            size="sm"
            onClick={onPrevWeek}
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </ReactBitsButton>
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{analysis.label}</span>
          </div>
          <ReactBitsButton
            variant="secondary"
            size="sm"
            onClick={onNextWeek}
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </ReactBitsButton>
          {!isCurrentWeek && (
            <ReactBitsButton variant="ghost" size="sm" onClick={onCurrentWeek}>
              Today
            </ReactBitsButton>
          )}
        </div>
      </div>

      {/* Consistency KPI Strip */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Week Consistency
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-slate-900">
              <CountUp to={analysis.overallConsistencyPct} suffix="%" />
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Checkpoints Done
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
            <CountUp to={analysis.completedCheckpoints} />
            <span className="text-sm font-medium text-slate-400">
              /{analysis.totalCheckpoints}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Week Status
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            {analysis.isCompleteWeek ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Complete Week
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 border border-indigo-200">
                In Progress
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Selected Day
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-sm font-bold text-slate-800">
              {activeDay.dayShort}, {activeDay.dayLabel}
            </span>
            <span className="font-mono text-sm font-bold text-indigo-600">
              {activeDay.isFuture ? '—' : `${activeDay.consistencyPct}%`}
            </span>
          </div>
          <div className="text-[11px] text-slate-500">
            {activeDay.isFuture
              ? 'Upcoming day'
              : `${activeDay.completedCheckpoints}/${activeDay.totalCheckpoints} checkpoints`}
          </div>
        </div>
      </div>

      {/* Main SVG Consistency Graph */}
      <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/40 p-2 sm:p-4">
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-52 w-full min-w-[320px] select-none sm:h-60"
            role="img"
            aria-label="Weekly consistency bar and trend graph"
          >
            <defs>
              <linearGradient id="consistencyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines */}
            {[0, 25, 50, 75, 100].map((tick) => {
              const y = padT + plotH - (tick / 100) * plotH;
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={svgW - padR}
                    y1={y}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray={tick === 0 ? undefined : '4 4'}
                    strokeWidth={1}
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-400 font-mono text-[10px]"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}

            {/* Average Consistency Dashed Target Line */}
            {analysis.overallConsistencyPct > 0 && (
              <g>
                <line
                  x1={padL}
                  x2={svgW - padR}
                  y1={avgY}
                  y2={avgY}
                  stroke="#10b981"
                  strokeWidth={1.5}
                  strokeDasharray="6 4"
                  opacity={0.75}
                />
                <text
                  x={svgW - padR - 2}
                  y={Math.max(padT + 10, avgY - 5)}
                  textAnchor="end"
                  className="fill-emerald-700 font-mono text-[10px] font-semibold"
                >
                  Avg {analysis.overallConsistencyPct}%
                </text>
              </g>
            )}

            {/* Area Fill */}
            {areaPath && <path d={areaPath} fill="url(#consistencyAreaGrad)" />}

            {/* Bars + Interactive Day Columns */}
            {pointCoords.map(({ cx, cy, day }, idx) => {
              const barW = Math.min(34, colW * 0.48);
              const barH = Math.max(4, (day.consistencyPct / 100) * plotH);
              const barX = cx - barW / 2;
              const barY = padT + plotH - barH;
              const isSelected = idx === selectedDayIdx;
              const barFill = day.isFuture
                ? '#e2e8f0'
                : day.consistencyPct >= 85
                  ? '#10b981'
                  : day.consistencyPct >= 50
                    ? '#6366f1'
                    : '#f59e0b';

              return (
                <g
                  key={day.dateKey}
                  className="cursor-pointer"
                  onClick={() => setSelectedDayIdx(idx)}
                  onMouseEnter={() => setSelectedDayIdx(idx)}
                >
                  {/* Hover/Selected highlight pill */}
                  {isSelected && (
                    <rect
                      x={cx - colW * 0.42}
                      y={padT - 6}
                      width={colW * 0.84}
                      height={plotH + 34}
                      rx={10}
                      fill="#eef2ff"
                      opacity={0.7}
                    />
                  )}

                  {/* Bar */}
                  <rect
                    x={barX}
                    y={day.isFuture ? padT + plotH - 4 : barY}
                    width={barW}
                    height={day.isFuture ? 4 : barH}
                    rx={6}
                    fill={barFill}
                    opacity={isSelected ? 1 : day.isFuture ? 0.5 : 0.78}
                    className="transition-all duration-300"
                  />

                  {/* Value label above bar */}
                  {!day.isFuture && (
                    <text
                      x={cx}
                      y={Math.max(padT + 9, barY - 6)}
                      textAnchor="middle"
                      className={`font-mono text-[10px] font-semibold ${
                        isSelected ? 'fill-slate-900' : 'fill-slate-500'
                      }`}
                    >
                      {day.consistencyPct}%
                    </text>
                  )}

                  {/* Point dot */}
                  {!day.isFuture && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 5 : 3.5}
                      fill="#ffffff"
                      stroke={barFill}
                      strokeWidth={2.5}
                    />
                  )}

                  {/* X-axis day label */}
                  <text
                    x={cx}
                    y={padT + plotH + 17}
                    textAnchor="middle"
                    className={`text-[11px] font-semibold ${
                      day.isToday
                        ? 'fill-indigo-600'
                        : isSelected
                          ? 'fill-slate-900'
                          : 'fill-slate-500'
                    }`}
                  >
                    {day.dayShort}
                  </text>
                  {day.isToday && (
                    <text
                      x={cx}
                      y={padT + plotH + 29}
                      textAnchor="middle"
                      className="fill-indigo-500 text-[9px] font-bold uppercase"
                    >
                      Today
                    </text>
                  )}
                </g>
              );
            })}

            {/* Consistency Trend Line */}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#4f46e5"
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none"
              />
            )}
          </svg>
        </div>
      </div>

      {/* Per-Habit Consistency Breakdown for Selected Week */}
      <div className="mt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Award className="h-3.5 w-3.5 text-indigo-500" />
            <span>Habit-by-Habit Consistency ({analysis.label})</span>
          </div>
          <span className="text-xs text-slate-400">
            {analysis.habitBreakdowns.length} habit
            {analysis.habitBreakdowns.length === 1 ? '' : 's'}
          </span>
        </div>

        {analysis.habitBreakdowns.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            Add a habit to track weekly consistency breakdown.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {analysis.habitBreakdowns.map((item) => (
              <div
                key={item.habitId}
                className="rounded-xl border border-slate-200/80 bg-white p-3 transition-colors hover:border-slate-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-sm font-semibold text-slate-800">
                      {item.habitName}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-bold text-slate-900">
                    {item.consistencyPct}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.consistencyPct}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    {item.completedCheckpoints}/{item.totalCheckpoints} checkpoints
                  </span>
                  <span>{item.daysCompletedFully}/7 full days</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </SpotlightCard>
  );
};
