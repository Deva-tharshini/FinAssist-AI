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
import { getTotalPortfolioAcrossClients } from '../data/mockClients';
import { useClients } from '../hooks/useClients';
import { useDashboardData } from '../hooks/useDashboardData';
import { useFollowUps } from '../hooks/useFollowUps';
import { useSafetyRecords } from '../hooks/useSafetyRecords';
import { useWorkspace } from '../hooks/useWorkspace';
import { computeSafetyMetrics } from '../services/safetyService';
import { computeFollowUpMetrics } from '../services/taskPriorityService';
import { getGreetingByHour } from '../utils/formatters';

export function DashboardPage() {
  const { agent } = useWorkspace();
  const { clients, status: clientsStatus } = useClients();
  const { tasks: followUpTasks, status: followUpsStatus } = useFollowUps();
  const { records: safetyRecords, status: safetyStatus } = useSafetyRecords();
  const { state, setPreviewMode, reload } = useDashboardData();
  const greeting = getGreetingByHour(new Date().getHours());
  const firstName = agent.name.split(' ')[0] || agent.name;

  const isLoading =
    state.status === 'loading' ||
    clientsStatus === 'loading' ||
    followUpsStatus === 'loading' ||
    safetyStatus === 'loading';

  const followUpMetrics = computeFollowUpMetrics(followUpTasks);
  const safetyMetrics = computeSafetyMetrics(safetyRecords);
  const safetyAlertsCount = safetyMetrics.reviewCount + safetyMetrics.blockCount;
  const pendingRenewalsCount = followUpTasks.filter(
    (t) =>
      t.status === 'pending' &&
      (t.category === 'insurance_renewal' || t.category === 'coverage_review'),
  ).length;

  const derivedMetrics = state.data
    ? {
        ...state.data.metrics,
        totalPortfolioInr: getTotalPortfolioAcrossClients(clients),
        totalClients: clients.length,
        activeClientsThisMonth: clients.filter((c) => c.activeThisMonth).length,
        upcomingInsuranceRenewals: pendingRenewalsCount,
        pendingFollowUps: followUpMetrics.pending,
      }
    : null;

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
      {isLoading && <DashboardSkeleton />}

      {!isLoading && state.status === 'error' && (
        <ErrorState
          message={state.error ?? 'Could not load synthetic dashboard records.'}
          onRetry={() => reload()}
        />
      )}

      {!isLoading && state.status === 'empty' && (
        <EmptyState
          title="No client data available yet"
          description="Once client records are synced from the backend, your portfolio overview, upcoming tasks, and safety summary will appear here."
          actionLabel="Load demo workspace"
          onAction={() => setPreviewMode('default')}
        />
      )}

      {!isLoading && state.status === 'success' && state.data && derivedMetrics && (
        <div className="dashboard-stack dashboard-stack--compact">
          {/* Compact Portfolio Overview */}
          <FinancialOverviewCard metrics={derivedMetrics} />

          {/* Essential Metrics (3 cards) */}
          <div className="dashboard-metrics-row">
            <MetricCard
              label="Total Clients"
              value={derivedMetrics.totalClients}
              hint={`${derivedMetrics.activeClientsThisMonth} active this month`}
              icon={<Users size={17} strokeWidth={1.85} />}
              tone="royal"
              to="/clients"
            />
            <MetricCard
              label="Pending Follow-ups"
              value={derivedMetrics.pendingFollowUps}
              hint={`Includes ${derivedMetrics.upcomingInsuranceRenewals} insurance renewals`}
              icon={<CalendarClock size={17} strokeWidth={1.85} />}
              tone="teal"
              to="/follow-ups"
            />
            <MetricCard
              label="Safety Alerts"
              value={safetyAlertsCount}
              hint={`${safetyMetrics.blockCount} blocked · ${safetyMetrics.reviewCount} review`}
              icon={<ShieldCheck size={17} strokeWidth={1.85} />}
              tone="danger"
              to="/safety"
            />
          </div>

          {/* Essential Quick Actions */}
          <QuickActions />

          {/* Focused 2-Column Workspace: Upcoming Tasks (max 3) + Safety Overview */}
          <div className="dashboard-focus-grid">
            <FollowUpList tasks={followUpTasks} maxItems={3} />
            <SafetyCenterPreview
              metrics={safetyMetrics}
              recentRecords={safetyRecords}
            />
          </div>
        </div>
      )}
    </div>
  );
}
