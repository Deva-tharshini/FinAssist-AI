import type { FollowUpItem, PriorityLevel } from '../types/domain';
import type { FollowUpTask } from '../types/followUps';

/*
 * Single consolidated deterministic task priority calculator.
 * Uses LOCAL calendar-date comparisons (year/month/date at local midnight)
 * to avoid UTC/timezone off-by-one errors.
 *
 * NOTE: Task priority measures deadline / coverage / compliance urgency —
 * never confuse it with a client's investment risk profile.
 */

export interface ComputedTaskPriority {
  priority: PriorityLevel;
  label: 'High' | 'Medium' | 'Low' | 'Unscheduled';
  reason: string;
  dueLabel: string;
  daysUntilDue: number | null;
  isOverdue: boolean;
  isDueToday: boolean;
}

export interface PriorityInput {
  dueDateIso?: string | null;
  isCritical?: boolean;
  criticalReason?: string | null;
  isCompleted?: boolean;
}

/**
 * Extracts a local calendar day integer (days since Unix epoch in local Y/M/D)
 * so comparisons never shift across UTC boundaries.
 */
function toLocalDayNumber(dateInput: string | Date): number | null {
  if (dateInput instanceof Date) {
    if (Number.isNaN(dateInput.getTime())) return null;
    return Math.floor(
      Date.UTC(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()) /
        86_400_000,
    );
  }

  const trimmed = dateInput.trim();
  if (!trimmed) return null;

  const ymd = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) {
    const y = Number(ymd[1]);
    const m = Number(ymd[2]) - 1;
    const d = Number(ymd[3]);
    return Math.floor(Date.UTC(y, m, d) / 86_400_000);
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return Math.floor(
    Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()) / 86_400_000,
  );
}

function formatDueDateDisplay(dueDateIso: string, daysUntilDue: number | null): string {
  if (daysUntilDue === null) return 'No due date';
  if (daysUntilDue < -1) return `${Math.abs(daysUntilDue)} days overdue`;
  if (daysUntilDue === -1) return '1 day overdue';
  if (daysUntilDue === 0) return 'Due today';
  if (daysUntilDue === 1) return 'Tomorrow';
  if (daysUntilDue <= 7) return `In ${daysUntilDue} days`;

  const ymd = dueDateIso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) {
    const localDate = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    return localDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: localDate.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    });
  }
  return dueDateIso;
}

export function evaluateTaskPriority(
  task: PriorityInput,
  referenceDate: Date = new Date(),
): ComputedTaskPriority {
  const refDay = toLocalDayNumber(referenceDate);
  const dueDay = task.dueDateIso ? toLocalDayNumber(task.dueDateIso) : null;
  const daysUntilDue =
    refDay !== null && dueDay !== null ? dueDay - refDay : null;

  const isCompleted = Boolean(task.isCompleted);
  const isOverdue = !isCompleted && daysUntilDue !== null && daysUntilDue < 0;
  const isDueToday = !isCompleted && daysUntilDue === 0;

  const dueLabel =
    task.dueDateIso && daysUntilDue !== null
      ? isCompleted
        ? formatShortCalendarDate(task.dueDateIso)
        : formatDueDateDisplay(task.dueDateIso, daysUntilDue)
      : 'No due date';

  const trimmedCritical = task.criticalReason?.trim() ?? '';
  const hasExplicitCritical =
    (task.isCritical !== false && trimmedCritical.length > 0) ||
    (Boolean(task.isCritical) && trimmedCritical.length > 0);

  if (hasExplicitCritical) {
    return {
      priority: 'high',
      label: 'High',
      reason: trimmedCritical,
      dueLabel,
      daysUntilDue,
      isOverdue,
      isDueToday,
    };
  }

  if (daysUntilDue === null) {
    return {
      priority: 'unscheduled',
      label: 'Unscheduled',
      reason: 'No due date set',
      dueLabel: 'No due date',
      daysUntilDue: null,
      isOverdue: false,
      isDueToday: false,
    };
  }

  if (daysUntilDue < 0) {
    const overdueDays = Math.abs(daysUntilDue);
    return {
      priority: 'high',
      label: 'High',
      reason: `Overdue by ${overdueDays} ${overdueDays === 1 ? 'day' : 'days'}`,
      dueLabel,
      daysUntilDue,
      isOverdue,
      isDueToday,
    };
  }

  if (daysUntilDue <= 3) {
    return {
      priority: 'high',
      label: 'High',
      reason:
        daysUntilDue === 0
          ? 'Due today'
          : daysUntilDue === 1
            ? 'Due in 1 day'
            : `Due in ${daysUntilDue} days`,
      dueLabel,
      daysUntilDue,
      isOverdue,
      isDueToday,
    };
  }

  if (daysUntilDue <= 7) {
    return {
      priority: 'medium',
      label: 'Medium',
      reason: `Due in ${daysUntilDue} days`,
      dueLabel,
      daysUntilDue,
      isOverdue,
      isDueToday,
    };
  }

  return {
    priority: 'low',
    label: 'Low',
    reason: `Due in ${daysUntilDue} days`,
    dueLabel,
    daysUntilDue,
    isOverdue,
    isDueToday,
  };
}

export function formatShortCalendarDate(dueDateIso: string): string {
  const ymd = dueDateIso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!ymd) return dueDateIso;
  const localDate = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
  return localDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export interface RankedFollowUpItem extends FollowUpItem {
  computed: ComputedTaskPriority;
}

export interface RankedFollowUpTask extends FollowUpTask {
  computed: ComputedTaskPriority;
}

const PRIORITY_SORT_WEIGHT: Record<PriorityLevel, number> = {
  high: 0,
  medium: 1,
  low: 2,
  unscheduled: 3,
};

export function rankTasksWithPriority<T extends PriorityInput & { dueDateIso?: string | null }>(
  tasks: T[],
  referenceDate: Date = new Date(),
): Array<T & { computed: ComputedTaskPriority }> {
  return tasks
    .map((task) => ({
      ...task,
      computed: evaluateTaskPriority(task, referenceDate),
    }))
    .sort((a, b) => {
      const weightDiff =
        PRIORITY_SORT_WEIGHT[a.computed.priority] -
        PRIORITY_SORT_WEIGHT[b.computed.priority];
      if (weightDiff !== 0) return weightDiff;

      const daysA = a.computed.daysUntilDue ?? Number.POSITIVE_INFINITY;
      const daysB = b.computed.daysUntilDue ?? Number.POSITIVE_INFINITY;
      return daysA - daysB;
    });
}

export function getPendingTasksWithPriority(
  tasks: FollowUpItem[],
  referenceDate: Date = new Date(),
): RankedFollowUpItem[] {
  return rankTasksWithPriority(
    tasks.filter((t) => !t.isCompleted),
    referenceDate,
  );
}

export function getPendingFollowUpTasks(
  tasks: FollowUpTask[],
  referenceDate: Date = new Date(),
): RankedFollowUpTask[] {
  return rankTasksWithPriority(
    tasks
      .filter((t) => t.status === 'pending')
      .map((t) => ({ ...t, isCompleted: false })),
    referenceDate,
  );
}

export function computeFollowUpMetrics(
  tasks: FollowUpTask[],
  referenceDate: Date = new Date(),
) {
  let pending = 0;
  let dueToday = 0;
  let overdue = 0;
  let completed = 0;
  let unscheduled = 0;

  for (const task of tasks) {
    if (task.status === 'completed') {
      completed += 1;
      continue;
    }
    pending += 1;
    const result = evaluateTaskPriority(
      {
        dueDateIso: task.dueDateIso,
        isCritical: task.isCritical,
        criticalReason: task.criticalReason,
        isCompleted: false,
      },
      referenceDate,
    );
    if (result.isDueToday) dueToday += 1;
    if (result.isOverdue) overdue += 1;
    if (result.priority === 'unscheduled') unscheduled += 1;
  }

  return { pending, dueToday, overdue, completed, unscheduled };
}
