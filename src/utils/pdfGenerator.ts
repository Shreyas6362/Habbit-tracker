import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Habit, WeekAnalysis } from '../types/habit';
import {
  MONTH_NAMES,
  getHabitDayCompletionCount,
  isHabitCompletedOnDay,
} from './dateUtils';

export interface MonthlyPdfOptions {
  year: number;
  monthIndex: number;
  habits: Habit[];
  weeks: WeekAnalysis[];
  includeOnlyCompleteWeeks?: boolean;
}

function getRatingLabel(pct: number): string {
  if (pct >= 85) return 'Excellent';
  if (pct >= 70) return 'Strong';
  if (pct >= 50) return 'Moderate';
  return 'Needs Focus';
}

export function generateMonthlyCompleteWeeksPdf({
  year,
  monthIndex,
  habits,
  weeks,
  includeOnlyCompleteWeeks = true,
}: MonthlyPdfOptions): string {
  const monthName = MONTH_NAMES[monthIndex];
  const reflectedWeeks = includeOnlyCompleteWeeks
    ? weeks.filter((w) => w.isCompleteWeek)
    : weeks;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(`Cadence — Monthly Complete-Week Report`, margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `${monthName} ${year}  •  ${reflectedWeeks.length} Complete Week${
      reflectedWeeks.length === 1 ? '' : 's'
    } Reflected  •  Generated ${new Date().toLocaleDateString()}`,
    margin,
    22,
  );

  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Reflects full Monday–Sunday complete weeks and daily checkpoint consistency.',
    margin,
    28,
  );

  let cursorY = 42;

  // Compute Monthly Summary KPIs across reflected complete weeks
  const totalCheckpointsDone = reflectedWeeks.reduce(
    (sum, w) => sum + w.completedCheckpoints,
    0,
  );
  const totalCheckpointsPossible = reflectedWeeks.reduce(
    (sum, w) => sum + w.totalCheckpoints,
    0,
  );
  const monthlyConsistencyPct =
    totalCheckpointsPossible > 0
      ? Math.round((totalCheckpointsDone / totalCheckpointsPossible) * 100)
      : 0;

  const bestWeek =
    reflectedWeeks.length > 0
      ? [...reflectedWeeks].sort(
          (a, b) => b.fullWeekConsistencyPct - a.fullWeekConsistencyPct,
        )[0]
      : null;

  // Summary Cards Row (4 boxes)
  const cardGap = 4;
  const cardW = (contentWidth - cardGap * 3) / 4;
  const kpis = [
    {
      label: 'MONTHLY CONSISTENCY',
      value: `${monthlyConsistencyPct}%`,
      sub: getRatingLabel(monthlyConsistencyPct),
    },
    {
      label: 'COMPLETE WEEKS',
      value: `${reflectedWeeks.length}`,
      sub: `of ${weeks.length} month weeks`,
    },
    {
      label: 'CHECKPOINTS DONE',
      value: `${totalCheckpointsDone}`,
      sub: `of ${totalCheckpointsPossible} target`,
    },
    {
      label: 'BEST WEEK',
      value: bestWeek ? `Week ${bestWeek.weekNumber}` : 'N/A',
      sub: bestWeek ? `${bestWeek.fullWeekConsistencyPct}% consistency` : 'No complete week',
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (cardW + cardGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, cursorY, cardW, 20, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, x + 3, cursorY + 5.5);

    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(kpi.value, x + 3, cursorY + 12.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(kpi.sub, x + 3, cursorY + 17.5);
  });

  cursorY += 28;

  if (reflectedWeeks.length === 0) {
    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(253, 230, 138);
    doc.roundedRect(margin, cursorY, contentWidth, 18, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(146, 64, 14);
    doc.text('No complete 7-day weeks have finished in this month yet.', margin + 5, cursorY + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(
      'Select a completed month or wait until Sunday finishes for complete-week data to reflect.',
      margin + 5,
      cursorY + 13.5,
    );
    const filename = `cadence-habit-report-${monthName.toLowerCase()}-${year}.pdf`;
    doc.save(filename);
    return filename;
  }

  // Vector Bar Chart: Consistency per Complete Week
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Complete-Week Consistency Graph', margin, cursorY);
  cursorY += 4;

  const chartBoxH = 42;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, cursorY, contentWidth, chartBoxH, 2, 2, 'FD');

  const plotLeft = margin + 14;
  const plotRight = margin + contentWidth - 6;
  const plotTop = cursorY + 7;
  const plotBottom = cursorY + chartBoxH - 10;
  const plotH = plotBottom - plotTop;
  const plotW = plotRight - plotLeft;

  // Grid lines
  [0, 50, 100].forEach((pct) => {
    const gy = plotBottom - (pct / 100) * plotH;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(plotLeft, gy, plotRight, gy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(`${pct}%`, plotLeft - 2, gy + 1, { align: 'right' });
  });

  const barSlotW = plotW / reflectedWeeks.length;
  const barW = Math.min(20, barSlotW * 0.48);

  reflectedWeeks.forEach((w, idx) => {
    const pct = w.fullWeekConsistencyPct;
    const bh = Math.max(1.5, (pct / 100) * plotH);
    const bx = plotLeft + idx * barSlotW + (barSlotW - barW) / 2;
    const by = plotBottom - bh;

    if (pct >= 80) {
      doc.setFillColor(16, 185, 129); // emerald-500
    } else if (pct >= 55) {
      doc.setFillColor(79, 70, 229); // indigo-600
    } else {
      doc.setFillColor(245, 158, 11); // amber-500
    }
    doc.roundedRect(bx, by, barW, bh, 1, 1, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`${pct}%`, bx + barW / 2, by - 1.5, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text(`Wk ${w.weekNumber} (${w.label})`, bx + barW / 2, plotBottom + 5, {
      align: 'center',
    });
  });

  cursorY += chartBoxH + 8;

  // Table 1: Complete Weeks Breakdown
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Complete Weeks Summary', margin, cursorY);
  cursorY += 3;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    head: [['Week', 'Date Range (Mon–Sun)', 'Status', 'Checkpoints', 'Consistency', 'Rating']],
    body: reflectedWeeks.map((w) => [
      `Week ${w.weekNumber}`,
      w.label,
      'Complete (7/7 days)',
      `${w.completedCheckpoints} / ${w.totalCheckpoints}`,
      `${w.fullWeekConsistencyPct}%`,
      getRatingLabel(w.fullWeekConsistencyPct),
    ]),
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  // Table 2: Per-Habit Consistency across Complete Weeks
  const afterTable1Y =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? cursorY + 40;
  let nextY = afterTable1Y + 8;

  if (nextY > 240) {
    doc.addPage();
    nextY = 18;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Habit Consistency Across Complete Weeks', margin, nextY);
  nextY += 3;

  const habitHeaders = [
    'Habit',
    'Category',
    ...reflectedWeeks.map((w) => `Wk ${w.weekNumber}`),
    'Month Avg',
  ];

  const habitRows = habits.map((h) => {
    const weekPcts = reflectedWeeks.map((w) => {
      const found = w.habitBreakdowns.find((b) => b.habitId === h.id);
      return found ? `${found.consistencyPct}%` : '0%';
    });
    const avg =
      reflectedWeeks.length > 0
        ? Math.round(
            reflectedWeeks.reduce((acc, w) => {
              const found = w.habitBreakdowns.find((b) => b.habitId === h.id);
              return acc + (found ? found.consistencyPct : 0);
            }, 0) / reflectedWeeks.length,
          )
        : 0;
    return [h.name, h.category, ...weekPcts, `${avg}%`];
  });

  autoTable(doc, {
    startY: nextY,
    margin: { left: margin, right: margin },
    head: [habitHeaders],
    body: habitRows.length > 0 ? habitRows : [['No active habits', '-', ...reflectedWeeks.map(() => '-'), '-']],
    theme: 'grid',
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  // Table 3: Daily Checkpoint Log per Complete Week
  const afterTable2Y =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? nextY + 40;
  let logY = afterTable2Y + 8;

  if (logY > 235) {
    doc.addPage();
    logY = 18;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Complete-Week Daily Checkpoint Reflection', margin, logY);
  logY += 3;

  const dailyRows: string[][] = [];
  reflectedWeeks.forEach((w) => {
    w.days.forEach((day) => {
      const fullHabits = habits.filter((h) => isHabitCompletedOnDay(h, day.dateKey)).length;
      const doneCp = habits.reduce(
        (sum, h) => sum + getHabitDayCompletionCount(h, day.dateKey),
        0,
      );
      const totalCp = habits.reduce((sum, h) => sum + h.checkpoints.length, 0);
      dailyRows.push([
        `Week ${w.weekNumber}`,
        `${day.dayShort} (${day.dayLabel})`,
        `${doneCp} / ${totalCp}`,
        `${fullHabits} / ${habits.length} habits`,
        `${day.consistencyPct}%`,
      ]);
    });
  });

  autoTable(doc, {
    startY: logY,
    margin: { left: margin, right: margin },
    head: [['Week', 'Day', 'Checkpoints', 'Full Habits Done', 'Consistency']],
    body: dailyRows,
    theme: 'striped',
    headStyles: {
      fillColor: [51, 65, 85],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
    },
  });

  // Table 4: Logged Missed Reasons (when unable to complete by end of day)
  const reasonRows: string[][] = [];
  reflectedWeeks.forEach((w) => {
    w.days.forEach((day) => {
      habits.forEach((h) => {
        const reason = h.missedReasons?.[day.dateKey];
        if (reason) {
          reasonRows.push([
            `Week ${w.weekNumber}`,
            `${day.dayShort} (${day.dayLabel})`,
            h.name,
            reason,
          ]);
        }
      });
    });
  });

  if (reasonRows.length > 0) {
    const afterLogY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? logY + 40;
    let reasonY = afterLogY + 8;
    if (reasonY > 235) {
      doc.addPage();
      reasonY = 18;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Logged Reasons (Unable to Complete)', margin, reasonY);
    reasonY += 3;

    autoTable(doc, {
      startY: reasonY,
      margin: { left: margin, right: margin },
      head: [['Week', 'Date', 'Habit', 'Reason Logged']],
      body: reasonRows,
      theme: 'grid',
      headStyles: {
        fillColor: [180, 83, 9],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [30, 41, 59],
      },
    });
  }

  const filename = `cadence-complete-weeks-${monthName.toLowerCase()}-${year}.pdf`;
  doc.save(filename);
  return filename;
}
