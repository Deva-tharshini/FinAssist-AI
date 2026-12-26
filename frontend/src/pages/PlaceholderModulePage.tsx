import { ArrowLeft, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge';
import type { ModulePlaceholderSpec } from '../types/domain';

interface PlaceholderModulePageProps {
  spec: ModulePlaceholderSpec;
  contextBanner?: string | null;
}

export function PlaceholderModulePage({
  spec,
  contextBanner,
}: PlaceholderModulePageProps) {
  return (
    <div className="placeholder-page">
      <div className="placeholder-header">
        <div>
          <StatusBadge variant="neutral" label={spec.plannedPhase} />
          <h2 className="placeholder-header__title">{spec.title}</h2>
          <p className="placeholder-header__subtitle">{spec.subtitle}</p>
        </div>

        <Link to="/" className="btn btn--secondary btn--sm">
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {contextBanner && (
        <div className="context-callout" role="status">
          <Info size={18} strokeWidth={1.85} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
          <span>{contextBanner}</span>
        </div>
      )}

      <section className="card placeholder-summary-card" aria-labelledby="module-scope-heading">
        <div>
          <h3 id="module-scope-heading" className="card__title">
            Phase 1 Placeholder View
          </h3>
          <p className="placeholder-summary__text" style={{ marginTop: 8 }}>
            {spec.summary}
          </p>
        </div>

        <div className="capabilities-grid">
          {spec.plannedCapabilities.map((cap) => (
            <div key={cap.title} className="capability-tile">
              <h4 className="capability-tile__title">{cap.title}</h4>
              <p className="capability-tile__desc">{cap.description}</p>
            </div>
          ))}
        </div>

        <div className="placeholder-note">
          <Info size={15} strokeWidth={1.85} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
          <span>
            <strong>Integration note:</strong> {spec.backendDependencyNote}
          </span>
        </div>
      </section>
    </div>
  );
}
