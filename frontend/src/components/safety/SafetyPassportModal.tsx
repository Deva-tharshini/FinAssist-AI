import { Check, Copy, Info, Lock, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SafetyAssessmentRecord } from '../../types/safety';
import { Button } from '../Button';
import { DecisionPassportPanel } from '../DecisionPassportPanel';
import { StatusBadge } from '../StatusBadge';

interface SafetyPassportModalProps {
  record: SafetyAssessmentRecord;
  onClose: () => void;
}

export function SafetyPassportModal({ record, onClose }: SafetyPassportModalProps) {
  const [copiedAlt, setCopiedAlt] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const isBlocked = record.decision === 'blocked';

  const handleCopyAlternative = async () => {
    if (!record.saferAlternative) return;
    try {
      await navigator.clipboard.writeText(record.saferAlternative);
      setCopiedAlt(true);
      window.setTimeout(() => setCopiedAlt(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="passport-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel--wide">
        <div className="modal-panel__header">
          <div style={{ minWidth: 0 }}>
            <div className="client-hero-card__name-row">
              <h2 id="passport-modal-title" className="modal-panel__title tabular-nums">
                Decision Passport · {record.passportId}
              </h2>
              <StatusBadge
                variant={record.decision}
                label={record.decisionLabel}
                showIcon
              />
              <span className="service-tag">
                {record.origin === 'demo_seed' ? 'Sample Seed' : 'Current Session'}
              </span>
            </div>
            <p className="modal-panel__subtitle">
              {record.sourceModule} · {record.assessedAtLabel} · {record.verificationStatus}
            </p>
          </div>
          <button
            type="button"
            className="header-icon-btn"
            aria-label="Close Decision Passport"
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-panel__body">
          <div className="modal-notice" role="note">
            <Info
              size={15}
              strokeWidth={1.85}
              style={{ flexShrink: 0, marginTop: 1 }}
              aria-hidden="true"
            />
            <span>
              Read-only in-memory snapshot. Client/product details reflect the time of
              assessment and do not represent persistent, immutable, or regulatory-grade
              audit storage.
            </span>
          </div>

          {/* Assessment Context */}
          <section className="passport-section" aria-label="Assessment context">
            <h3 className="passport-section__title">Assessment Context</h3>
            <dl className="info-dl">
              <div className="info-dl__row">
                <dt>Original Question / Purpose</dt>
                <dd style={{ maxWidth: '65%' }}>{record.originalInput}</dd>
              </div>
              <div className="info-dl__row">
                <dt>Client Snapshot (at assessment)</dt>
                <dd>
                  {record.clientSnapshot
                    ? `${record.clientSnapshot.name} (${record.clientSnapshot.riskProfile})`
                    : 'None (General mode)'}
                </dd>
              </div>
              <div className="info-dl__row">
                <dt>Product Snapshot (at assessment)</dt>
                <dd>
                  {record.productSnapshot
                    ? `${record.productSnapshot.name} (${record.productSnapshot.category})`
                    : 'None attached'}
                </dd>
              </div>
              <div className="info-dl__row">
                <dt>Language &amp; Method</dt>
                <dd>
                  {record.language} · {record.verificationMethod}
                </dd>
              </div>
            </dl>
          </section>

          {/* Exact Assessed Content Snapshot */}
          <section className="passport-section" aria-label="Assessed content snapshot">
            <div className="safer-alt-box__head" style={{ marginBottom: 6 }}>
              <h3 className="passport-section__title">
                Assessed Content ({record.assessedTargetLabel})
              </h3>
              {isBlocked && (
                <span className="chat-action-disabled">
                  <Lock size={12} strokeWidth={2} aria-hidden="true" />
                  <span>Blocked content — copy disabled</span>
                </span>
              )}
            </div>
            <div
              className={`passport-snapshot-box ${
                isBlocked ? 'passport-snapshot-box--blocked' : ''
              }`}
            >
              {record.assessedSnapshot}
            </div>
          </section>

          {/* Safer Alternative */}
          {record.saferAlternative && (
            <div className="safer-alt-box" role="note">
              <div className="safer-alt-box__head">
                <span className="safer-alt-box__title">
                  <ShieldCheck size={14} strokeWidth={2} aria-hidden="true" />
                  <span>Safer Alternative Wording (Mock — not independently verified)</span>
                </span>
                <button
                  type="button"
                  className="chat-inline-btn"
                  onClick={() => void handleCopyAlternative()}
                >
                  {copiedAlt ? (
                    <>
                      <Check size={13} strokeWidth={2} aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} strokeWidth={2} aria-hidden="true" />
                      <span>Copy alternative</span>
                    </>
                  )}
                </button>
              </div>
              <p className="safer-alt-box__text">{record.saferAlternative}</p>
            </div>
          )}

          {/* Full Reusable DecisionPassportPanel */}
          <DecisionPassportPanel
            id={`modal-passport-${record.id}`}
            passport={record.passport}
            isExpanded
            alwaysOpen
            onToggle={() => {}}
            claimAssessments={record.claimAssessments}
            evidenceItems={record.evidenceItems}
          />

          <div className="modal-panel__footer">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
