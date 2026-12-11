import React, { useMemo, useState } from 'react';
import {
  FileDown,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  FileCheck2,
} from 'lucide-react';
import type { Habit } from '../types/habit';
import {
  MONTH_NAMES,
  getMonthWeeks,
  getTodayKey,
  isMonthCompleted,
} from '../utils/dateUtils';
import { generateMonthlyCompleteWeeksPdf } from '../utils/pdfGenerator';
import { SpotlightCard } from './reactbits/SpotlightCard';
import { ReactBitsButton } from './reactbits/ReactBitsButton';
import { CountUp } from './reactbits/CountUp';

interface MonthlyPdfReportProps {
  habits: Habit[];
}

export const MonthlyPdfReport: React.FC<MonthlyPdfReportProps> = ({ habits }) => {
  const todayKey = getTodayKey();
  const [initialDate] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const [selectedYear, setSelectedYear] = useState<number>(initialDate.year);
  const [selectedMonth, setSelectedMonth] = useState<number>(initialDate.month);
  const [lastExported, setLastExported] = useState<string | null>(null);

  const monthWeeks = useMemo(
    () => getMonthWeeks(habits, selectedYear, selectedMonth, todayKey),
    [habits, selectedYear, selectedMonth, todayKey],
  );

  const completeWeeks = useMemo(
    () => monthWeeks.filter((w) => w.isCompleteWeek),
    [monthWeeks],
  );

  const monthDone = isMonthCompleted(selectedYear, selectedMonth, todayKey);

  // Also check previous month so after a month finishes, its Complete-Week PDF reflects prominently
  const prevMonthDate = new Date(initialDate.year, initialDate.month - 1, 1);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonthIdx = prevMonthDate.getMonth();
  const isViewingPrevMonth =
    selectedYear === prevYear && selectedMonth === prevMonthIdx;

  const monthlyConsistency = useMemo(() => {
    if (completeWeeks.length === 0) return 0;
    const done = completeWeeks.reduce((s, w) => s + w.completedCheckpoints, 0);
    const total = completeWeeks.reduce((s, w) => s + w.totalCheckpoints, 0);
    return total > 0 ? Math.round((done / total) * 100) : 0;
  }, [completeWeeks]);

  const stepMonth = (delta: number) => {
    const d = new Date(selectedYear, selectedMonth + delta, 1);
    setSelectedYear(d.getFullYear());
    setSelectedMonth(d.getMonth());
  };

  const handleDownloadPdf = () => {
    const filename = generateMonthlyCompleteWeeksPdf({
      year: selectedYear,
      monthIndex: selectedMonth,
      habits,
      weeks: monthWeeks,
      includeOnlyCompleteWeeks: true,
    });
    setLastExported(filename);
  };

  return (
    <SpotlightCard className="p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FileCheck2 className="h-4 w-4" />
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Monthly Complete-Week PDF
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            After each month, every complete Monday–Sunday week reflects in your downloadable PDF report.
          </p>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-1.5 self-start">
          <ReactBitsButton
            variant="secondary"
            size="sm"
            onClick={() => stepMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </ReactBitsButton>
          <span className="min-w-[126px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-center text-xs font-bold text-slate-800">
            {MONTH_NAMES[selectedMonth]} {selectedYear}
          </span>
          <ReactBitsButton
            variant="secondary"
            size="sm"
            onClick={() => stepMonth(1)}
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </ReactBitsButton>
        </div>
      </div>

      {/* Month Completed Reflection Banner */}
      {!isViewingPrevMonth && (
        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-indigo-900">
            <Sparkles className="h-4 w-4 shrink-0 text-indigo-600" />
            <span>
              <strong>{MONTH_NAMES[prevMonthIdx]} {prevYear}</strong> has ended — its complete weeks are ready for PDF reflection.
            </span>
          </div>
          <ReactBitsButton
            variant="secondary"
            size="sm"
            onClick={() => {
              setSelectedYear(prevYear);
              setSelectedMonth(prevMonthIdx);
            }}
          >
            View {MONTH_NAMES[prevMonthIdx].slice(0, 3)} Report
          </ReactBitsButton>
        </div>
      )}

      {/* Summary Strip */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Month Status
          </div>
          <div className="mt-1 text-xs font-bold text-slate-900 sm:text-sm">
            {monthDone ? 'Completed' : 'In Progress'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Complete Weeks
          </div>
          <div className="mt-1 font-mono text-base font-bold text-slate-900 sm:text-lg">
            {completeWeeks.length}
            <span className="text-xs font-normal text-slate-400">
              /{monthWeeks.length}
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Reflected Score
          </div>
          <div className="mt-1 font-mono text-base font-bold text-emerald-600 sm:text-lg">
            <CountUp to={monthlyConsistency} suffix="%" />
          </div>
        </div>
      </div>

      {/* Complete Weeks Reflection Preview List */}
      <div className="mt-4 space-y-2">
        {monthWeeks.map((week) => (
          <div
            key={week.startDateKey}
            className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
              week.isCompleteWeek
                ? 'border-slate-200 bg-white'
                : 'border-dashed border-slate-200 bg-slate-50/60 opacity-75'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900 sm:text-sm">
                  Week {week.weekNumber}
                </span>
                <span className="text-xs text-slate-500">{week.label}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                {week.isCompleteWeek ? (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Complete week · Reflected in PDF
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                    <Clock className="h-3 w-3" />
                    Week in progress (reflects after Sunday)
                  </span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <div className="hidden w-20 overflow-hidden rounded-full bg-slate-100 h-2 sm:block">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${week.fullWeekConsistencyPct}%` }}
                />
              </div>
              <span className="min-w-[42px] text-right font-mono text-xs font-bold text-slate-900 sm:text-sm">
                {week.fullWeekConsistencyPct}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Download PDF CTA */}
      <div className="mt-5 flex flex-col gap-2">
        <ReactBitsButton
          variant="star"
          fullWidth
          onClick={handleDownloadPdf}
          disabled={completeWeeks.length === 0}
        >
          <FileDown className="h-4 w-4" />
          <span>
            Download {MONTH_NAMES[selectedMonth]} Complete-Week PDF ({completeWeeks.length}{' '}
            {completeWeeks.length === 1 ? 'Week' : 'Weeks'})
          </span>
        </ReactBitsButton>

        {lastExported && (
          <p className="text-center text-xs font-medium text-emerald-700">
            Exported <span className="font-mono">{lastExported}</span>
          </p>
        )}
      </div>
    </SpotlightCard>
  );
};
