import { Info, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type {
  ClientFormInput,
  ClientRecord,
  InvestmentHorizon,
  RiskProfile,
} from '../../types/clients';
import type { SupportedLanguage } from '../../types/domain';
import { Button } from '../Button';

interface ClientFormModalProps {
  mode: 'add' | 'edit';
  initialClient?: ClientRecord;
  onSave: (input: ClientFormInput) => void;
  onClose: () => void;
}

const LANGUAGE_OPTIONS: SupportedLanguage[] = [
  'English',
  'Tamil',
  'Hindi',
  'Telugu',
  'Kannada',
];

const RISK_OPTIONS: RiskProfile[] = [
  'Not assessed',
  'Conservative',
  'Moderate',
  'Aggressive',
];

const HORIZON_OPTIONS: InvestmentHorizon[] = [
  'Short term (1–3 yrs)',
  'Medium term (3–7 yrs)',
  'Long term (7+ yrs)',
];

type FormErrors = Partial<Record<'name' | 'age' | 'occupation' | 'annualIncomeInr' | 'financialGoalsText', string>>;

export function ClientFormModal({
  mode,
  initialClient,
  onSave,
  onClose,
}: ClientFormModalProps) {
  const [name, setName] = useState(initialClient?.name ?? '');
  const [ageText, setAgeText] = useState(
    initialClient ? String(initialClient.age) : '',
  );
  const [occupation, setOccupation] = useState(initialClient?.occupation ?? '');
  const [incomeText, setIncomeText] = useState(
    initialClient ? String(initialClient.annualIncomeInr) : '',
  );
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(
    initialClient?.preferredLanguage ?? 'English',
  );
  const [financialGoalsText, setFinancialGoalsText] = useState(
    initialClient
      ? initialClient.goalSummaryNotes.join(', ') ||
          initialClient.goals.map((g) => g.name).join(', ')
      : '',
  );
  const [riskProfile, setRiskProfile] = useState<RiskProfile>(
    initialClient?.riskProfile ?? 'Moderate',
  );
  const [investmentHorizon, setInvestmentHorizon] = useState<InvestmentHorizon>(
    initialClient?.investmentHorizon ?? 'Long term (7+ yrs)',
  );
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const validate = (): { valid: boolean; parsedAge: number; parsedIncome: number } => {
    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const parsedAge = Number(ageText);
    const parsedIncome = Number(incomeText);

    if (trimmedName.length < 2) {
      nextErrors.name = 'Enter the client’s full name (at least 2 characters).';
    }

    if (!ageText.trim() || !Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 100) {
      nextErrors.age = 'Enter a valid age between 18 and 100.';
    }

    if (occupation.trim().length < 2) {
      nextErrors.occupation = 'Enter the client’s occupation.';
    }

    if (!incomeText.trim() || Number.isNaN(parsedIncome) || parsedIncome <= 0) {
      nextErrors.annualIncomeInr = 'Enter a positive annual income in INR.';
    }

    if (!financialGoalsText.trim()) {
      nextErrors.financialGoalsText = 'Add at least one financial goal.';
    }

    setErrors(nextErrors);
    return {
      valid: Object.keys(nextErrors).length === 0,
      parsedAge,
      parsedIncome,
    };
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const { valid, parsedAge, parsedIncome } = validate();
    if (!valid) return;

    onSave({
      name: name.trim(),
      age: parsedAge,
      occupation: occupation.trim(),
      annualIncomeInr: Math.round(parsedIncome),
      preferredLanguage,
      financialGoalsText: financialGoalsText.trim(),
      riskProfile,
      investmentHorizon,
    });
  };

  const title = mode === 'add' ? 'Add Synthetic Client' : `Edit ${initialClient?.name ?? 'Client'}`;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-panel__header">
          <div>
            <h2 id="client-form-title" className="modal-panel__title">
              {title}
            </h2>
            <p className="modal-panel__subtitle">
              Provide client financial context for the AI Assistant workspace.
            </p>
          </div>
          <button
            type="button"
            className="header-icon-btn"
            aria-label="Close client form"
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        <form className="modal-panel__body" onSubmit={handleSubmit} noValidate>
          <div className="modal-notice" role="note">
            <Info size={15} strokeWidth={1.85} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
            <span>
              In-memory demo state only — changes update this session across the Dashboard,
              directory, and AI Assistant, but are not permanently saved to a backend or
              browser storage.
            </span>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="client-name" className="form-label">
                Client name <span aria-hidden="true">*</span>
              </label>
              <input
                id="client-name"
                type="text"
                className={`form-input ${errors.name ? 'form-input--error' : ''}`}
                value={name}
                maxLength={70}
                placeholder="e.g., Arjun Krishnan"
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="client-age" className="form-label">
                Age <span aria-hidden="true">*</span>
              </label>
              <input
                id="client-age"
                type="number"
                min={18}
                max={100}
                step={1}
                className={`form-input tabular-nums ${errors.age ? 'form-input--error' : ''}`}
                value={ageText}
                placeholder="e.g., 35"
                onChange={(e) => {
                  setAgeText(e.target.value);
                  if (errors.age) setErrors((prev) => ({ ...prev, age: undefined }));
                }}
              />
              {errors.age && <span className="field-error">{errors.age}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="client-occupation" className="form-label">
                Occupation <span aria-hidden="true">*</span>
              </label>
              <input
                id="client-occupation"
                type="text"
                className={`form-input ${errors.occupation ? 'form-input--error' : ''}`}
                value={occupation}
                maxLength={70}
                placeholder="e.g., Civil Engineer"
                onChange={(e) => {
                  setOccupation(e.target.value);
                  if (errors.occupation)
                    setErrors((prev) => ({ ...prev, occupation: undefined }));
                }}
              />
              {errors.occupation && <span className="field-error">{errors.occupation}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="client-income" className="form-label">
                Annual income (INR) <span aria-hidden="true">*</span>
              </label>
              <input
                id="client-income"
                type="number"
                min={1}
                step={1000}
                className={`form-input tabular-nums ${
                  errors.annualIncomeInr ? 'form-input--error' : ''
                }`}
                value={incomeText}
                placeholder="e.g., 1800000"
                onChange={(e) => {
                  setIncomeText(e.target.value);
                  if (errors.annualIncomeInr)
                    setErrors((prev) => ({ ...prev, annualIncomeInr: undefined }));
                }}
              />
              {errors.annualIncomeInr && (
                <span className="field-error">{errors.annualIncomeInr}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="client-language" className="form-label">
                Preferred language
              </label>
              <select
                id="client-language"
                className="form-input"
                value={preferredLanguage}
                onChange={(e) =>
                  setPreferredLanguage(e.target.value as SupportedLanguage)
                }
              >
                {LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="client-risk" className="form-label">
                Existing risk profile
              </label>
              <select
                id="client-risk"
                className="form-input"
                value={riskProfile}
                onChange={(e) => setRiskProfile(e.target.value as RiskProfile)}
              >
                {RISK_OPTIONS.map((risk) => (
                  <option key={risk} value={risk}>
                    {risk}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="client-horizon" className="form-label">
              Investment horizon
            </label>
            <select
              id="client-horizon"
              className="form-input"
              value={investmentHorizon}
              onChange={(e) =>
                setInvestmentHorizon(e.target.value as InvestmentHorizon)
              }
            >
              {HORIZON_OPTIONS.map((horizon) => (
                <option key={horizon} value={horizon}>
                  {horizon}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="client-goals" className="form-label">
              Financial goals <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="client-goals"
              rows={2}
              className={`form-input form-textarea ${
                errors.financialGoalsText ? 'form-input--error' : ''
              }`}
              value={financialGoalsText}
              placeholder="Comma-separated goals, e.g., Retirement corpus, Child education"
              onChange={(e) => {
                setFinancialGoalsText(e.target.value);
                if (errors.financialGoalsText)
                  setErrors((prev) => ({ ...prev, financialGoalsText: undefined }));
              }}
            />
            {errors.financialGoalsText ? (
              <span className="field-error">{errors.financialGoalsText}</span>
            ) : (
              <span className="field-hint">
                Separate multiple goals with commas. Use synthetic details only.
              </span>
            )}
          </div>

          <div className="modal-panel__footer">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {mode === 'add' ? 'Add client' : 'Save changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
