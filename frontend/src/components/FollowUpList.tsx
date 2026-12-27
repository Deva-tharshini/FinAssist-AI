import {
  ArrowRight,
  CalendarClock,
  FileCheck2,
  ShieldAlert,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPendingTasksWithPriority } from '../services/taskPriorityService';
import type { FollowUpCategory, FollowUpItem } from '../types/domain';
import { StatusBadge } from './StatusBadge';

interface FollowUpListProps {
  items: FollowUpItem[];
  maxItems?: number;
}

function getCategoryStyle(category: FollowUpCategory) {
  switch (category) {
    case 'insurance_renewal':
      return {
        tone: 'amber',
        icon: <ShieldAlert size={16} strokeWidth={1.85} />,
        label: 'Insurance renewal',
      };
    case 'portfolio_review':
      return {
        tone: 'royal',
        icon: <TrendingUp size={16} strokeWidth={1.85} />,
        label: 'Portfolio review',
      };
    case 'kyc_document':
      return {
        tone: 'navy',
        icon: <FileCheck2 size={16} strokeWidth={1.85} />,
        label: 'Documentation',
      };
    case 'goal_check_in':
      return {
        tone: 'teal',
        icon: <UserCheck size={16} strokeWidth={1.85} />,
        label: 'Goal check-in',
      };
    default:
      return {
        tone: 'slate',
        icon: <CalendarClock size={16} strokeWidth={1.85} />,
        label: 'Client query',
      };
  }
}

export function FollowUpList({ items, maxItems = 3 }: FollowUpListProps) {
  const rankedPending = getPendingTasksWithPriority(items);
  const visibleItems = rankedPending.slice(0, maxItems);

  return (
    <section className="card" aria-labelledby="upcoming-tasks-heading">
      <div className="card__header">
        <div>
          <h2 id="upcoming-tasks-heading" className="card__title">
            Upcoming Tasks
          </h2>
          <p className="card__subtitle">
            Pending follow-ups &amp; renewals ranked by deadline (showing{' '}
            {visibleItems.length} of {rankedPending.length})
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
            {visibleItems.map((item) => {
              const cat = getCategoryStyle(item.category);

              return (
                <li key={item.id} className="item-row">
                  <div className="item-row__main">
                    <span
                      className={`icon-box icon-box--sm icon-box--${cat.tone}`}
                      aria-hidden="true"
                    >
                      {cat.icon}
                    </span>
                    <div className="item-row__content">
                      <p className="item-row__title">{item.title}</p>
                      <p className="item-row__subtitle">
                        {item.clientName} · {cat.label} · {item.preferredLanguage}
                      </p>
                      <p className="item-row__priority-reason">{item.computed.reason}</p>
                    </div>
                  </div>
                  <div className="item-row__aside">
                    <span className="item-row__due tabular-nums">
                      {item.computed.dueLabel}
                    </span>
                    <StatusBadge
                      variant={item.computed.priority}
                      label={item.computed.label}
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
