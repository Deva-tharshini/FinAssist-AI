import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ShieldBan,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SafetySummary } from '../types/domain';

interface SafetyCenterPreviewProps {
  summary: SafetySummary;
}

/**
 * Compact Financial Safety overview for the Dashboard.
 * Detailed firewall records and Decision Passports live in the Safety Center.
 */
export function SafetyCenterPreview({ summary }: SafetyCenterPreviewProps) {
  return (
    <section className="card" aria-labelledby="safety-preview-heading">
      <div className="card__header">
        <div>
          <h2 id="safety-preview-heading" className="card__title">
            Financial Safety Overview
          </h2>
          <p className="card__subtitle">
            Synthetic status counts · no live accuracy claims
          </p>
        </div>
        <Link to="/safety" className="card__action-link">
          <span>Safety Center</span>
          <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <div className="card__body">
        <div
          className="safety-summary-grid safety-summary-grid--compact"
          role="list"
          aria-label="Synthetic safety status counts"
        >
          <div className="safety-stat-box" role="listitem">
            <span className="safety-stat-box__label">
              <CheckCircle2
                size={14}
                strokeWidth={2}
                color="var(--color-teal-dark)"
                aria-hidden="true"
              />
              <span>Verified</span>
            </span>
            <span className="safety-stat-box__value tabular-nums">
              {summary.verifiedCount}
            </span>
          </div>

          <div className="safety-stat-box" role="listitem">
            <span className="safety-stat-box__label">
              <AlertTriangle
                size={14}
                strokeWidth={2}
                color="var(--color-amber-dark)"
                aria-hidden="true"
              />
              <span>Needs review</span>
            </span>
            <span className="safety-stat-box__value tabular-nums">
              {summary.needsReviewCount}
            </span>
          </div>

          <div className="safety-stat-box" role="listitem">
            <span className="safety-stat-box__label">
              <ShieldBan
                size={14}
                strokeWidth={2}
                color="var(--color-danger-dark)"
                aria-hidden="true"
              />
              <span>Blocked</span>
            </span>
            <span className="safety-stat-box__value tabular-nums">
              {summary.blockedCount}
            </span>
          </div>
        </div>

        <p className="safety-compact-note">
          {summary.blockedCount} blocked and {summary.needsReviewCount} flagged sample checks
          await review. Open the Safety Center to inspect full Decision Passports and policy
          reasons.
        </p>
      </div>
    </section>
  );
}
