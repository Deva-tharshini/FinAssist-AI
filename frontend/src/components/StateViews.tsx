import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function DashboardSkeleton() {
  return (
    <div className="dashboard-stack dashboard-stack--compact" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading demonstration dashboard data...</span>
      <div className="skeleton-block" style={{ height: 118 }} />
      <div className="dashboard-metrics-row">
        <div className="skeleton-block" style={{ height: 102 }} />
        <div className="skeleton-block" style={{ height: 102 }} />
        <div className="skeleton-block" style={{ height: 102 }} />
      </div>
      <div className="quick-actions-grid">
        <div className="skeleton-block" style={{ height: 60 }} />
        <div className="skeleton-block" style={{ height: 60 }} />
        <div className="skeleton-block" style={{ height: 60 }} />
        <div className="skeleton-block" style={{ height: 60 }} />
      </div>
      <div className="dashboard-focus-grid">
        <div className="skeleton-block" style={{ height: 248 }} />
        <div className="skeleton-block" style={{ height: 248 }} />
      </div>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="state-panel" role="status">
      <span className="icon-box icon-box--navy" aria-hidden="true">
        <Inbox size={20} strokeWidth={1.85} />
      </span>
      <h2 className="state-panel__title">{title}</h2>
      <p className="state-panel__desc">{description}</p>
      {actionLabel && onAction && (
        <div className="state-panel__actions">
          <Button
            variant="primary"
            icon={<RefreshCw size={15} strokeWidth={2} aria-hidden="true" />}
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="state-panel" role="alert">
      <span className="icon-box icon-box--danger" aria-hidden="true">
        <AlertCircle size={20} strokeWidth={1.85} />
      </span>
      <h2 className="state-panel__title">Unable to load dashboard</h2>
      <p className="state-panel__desc">{message}</p>
      <div className="state-panel__actions">
        <Button
          variant="primary"
          icon={<RefreshCw size={15} strokeWidth={2} aria-hidden="true" />}
          onClick={onRetry}
        >
          Retry
        </Button>
      </div>
    </div>
  );
}
