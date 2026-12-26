import {
  CalendarClock,
  MessageSquareText,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { FinancialOverviewCard } from '../components/FinancialOverviewCard';
import { FollowUpList } from '../components/FollowUpList';
import { MetricCard } from '../components/MetricCard';
import { QuickActions } from '../components/QuickActions';
import { SafetyCenterPreview } from '../components/SafetyCenterPreview';
import { DashboardSkeleton, EmptyState, ErrorState } from '../components/StateViews';
import { useDashboardData } from '../hooks/useDashboardData';
import { useWorkspace } from '../hooks/useWorkspace';
import { getGreetingByHour } from '../utils/formatters';

export function DashboardPage() {
  const { agent } = useWorkspace();
  const { state, setPreviewMode, reload } = useDashboardData();
  const greeting = getGreetingByHour(new Date().getHours());
  const firstName = agent.name.split(' ')[0] || agent.name;

  return (
    <div className="dashboard-page">
      {/* Welcome Row with Prominent Ask AI Action */}
      <div className="dashboard-welcome">
        <div>
          <h2 className="dashboard-welcome__title">
            {greeting}, {firstName}
          </h2>
          <p className="dashboard-welcome__subtitle">
            Your workspace summary for clients, tasks, and safety checks.
          </p>
        </div>

        <Link to="/assistant" className="btn btn--primary dashboard-ask-cta">
          <MessageSquareText size={16} strokeWidth={2} aria-hidden="true" />
          <span>Ask AI</span>
        </Link>
      </div>

      {/* Preserved Async States (Loading / Error / Empty / Ready) */}
      {state.status === 'loading' && <DashboardSkeleton />}

      {state.status === 'error' && (
        <ErrorState
          message={state.error ?? 'Could not load synthetic dashboard records.'}
          onRetry={() => reload()}
        />
      )}

      {state.status === 'empty' && (
        <EmptyState
          title="No client data available yet"
          description="Once client records are synced from the backend, your portfolio overview, upcoming tasks, and safety summary will appear here."
          actionLabel="Load demo workspace"
          onAction={() => setPreviewMode('default')}
        />
      )}

      {state.status === 'success' && state.data && (
        <div className="dashboard-stack dashboard-stack--compact">
          {/* Compact Portfolio Overview */}
          <FinancialOverviewCard metrics={state.data.metrics} />

          {/* Essential Metrics (3 cards) */}
          <div className="dashboard-metrics-row">
            <MetricCard
              label="Total Clients"
              value={state.data.metrics.totalClients}
              hint={`${state.data.metrics.activeClientsThisMonth} active this month`}
              icon={<Users size={17} strokeWidth={1.85} />}
              tone="royal"
              to="/clients"
            />
            <MetricCard
              label="Pending Follow-ups"
              value={state.data.metrics.pendingFollowUps}
              hint={`Includes ${state.data.metrics.upcomingInsuranceRenewals} insurance renewals`}
              icon={<CalendarClock size={17} strokeWidth={1.85} />}
              tone="teal"
              to="/follow-ups"
            />
            <MetricCard
              label="Safety Alerts"
              value={state.data.metrics.safetyAlertsCount}
              hint={`${state.data.safetySummary.blockedCount} blocked · ${state.data.safetySummary.needsReviewCount} review`}
              icon={<ShieldCheck size={17} strokeWidth={1.85} />}
              tone="danger"
              to="/safety"
            />
          </div>

          {/* Essential Quick Actions */}
          <QuickActions />

          {/* Focused 2-Column Workspace: Upcoming Tasks (max 3) + Safety Overview */}
          <div className="dashboard-focus-grid">
            <FollowUpList items={state.data.upcomingFollowUps} maxItems={3} />
            <SafetyCenterPreview summary={state.data.safetySummary} />
          </div>
        </div>
      )}
    </div>
  );
}
