import {
  ArrowRight,
  CalendarClock,
  FileCheck2,
  ShieldAlert,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useClients } from '../hooks/useClients';
import { getPendingFollowUpTasks } from '../services/taskPriorityService';
import type { FollowUpTask, FollowUpTaskCategory } from '../types/followUps';
import { FOLLOW_UP_CATEGORY_LABELS } from '../types/followUps';
import { StatusBadge } from './StatusBadge';

interface FollowUpListProps {
  tasks: FollowUpTask[];
  maxItems?: number;
}

function getCategoryStyle(category: FollowUpTaskCategory) {
  switch (category) {
    case 'insurance_renewal':
    case 'coverage_review':
      return { tone: 'amber', icon: <ShieldAlert size={16} strokeWidth={1.85} /> };
    case 'portfolio_review':
      return { tone: 'royal', icon: <TrendingUp size={16} strokeWidth={1.85} /> };
    case 'pending_documentation':
      return { tone: 'navy', icon: <FileCheck2 size={16} strokeWidth={1.85} /> };
    case 'goal_review':
      return { tone: 'teal', icon: <UserCheck size={16} strokeWidth={1.85} /> };
    default:
      return { tone: 'slate', icon: <CalendarClock size={16} strokeWidth={1.85} /> };
  }
}

export function FollowUpList({ tasks, maxItems = 3 }: FollowUpListProps) {
  const { getClientById } = useClients();
  const rankedPending = getPendingFollowUpTasks(tasks);
  const visibleItems = rankedPending.slice(0, maxItems);

  return (
    <section className="card" aria-labelledby="upcoming-tasks-heading">
      <div className="card__header">
        <div>
          <h2 id="upcoming-tasks-heading" className="card__title">
            Upcoming Tasks
          </h2>
          <p className="card__subtitle">
            Most urgent pending follow-ups (showing {visibleItems.length} of{' '}
            {rankedPending.length})
          </p>
        </div>
        <Link to="/follow-ups" className="card__action-link">
          <span>View all</span>
          <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <div className="card__body">
        {visibleItems.length === 0 ? (
          <p className="empty-inline-note">No pending tasks scheduled.</p>
        ) : (
          <ul className="item-list">
            {visibleItems.map((task) => {
              const cat = getCategoryStyle(task.category);
              const client = getClientById(task.clientId);
              return (
                <li key={task.id} className="item-row">
                  <Link
                    to={`/follow-ups?taskId=${encodeURIComponent(task.id)}`}
                    className="item-row__main item-row__link"
                  >
                    <span
                      className={`icon-box icon-box--sm icon-box--${cat.tone}`}
                      aria-hidden="true"
                    >
                      {cat.icon}
                    </span>
                    <div className="item-row__content">
                      <p className="item-row__title">{task.title}</p>
                      <p className="item-row__subtitle">
                        {client?.name ?? task.clientId.toUpperCase()} ·{' '}
                        {FOLLOW_UP_CATEGORY_LABELS[task.category]} ·{' '}
                        {task.preferredLanguage}
                      </p>
                      <p className="item-row__priority-reason">{task.computed.reason}</p>
                    </div>
                  </Link>
                  <div className="item-row__aside">
                    <span className="item-row__due tabular-nums">
                      {task.computed.dueLabel}
                    </span>
                    <StatusBadge
                      variant={task.computed.priority}
                      label={task.computed.label}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
