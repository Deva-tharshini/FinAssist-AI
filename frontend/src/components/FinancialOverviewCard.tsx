import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DashboardMetrics } from '../types/domain';
import { formatINR, formatINRCompact } from '../utils/formatters';

interface FinancialOverviewCardProps {
  metrics: DashboardMetrics;
}

/**
 * Compact primary client portfolio summary.
 * Detailed asset allocation belongs in the future Client Management module.
 */
export function FinancialOverviewCard({ metrics }: FinancialOverviewCardProps) {
  return (
    <section
      className="overview-hero overview-hero--compact"
      aria-labelledby="portfolio-overview-heading"
    >
      <div className="overview-hero__top">
        <div>
          <p id="portfolio-overview-heading" className="overview-hero__eyebrow">
            Client Portfolio Overview (Synthetic)
          </p>
          <div className="overview-hero__value-row">
            <p className="overview-hero__value tabular-nums">
              {formatINR(metrics.totalPortfolioInr)}
            </p>
            <span className="overview-hero__compact tabular-nums">
              {formatINRCompact(metrics.totalPortfolioInr)}
            </span>
          </div>
          <p className="overview-hero__note">
            Across {metrics.totalClients} synthetic client profiles ·{' '}
            {metrics.activeClientsThisMonth} active this month
          </p>
        </div>

        <Link
          to="/clients"
          className="btn btn--secondary btn--sm overview-hero__cta"
        >
          <span>View Clients</span>
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
