import {
  CalendarPlus,
  MessageSquareText,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const ACTIONS = [
  {
    id: 'ask-ai',
    title: 'Ask AI',
    description: 'Start a conversation',
    to: '/assistant',
    tone: 'royal',
    icon: <MessageSquareText size={17} strokeWidth={1.85} />,
  },
  {
    id: 'find-client',
    title: 'Find client',
    description: 'Client directory',
    to: '/clients?action=search',
    tone: 'teal',
    icon: <Search size={17} strokeWidth={1.85} />,
  },
  {
    id: 'create-follow-up',
    title: 'Create follow-up',
    description: 'Add a client task',
    to: '/follow-ups?action=new',
    tone: 'amber',
    icon: <CalendarPlus size={17} strokeWidth={1.85} />,
  },
  {
    id: 'view-safety-log',
    title: 'Safety log',
    description: 'Review alerts',
    to: '/safety',
    tone: 'navy',
    icon: <ShieldCheck size={17} strokeWidth={1.85} />,
  },
] as const;

export function QuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading">
      <h2 id="quick-actions-heading" className="sr-only">
        Quick Actions
      </h2>
      <div className="quick-actions-grid">
        {ACTIONS.map((action) => (
          <Link key={action.id} to={action.to} className="quick-action-tile">
            <span
              className={`icon-box icon-box--sm icon-box--${action.tone}`}
              aria-hidden="true"
            >
              {action.icon}
            </span>
            <span className="quick-action-tile__text">
              <span className="quick-action-tile__title">{action.title}</span>
              <span className="quick-action-tile__desc">{action.description}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
