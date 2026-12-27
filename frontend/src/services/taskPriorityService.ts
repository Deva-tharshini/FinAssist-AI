import type { FollowUpItem, PriorityLevel } from '../types/domain';

/*
 * Deterministic task priority calculation rules.
 * Reusable across Dashboard Upcoming Tasks, Client Details, and future
 * Follow-up Management module.
 *
 * NOTE: Task priority measures deadline/coverage urgency — never confuse
 * it with a client's investment risk profile.
 */

export interface ComputedTaskPriority {
  priority: PriorityLevel;
  label: 'High' | 'Medium' | 'Low' | 'Unscheduled';
  reason: string;
  dueLabel: string;
  daysUntilDue: number | null;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcMidnight(dateInput: string | Date): number | null {
  if (dateInput instanceof Date) {
    if (Number.isNaN(dateInput.getTime())) return null;
    return Date.UTC(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate());
  }

  const trimmed = dateInput.trim();
  if (!trimmed) return null;

  const parts = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (parts) {
    return Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
}

export function evaluateTaskPriority(
  task: Pick<FollowUpItem, 'dueDateIso' | 'criticalReason'>,
  referenceDate: Date = new Date(),
): ComputedTaskPriority {
  const refUtc = toUtcMidnight(referenceDate);
  const dueUtc = task.dueDateIso ? toUtcMidnight(task.dueDateIso) : null;

  const daysUntilDue =
    refUtc !== null && dueUtc !== null ? Math.round((dueUtc - refUtc) / MS_PER_DAY) : null;

  let dueLabel = 'No due date';
  if (daysUntilDue !== null && task.dueDateIso) {
    if (daysUntilDue < -1) {
      dueLabel = `${Math.abs(daysUntilDue)} days overdue`;
    } else if (daysUntilDue === -1) {
      dueLabel = '1 day overdue';
    } else if (daysUntilDue === 0) {
      dueLabel = 'Due today';
    } else if (daysUntilDue === 1) {
      dueLabel = 'Tomorrow';
    } else if (daysUntilDue <= 7) {
      dueLabel = `In ${daysUntilDue} days`;
    } else {
      const parsed = new Date(dueUtc!);
      dueLabel = parsed.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      });
    }
  }

  if (task.criticalReason && task.criticalReason.trim().length > 0) {
    return {
      priority: 'high',
      label: 'High',
      reason: task.criticalReason.trim(),
      dueLabel,
      daysUntilDue,
    };
  }

  if (daysUntilDue === null) {
    return {
      priority: 'unscheduled',
      label: 'Unscheduled',
      reason: 'No due date set',
      dueLabel,
      daysUntilDue: null,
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
    };
  }

  if (daysUntilDue <= 7) {
    return {
      priority: 'medium',
      label: 'Medium',
      reason: `Due in ${daysUntilDue} days`,
      dueLabel,
      daysUntilDue,
    };
  }

  return {
    priority: 'low',
    label: 'Low',
    reason: `Due in ${daysUntilDue} days`,
    dueLabel,
    daysUntilDue,
  };
}

export interface RankedFollowUpItem extends FollowUpItem {
  computed: ComputedTaskPriority;
}

const PRIORITY_SORT_WEIGHT: Record<PriorityLevel, number> = {
  high: 0,
  medium: 1,
  low: 2,
  unscheduled: 3,
};

/**
 * Filters out completed tasks and returns pending tasks ordered by
 * priority (High -> Medium -> Low -> Unscheduled) then earliest due date.
 */
export function getPendingTasksWithPriority(
  tasks: FollowUpItem[],
  referenceDate: Date = new Date(),
): RankedFollowUpItem[] {
  return tasks
    .filter((task) => !task.isCompleted)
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
