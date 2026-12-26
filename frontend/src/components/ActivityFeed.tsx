import {
  ArrowRight,
  CheckCircle2,
  FileText,
  MessageSquare,
  ShieldAlert,
  ShieldBan,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ActivityCategory, ClientActivityItem } from '../types/domain';
import { StatusBadge } from './StatusBadge';

interface ActivityFeedProps {
  items: ClientActivityItem[];
}

function getActivityIcon(category: ActivityCategory) {
  switch (category) {
    case 'safety_check':
      return { tone: 'danger', icon: <ShieldBan size={15} strokeWidth={1.85} /> };
    case 'renewal_flagged':
      return { tone: 'amber', icon: <ShieldAlert size={15} strokeWidth={1.85} /> };
    case 'query_answered':
      return { tone: 'teal', icon: <MessageSquare size={15} strokeWidth={1.85} /> };
    case 'document_uploaded':
      return { tone: 'royal', icon: <FileText size={15} strokeWidth={1.85} /> };
    default:
      return { tone: 'navy', icon: <CheckCircle2 size={15} strokeWidth={1.85} /> };
  }
}

const SAFETY_LABELS = {
  verified: 'Verified',
  needs_review: 'Needs review',
  blocked: 'Blocked',
} as const;

export function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <section className="card" aria-labelledby="activity-heading">
      <div className="card__header">
        <div>
          <h2 id="activity-heading" className="card__title">
            Recent Client Activity
          </h2>
          <p className="card__subtitle">
            Latest interactions across synthetic profiles
          </p>
        </div>
        <Link to="/clients" className="card__action-link">
          <span>Clients</span>
          <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <div className="card__body">
        {items.length === 0 ? (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            No recent client activity recorded.
          </p>
        ) : (
          <ul className="item-list">
            {items.map((item) => {
              const iconCfg = getActivityIcon(item.category);
              return (
                <li key={item.id} className="item-row">
                  <div className="item-row__main">
                    <span
                      className={`icon-box icon-box--sm icon-box--${iconCfg.tone}`}
                      aria-hidden="true"
                    >
                      {iconCfg.icon}
                    </span>
                    <div className="item-row__content">
                      <p className="item-row__title">{item.clientName}</p>
                      <p className="item-row__subtitle">{item.summary}</p>
                      <div className="item-row__meta">
                        <span>{item.timestampLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.language}</span>
                      </div>
                    </div>
                  </div>
                  {item.safetyStatus && (
                    <div className="item-row__aside">
                      <StatusBadge
                        variant={item.safetyStatus}
                        label={SAFETY_LABELS[item.safetyStatus]}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
