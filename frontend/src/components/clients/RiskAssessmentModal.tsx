import { Info, ShieldAlert, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  calculateRiskAssessment,
  RISK_QUESTIONNAIRE,
} from '../../services/riskAssessmentService';
import type {
  ClientRecord,
  RiskAssessmentResult,
  RiskQuestionnaireAnswers,
} from '../../types/clients';
import { Button } from '../Button';
import { RiskBadge } from './RiskBadge';

interface RiskAssessmentModalProps {
  client: ClientRecord;
  onSave: (result: RiskAssessmentResult) => void;
  onClose: () => void;
}

const DEFAULT_ANSWERS: RiskQuestionnaireAnswers = {
  investmentHorizon: 2,
  incomeStability: 2,
  financialObligations: 2,
  emergencySavings: 2,
  liquidityRequirements: 2,
  investmentExperience: 2,
  riskTolerance: 2,
  lossWithstandAbility: 2,
};

export function RiskAssessmentModal({
  client,
  onSave,
  onClose,
}: RiskAssessmentModalProps) {
  const [answers, setAnswers] = useState<RiskQuestionnaireAnswers>(
    client.riskAssessment?.answers ?? DEFAULT_ANSWERS,
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const preview = useMemo(() => calculateRiskAssessment(answers), [answers]);

  const capacityQuestions = RISK_QUESTIONNAIRE.filter((q) => q.group === 'capacity');
  const toleranceQuestions = RISK_QUESTIONNAIRE.filter((q) => q.group === 'tolerance');

  const handleSelect = (key: keyof RiskQuestionnaireAnswers, value: 1 | 2 | 3) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave(calculateRiskAssessment(answers));
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="risk-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel--wide">
        <div className="modal-panel__header">
          <div>
            <h2 id="risk-modal-title" className="modal-panel__title">
              Risk Assessment — {client.name}
            </h2>
            <p className="modal-panel__subtitle">
              Prototype assessment separating Financial Risk Capacity from Risk Tolerance.
            </p>
          </div>
          <button
            type="button"
            className="header-icon-btn"
            aria-label="Close risk assessment"
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        <form className="modal-panel__body" onSubmit={handleSubmit}>
          <div className="modal-notice" role="note">
            <Info size={15} strokeWidth={1.85} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
            <span>
              <strong>Prototype Demonstration Only:</strong> This deterministic scoring
              model is not a validated financial suitability assessment. Final
              classification never exceeds assessed financial risk capacity, and age or
              income alone never determine the outcome.
            </span>
          </div>

          <fieldset className="assessment-group">
            <legend className="assessment-group__title">
              Part A · Financial Risk Capacity (Max 15 pts)
            </legend>
            <div className="assessment-questions">
              {capacityQuestions.map((question) => (
                <div key={question.key} className="assessment-q">
                  <p className="assessment-q__prompt">{question.prompt}</p>
                  <div className="assessment-options">
                    {question.options.map((opt) => {
                      const active = answers[question.key] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          className={`assessment-opt ${
                            active ? 'assessment-opt--active' : ''
                          }`}
                          aria-pressed={active}
                          onClick={() => handleSelect(question.key, opt.value)}
                        >
                          <span className="assessment-opt__label">{opt.label}</span>
                          <span className="assessment-opt__detail">{opt.detail}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </fieldset>

          <fieldset className="assessment-group">
            <legend className="assessment-group__title">
              Part B · Risk Tolerance &amp; Experience (Max 9 pts)
            </legend>
            <div className="assessment-questions">
              {toleranceQuestions.map((question) => (
                <div key={question.key} className="assessment-q">
                  <p className="assessment-q__prompt">{question.prompt}</p>
                  <div className="assessment-options">
                    {question.options.map((opt) => {
                      const active = answers[question.key] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          className={`assessment-opt ${
                            active ? 'assessment-opt--active' : ''
                          }`}
                          aria-pressed={active}
                          onClick={() => handleSelect(question.key, opt.value)}
                        >
                          <span className="assessment-opt__label">{opt.label}</span>
                          <span className="assessment-opt__detail">{opt.detail}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </fieldset>

          {/* Live Deterministic Preview */}
          <div className="assessment-preview" role="status" aria-live="polite">
            <div className="assessment-preview__scores">
              <div>
                <span className="assessment-preview__label">Risk Capacity</span>
                <div className="assessment-preview__val">
                  <RiskBadge profile={preview.riskCapacity} />
                  <span className="tabular-nums assessment-preview__pts">
                    {preview.capacityScore}/{preview.capacityMaxScore}
                  </span>
                </div>
              </div>
              <div>
                <span className="assessment-preview__label">Risk Tolerance</span>
                <div className="assessment-preview__val">
                  <RiskBadge profile={preview.riskTolerance} />
                  <span className="tabular-nums assessment-preview__pts">
                    {preview.toleranceScore}/{preview.toleranceMaxScore}
                  </span>
                </div>
              </div>
              <div>
                <span className="assessment-preview__label">Final Classification</span>
                <div className="assessment-preview__val">
                  <RiskBadge profile={preview.classification} />
                </div>
              </div>
            </div>

            <p className="assessment-preview__explanation">
              {preview.wasCappedByCapacity && (
                <ShieldAlert
                  size={14}
                  strokeWidth={2}
                  color="var(--color-amber-dark)"
                  style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }}
                  aria-hidden="true"
                />
              )}
              {preview.explanation}
            </p>
          </div>

          <div className="modal-panel__footer">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save assessment (in memory)
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
