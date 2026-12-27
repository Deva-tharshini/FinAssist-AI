import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldBan,
  ShieldCheck,
} from 'lucide-react';
import type { DecisionPassport } from '../types/assistant';

interface DecisionPassportPanelProps {
  passport: DecisionPassport;
  isExpanded: boolean;
  onToggle: () => void;
  id: string;
}

function getOutcomeIcon(outcome: 'passed' | 'flagged' | 'blocked') {
  if (outcome === 'passed') {
    return (
      <CheckCircle2
        size={15}
        strokeWidth={2}
        color="var(--color-teal-dark)"
        aria-hidden="true"
      />
    );
  }
  if (outcome === 'flagged') {
    return (
      <AlertTriangle
        size={15}
        strokeWidth={2}
        color="var(--color-amber-dark)"
        aria-hidden="true"
      />
    );
  }
  return (
    <ShieldBan
      size={15}
      strokeWidth={2}
      color="var(--color-danger-dark)"
      aria-hidden="true"
    />
  );
}

export function DecisionPassportPanel({
  passport,
  isExpanded,
  onToggle,
  id,
}: DecisionPassportPanelProps) {
  return (
    <div className="passport">
      <button
        type="button"
        className="passport__toggle"
        aria-expanded={isExpanded}
        aria-controls={id}
        onClick={onToggle}
      >
        <span className="passport__toggle-left">
          <ShieldCheck size={15} strokeWidth={2} aria-hidden="true" />
          <span>Decision Passport (Mock Check)</span>
        </span>
        {isExpanded ? (
          <ChevronUp size={16} strokeWidth={2} aria-hidden="true" />
        ) : (
          <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
        )}
      </button>

      {isExpanded && (
        <div id={id} className="passport__body">
          <p className="passport__summary">{passport.verdictSummary}</p>

          <ul className="passport__checks">
            {passport.checksPerformed.map((check) => (
              <li key={check.name} className="passport__check-row">
                <span className="passport__check-icon">{getOutcomeIcon(check.outcome)}</span>
                <div>
                  <span className="passport__check-name">{check.name}</span>
                  <span className="passport__check-note">{check.note}</span>
                </div>
              </li>
            ))}
          </ul>

          {passport.matchedRules.length > 0 && (
            <div className="passport__meta-row">
              <span className="passport__meta-label">Sample rules referenced</span>
              <div className="passport__rule-list">
                {passport.matchedRules.map((rule) => (
                  <code key={rule} className="passport__rule-code">
                    {rule}
                  </code>
                ))}
              </div>
            </div>
          )}

          <p className="passport__recommendation">
            <strong>Recommendation:</strong> {passport.reviewRecommendation}
          </p>
          <p className="passport__disclaimer">
            Simulated check only — not actual regulatory compliance or evidence verification.
          </p>
        </div>
      )}
    </div>
  );
}
