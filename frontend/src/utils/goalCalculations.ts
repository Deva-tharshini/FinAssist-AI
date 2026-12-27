import type { ClientGoal } from '../types/clients';

/*
 * Pure financial goal calculation helpers.
 * Calculations are simple linear projections and explicitly exclude
 * investment returns, inflation, taxes, and fees.
 */

export interface GoalMetrics {
  progressPercent: number;
  progressBarPercent: number;
  remainingAmountInr: number;
  monthsRemaining: number | null;
  monthlySavingsRequiredInr: number | null;
  isPastTarget: boolean;
  isComplete: boolean;
}

export function calculateGoalMetrics(
  goal: Pick<ClientGoal, 'targetAmountInr' | 'currentAmountInr' | 'targetDateIso'>,
  referenceDate: Date = new Date(),
): GoalMetrics {
  const target = Math.max(0, goal.targetAmountInr);
  const current = Math.max(0, goal.currentAmountInr);

  const rawProgress = target > 0 ? (current / target) * 100 : 0;
  const progressPercent = Math.round(rawProgress * 10) / 10;
  const progressBarPercent = Math.min(100, Math.max(0, rawProgress));
  const remainingAmountInr = Math.max(0, target - current);
  const isComplete = target > 0 && remainingAmountInr === 0;

  let monthsRemaining: number | null = null;
  let isPastTarget = false;
  let monthlySavingsRequiredInr: number | null = null;

  const targetMatch = goal.targetDateIso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (targetMatch) {
    const targetYear = Number(targetMatch[1]);
    const targetMonth = Number(targetMatch[2]) - 1;
    const targetDay = Number(targetMatch[3]);
    const targetDate = new Date(targetYear, targetMonth, targetDay);

    if (!Number.isNaN(targetDate.getTime())) {
      const monthDiff =
        (targetYear - referenceDate.getFullYear()) * 12 +
        (targetMonth - referenceDate.getMonth());
      const dayAdjusted =
        targetDay < referenceDate.getDate() ? monthDiff - 1 : monthDiff;

      if (dayAdjusted < 0) {
        isPastTarget = true;
        monthsRemaining = 0;
      } else {
        monthsRemaining = Math.max(1, dayAdjusted);
        if (remainingAmountInr > 0) {
          monthlySavingsRequiredInr = Math.ceil(remainingAmountInr / monthsRemaining);
        } else {
          monthlySavingsRequiredInr = 0;
        }
      }
    }
  }

  return {
    progressPercent,
    progressBarPercent,
    remainingAmountInr,
    monthsRemaining,
    monthlySavingsRequiredInr,
    isPastTarget,
    isComplete,
  };
}

export function formatGoalTargetDate(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return isoDate;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
