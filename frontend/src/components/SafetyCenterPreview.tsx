import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ShieldBan,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SafetyAssessmentRecord, SafetyMetrics } from '../types/safety';
import { StatusBadge } from './StatusBadge';

interface SafetyCenterPreviewProps {
  metrics: SafetyMetrics;
  recentRecords: SafetyAssessmentRecord[];
}

/**
 * Compact Financial Safety overview synced directly to SafetyRecordsProvider.
 * Detailed Decision Passports live in the Safety Center.
 */
export function SafetyCenterPreview({
  metrics,
  recentRecords,
}: SafetyCenterPreviewProps) {
  const latest = recentRecords.slice(0, 2);

  return (
    <section className="card" aria-labelledby="safety-preview-heading">
      <div className="card__header">
        <div>
          <h2 id="safety-preview-heading" className="card__title">
            Financial Safety Overview
          </h2>
          <p className="card__subtitle">
            Mock checks ({metrics.total} total) · no live accuracy claims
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
          aria-label="Mock safety decision counts"
        >
          <div className="safety-stat-box" role="listitem">
            <span className="safety-stat-box__label">
              <CheckCircle2
                size={14}
                strokeWidth={2}
                color="var(--color-teal-dark)"
                aria-hidden="true"
              />
              <span>Allow (Mock)</span>
            </span>
            <span className="safety-stat-box__value tabular-nums">
              {metrics.allowCount}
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
              <span>Review</span>
            </span>
            <span className="safety-stat-box__value tabular-nums">
              {metrics.reviewCount}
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
              {metrics.blockCount}
            </span>
          </div>
        </div>

        {latest.length > 0 && (
          <ul className="safety-recent-mini">
            {latest.map((rec) => (
              <li key={rec.id}>
                <Link
                  to={`/safety?passportId=${encodeURIComponent(rec.passportId)}`}
                  className="safety-recent-mini__row"
                >
                  <span className="safety-recent-mini__text">
                    <strong className="tabular-nums">{rec.passportId}</strong> ·{' '}
                    {rec.primaryConcern}
                  </span>
                  <StatusBadge variant={rec.decision} label={rec.decisionLabel} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
