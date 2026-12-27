import { Info, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { ClientGoal, GoalFormInput } from '../../types/clients';
import { formatINR } from '../../utils/formatters';
import { calculateGoalMetrics } from '../../utils/goalCalculations';
import { Button } from '../Button';

interface GoalFormModalProps {
  mode: 'add' | 'edit';
  initialGoal?: ClientGoal;
  onSave: (input: GoalFormInput) => void;
  onClose: () => void;
}

type GoalErrors = Partial<
  Record<'name' | 'targetAmountInr' | 'currentAmountInr' | 'targetDateIso', string>
>;

export function GoalFormModal({
  mode,
  initialGoal,
  onSave,
  onClose,
}: GoalFormModalProps) {
  const [name, setName] = useState(initialGoal?.name ?? '');
  const [targetText, setTargetText] = useState(
    initialGoal ? String(initialGoal.targetAmountInr) : '',
  );
  const [currentText, setCurrentText] = useState(
    initialGoal ? String(initialGoal.currentAmountInr) : '0',
  );
  const [targetDateIso, setTargetDateIso] = useState(
    initialGoal?.targetDateIso ?? '2030-06-01',
  );
  const [errors, setErrors] = useState<GoalErrors>({});

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const parsedTarget = Number(targetText);
  const parsedCurrent = Number(currentText);

  const previewMetrics =
    targetText.trim() !== '' &&
    !Number.isNaN(parsedTarget) &&
    parsedTarget > 0 &&
    !Number.isNaN(parsedCurrent) &&
    parsedCurrent >= 0 &&
    targetDateIso
      ? calculateGoalMetrics({
          targetAmountInr: parsedTarget,
          currentAmountInr: parsedCurrent,
          targetDateIso,
        })
      : null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: GoalErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = 'Enter a goal name (at least 2 characters).';
    }
    if (!targetText.trim() || Number.isNaN(parsedTarget) || parsedTarget <= 0) {
      nextErrors.targetAmountInr = 'Target amount must be a positive INR value.';
    }
    if (
      currentText.trim() === '' ||
      Number.isNaN(parsedCurrent) ||
      parsedCurrent < 0
    ) {
      nextErrors.currentAmountInr = 'Allocated savings cannot be negative.';
    }
    if (!targetDateIso.trim()) {
      nextErrors.targetDateIso = 'Choose a valid target date.';
    } else {
      const parsedDate = new Date(targetDateIso);
      if (Number.isNaN(parsedDate.getTime())) {
        nextErrors.targetDateIso = 'Enter a valid target date.';
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      name: name.trim(),
      targetAmountInr: Math.round(parsedTarget),
      currentAmountInr: Math.round(parsedCurrent),
      targetDateIso,
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-panel__header">
          <div>
            <h2 id="goal-form-title" className="modal-panel__title">
              {mode === 'add' ? 'Add Financial Goal' : 'Edit Financial Goal'}
            </h2>
            <p className="modal-panel__subtitle">
              Track allocated savings independently from total portfolio value.
            </p>
          </div>
          <button
            type="button"
            className="header-icon-btn"
            aria-label="Close goal form"
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        <form className="modal-panel__body" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="goal-name" className="form-label">
              Goal name <span aria-hidden="true">*</span>
            </label>
            <input
              id="goal-name"
              type="text"
              className={`form-input ${errors.name ? 'form-input--error' : ''}`}
              value={name}
              maxLength={80}
              placeholder="e.g., Child Higher Education"
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="goal-target" className="form-label">
                Target amount (INR) <span aria-hidden="true">*</span>
              </label>
              <input
                id="goal-target"
                type="number"
                min={1}
                step={1000}
                className={`form-input tabular-nums ${
                  errors.targetAmountInr ? 'form-input--error' : ''
                }`}
                value={targetText}
                placeholder="e.g., 2500000"
                onChange={(e) => {
                  setTargetText(e.target.value);
                  if (errors.targetAmountInr)
                    setErrors((prev) => ({ ...prev, targetAmountInr: undefined }));
                }}
              />
              {errors.targetAmountInr && (
                <span className="field-error">{errors.targetAmountInr}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="goal-current" className="form-label">
                Allocated savings (INR) <span aria-hidden="true">*</span>
              </label>
              <input
                id="goal-current"
                type="number"
                min={0}
                step={1000}
                className={`form-input tabular-nums ${
                  errors.currentAmountInr ? 'form-input--error' : ''
                }`}
                value={currentText}
                placeholder="e.g., 500000"
                onChange={(e) => {
                  setCurrentText(e.target.value);
                  if (errors.currentAmountInr)
                    setErrors((prev) => ({ ...prev, currentAmountInr: undefined }));
                }}
              />
              {errors.currentAmountInr && (
                <span className="field-error">{errors.currentAmountInr}</span>
              )}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="goal-date" className="form-label">
              Target date <span aria-hidden="true">*</span>
            </label>
            <input
              id="goal-date"
              type="date"
              className={`form-input tabular-nums ${
                errors.targetDateIso ? 'form-input--error' : ''
              }`}
              value={targetDateIso}
              onChange={(e) => {
                setTargetDateIso(e.target.value);
                if (errors.targetDateIso)
                  setErrors((prev) => ({ ...prev, targetDateIso: undefined }));
              }}
            />
            {errors.targetDateIso && (
              <span className="field-error">{errors.targetDateIso}</span>
            )}
          </div>

          {previewMetrics && (
            <div className="goal-preview-strip tabular-nums">
              <div>
                <span className="goal-preview-strip__label">Progress</span>
                <strong>{previewMetrics.progressPercent}%</strong>
              </div>
              <div>
                <span className="goal-preview-strip__label">Remaining</span>
                <strong>{formatINR(previewMetrics.remainingAmountInr)}</strong>
              </div>
              {previewMetrics.monthlySavingsRequiredInr !== null &&
                previewMetrics.remainingAmountInr > 0 && (
                  <div>
                    <span className="goal-preview-strip__label">
                      Simple monthly est.
                    </span>
                    <strong>{formatINR(previewMetrics.monthlySavingsRequiredInr)}/mo</strong>
                  </div>
                )}
            </div>
          )}

          <div className="modal-notice" role="note">
            <Info size={14} strokeWidth={1.85} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
            <span>
              Simple calculation excludes investment returns, inflation, taxes, and fees.
              Changes apply in memory for this session only.
            </span>
          </div>

          <div className="modal-panel__footer">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {mode === 'add' ? 'Add goal' : 'Save goal'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
