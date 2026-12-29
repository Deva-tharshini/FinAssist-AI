import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  ShieldBan,
  ShieldCheck,
} from 'lucide-react';
import type { DecisionPassport } from '../types/assistant';
import type { ClaimAssessmentRecord, EvidenceTraceItem } from '../types/safety';
import { StatusBadge } from './StatusBadge';

interface DecisionPassportPanelProps {
  passport: DecisionPassport;
  isExpanded: boolean;
  onToggle: () => void;
  id: string;
  /** Optional claim-level records when viewing full Safety Center history */
  claimAssessments?: ClaimAssessmentRecord[];
  /** Optional structured evidence traceability entries */
  evidenceItems?: EvidenceTraceItem[];
  /** Hide toggle button when embedded permanently expanded inside detail modal */
  alwaysOpen?: boolean;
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
  claimAssessments,
  evidenceItems,
  alwaysOpen = false,
}: DecisionPassportPanelProps) {
  const open = alwaysOpen || isExpanded;

  return (
    <div className="passport">
      {!alwaysOpen && (
        <button
          type="button"
          className="passport__toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
        >
          <span className="passport__toggle-left">
            <ShieldCheck size={15} strokeWidth={2} aria-hidden="true" />
            <span>Decision Passport (Mock Check)</span>
          </span>
          {open ? (
            <ChevronUp size={16} strokeWidth={2} aria-hidden="true" />
          ) : (
            <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
          )}
        </button>
      )}

      {open && (
        <div id={id} className="passport__body" style={alwaysOpen ? { borderTop: 'none' } : undefined}>
          <p className="passport__summary">{passport.verdictSummary}</p>

          {(passport.clientContextLabel ||
            passport.productContextLabel ||
            passport.checkCategory ||
            passport.decisionStatus) && (
            <dl className="passport__kv-grid">
              {passport.decisionStatus && (
                <div>
                  <dt>Mock Decision</dt>
                  <dd>{passport.decisionStatus}</dd>
                </div>
              )}
              {passport.checkCategory && (
                <div>
                  <dt>Check Category</dt>
                  <dd>{passport.checkCategory}</dd>
                </div>
              )}
              {passport.clientContextLabel && (
                <div>
                  <dt>Client Context</dt>
                  <dd>{passport.clientContextLabel}</dd>
                </div>
              )}
              {passport.productContextLabel && (
                <div>
                  <dt>Product Context</dt>
                  <dd>{passport.productContextLabel}</dd>
                </div>
              )}
            </dl>
          )}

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

          {/* Claim-level verification section */}
          <div className="passport__meta-row">
            <span className="passport__meta-label">Claim-level verification</span>
            {claimAssessments && claimAssessments.length > 0 ? (
              <ul className="passport__claims-list">
                {claimAssessments.map((claim) => (
                  <li key={claim.id} className="passport__claim-card">
                    <div className="passport__claim-head">
                      <span className="passport__claim-text">{claim.claimText}</span>
                      <StatusBadge
                        variant={
                          claim.status === 'Contradicted by evidence'
                            ? 'blocked'
                            : claim.status === 'Supported by evidence'
                              ? 'verified'
                              : 'needs_review'
                        }
                        label={claim.status}
                      />
                    </div>
                    <p className="passport__check-note">{claim.reasoning}</p>
                    {claim.isSyntheticUiExample && (
                      <span className="passport__example-tag">
                        Synthetic UI example — not produced by live verification
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="passport__empty-claim">
                <Info size={13} strokeWidth={1.85} aria-hidden="true" />
                <span>
                  Independent claim-level verification is not available in the current demo.
                </span>
              </p>
            )}
          </div>

          {/* Evidence Traceability */}
          {evidenceItems && evidenceItems.length > 0 && (
            <div className="passport__meta-row">
              <span className="passport__meta-label">Evidence traceability</span>
              <ul className="passport__evidence-list">
                {evidenceItems.map((ev) => (
                  <li key={ev.id} className="passport__evidence-item">
                    <div className="passport__claim-head">
                      <strong>{ev.title}</strong>
                      <span className="service-tag">{ev.tier}</span>
                    </div>
                    <p className="passport__check-note">
                      {ev.detail} · <em>{ev.verificationStatus}</em>
                    </p>
                    {ev.supportingExcerpt && (
                      <blockquote className="passport__excerpt">
                        {ev.supportingExcerpt}
                      </blockquote>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {passport.relevantFields && passport.relevantFields.length > 0 && (
            <div className="passport__meta-row">
              <span className="passport__meta-label">
                Synthetic catalogue fields referenced
              </span>
              <dl className="passport__fields-list">
                {passport.relevantFields.map((field) => (
                  <div key={field.label} className="passport__field-row">
                    <dt>{field.label}:</dt>
                    <dd>{field.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {passport.referenceDocs && passport.referenceDocs.length > 0 && (
            <div className="passport__meta-row">
              <span className="passport__meta-label">
                Synthetic document metadata (not retrieved / unverified)
              </span>
              <ul className="passport__docs-list">
                {passport.referenceDocs.map((doc) => (
                  <li key={`${doc.title}-${doc.versionLabel}`}>
                    <strong>{doc.title}</strong> · {doc.versionLabel} · {doc.status}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {passport.missingInformation && passport.missingInformation.length > 0 && (
            <div className="passport__meta-row">
              <span className="passport__meta-label">Missing / unavailable details</span>
              <ul className="passport__missing-list">
                {passport.missingInformation.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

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
            <strong>Next step:</strong> {passport.reviewRecommendation}
          </p>
          <p className="passport__disclaimer">{passport.dataSourceNotice}</p>
        </div>
      )}
    </div>
  );
}
