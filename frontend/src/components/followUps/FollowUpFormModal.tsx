import { Info, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { SHARED_PRODUCTS } from '../../data/mockPartners';
import { useClients } from '../../hooks/useClients';
import { evaluateTaskPriority } from '../../services/taskPriorityService';
import type {
  CommunicationPreference,
  FollowUpFormInput,
  FollowUpTask,
  FollowUpTaskCategory,
} from '../../types/followUps';
import { FOLLOW_UP_CATEGORY_LABELS } from '../../types/followUps';
import { Button } from '../Button';
import { StatusBadge } from '../StatusBadge';

interface FollowUpFormModalProps {
  mode: 'create' | 'edit';
  initialTask?: FollowUpTask;
  preselectedClientId?: string;
  onSave: (input: FollowUpFormInput) => void;
  onClose: () => void;
}

const COMM_OPTIONS: CommunicationPreference[] = [
  'Phone Call',
  'In-Person Meeting',
  'Email Draft',
  'Messaging Draft',
];

const CATEGORY_ENTRIES = Object.entries(FOLLOW_UP_CATEGORY_LABELS) as Array<
  [FollowUpTaskCategory, string]
>;

type FormErrors = Partial<
  Record<'title' | 'clientId' | 'criticalReason', string>
>;

export function FollowUpFormModal({
  mode,
  initialTask,
  preselectedClientId,
  onSave,
  onClose,
}: FollowUpFormModalProps) {
  const { clients } = useClients();

  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [description, setDescription] = useState(initialTask?.description ?? '');
  const [clientId, setClientId] = useState(
    initialTask?.clientId ?? preselectedClientId ?? '',
  );
  const [productId, setProductId] = useState(initialTask?.productId ?? '');
  const [category, setCategory] = useState<FollowUpTaskCategory>(
    initialTask?.category ?? 'client_communication',
  );
  const [dueDateIso, setDueDateIso] = useState(initialTask?.dueDateIso ?? '');
  const [communicationPreference, setCommunicationPreference] =
    useState<CommunicationPreference>(
      initialTask?.communicationPreference ?? 'Phone Call',
    );
  const [isCritical, setIsCritical] = useState(initialTask?.isCritical ?? false);
  const [criticalReason, setCriticalReason] = useState(
    initialTask?.criticalReason ?? '',
  );
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const livePriority = useMemo(
    () =>
      evaluateTaskPriority({
        dueDateIso: dueDateIso || null,
        isCritical,
        criticalReason: isCritical ? criticalReason : '',
        isCompleted: false,
      }),
    [dueDateIso, isCritical, criticalReason],
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (title.trim().length < 3) {
      nextErrors.title = 'Enter a task title (at least 3 characters).';
    }
    if (!clientId) {
      nextErrors.clientId = 'Select a synthetic client.';
    }
    if (isCritical && criticalReason.trim().length < 5) {
      nextErrors.criticalReason =
        'Provide a brief coverage or compliance reason to mark this task critical.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      title: title.trim(),
      description: description.trim(),
      clientId,
      productId: productId || null,
      category,
      dueDateIso: dueDateIso.trim() || null,
      communicationPreference,
      isCritical,
      criticalReason: isCritical ? criticalReason.trim() : '',
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fu-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-panel__header">
          <div>
            <h2 id="fu-form-title" className="modal-panel__title">
              {mode === 'create' ? 'Create Follow-up' : 'Edit Follow-up'}
            </h2>
            <p className="modal-panel__subtitle">
              Priority is calculated automatically from the due date and critical flag.
            </p>
          </div>
          <button
            type="button"
            className="header-icon-btn"
            aria-label="Close follow-up form"
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        <form className="modal-panel__body" onSubmit={handleSubmit} noValidate>
          <div className="modal-notice" role="note">
            <Info
              size={15}
              strokeWidth={1.85}
              style={{ flexShrink: 0, marginTop: 1 }}
              aria-hidden="true"
            />
            <span>
              In-memory demo state only — creating or editing a follow-up updates
              Dashboard, Client Management, and Follow-ups for this session only.
            </span>
          </div>

          <div className="form-field">
            <label htmlFor="fu-title" className="form-label">
              Task title <span aria-hidden="true">*</span>
            </label>
            <input
              id="fu-title"
              type="text"
              className={`form-input ${errors.title ? 'form-input--error' : ''}`}
              value={title}
              maxLength={90}
              placeholder="e.g., Health floater renewal checklist call"
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="fu-desc" className="form-label">
              Description
            </label>
            <textarea
              id="fu-desc"
              rows={2}
              className="form-input form-textarea"
              value={description}
              maxLength={320}
              placeholder="Optional discussion points or verification checklist"
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="fu-client" className="form-label">
                Client <span aria-hidden="true">*</span>
              </label>
              <select
                id="fu-client"
                className={`form-input ${errors.clientId ? 'form-input--error' : ''}`}
                value={clientId}
                onChange={(e) => {
                  setClientId(e.target.value);
                  if (errors.clientId)
                    setErrors((prev) => ({ ...prev, clientId: undefined }));
                }}
              >
                <option value="">Select client…</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} ({client.id.toUpperCase()})
                  </option>
                ))}
              </select>
              {errors.clientId && <span className="field-error">{errors.clientId}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="fu-product" className="form-label">
                Associated product (optional)
              </label>
              <select
                id="fu-product"
                className="form-input"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              >
                <option value="">None</option>
                {SHARED_PRODUCTS.map((prod) => (
                  <option key={prod.id} value={prod.id}>
                    {prod.name} ({prod.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="fu-category" className="form-label">
                Category
              </label>
              <select
                id="fu-category"
                className="form-input"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as FollowUpTaskCategory)
                }
              >
                {CATEGORY_ENTRIES.map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="fu-comm" className="form-label">
                Communication preference
              </label>
              <select
                id="fu-comm"
                className="form-input"
                value={communicationPreference}
                onChange={(e) =>
                  setCommunicationPreference(e.target.value as CommunicationPreference)
                }
              >
                {COMM_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="fu-due" className="form-label">
              Due date (optional)
            </label>
            <div className="fu-due-row">
              <input
                id="fu-due"
                type="date"
                className="form-input tabular-nums"
                value={dueDateIso}
                onChange={(e) => setDueDateIso(e.target.value)}
              />
              {dueDateIso && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setDueDateIso('')}
                >
                  Clear date
                </Button>
              )}
            </div>
          </div>

          {/* Explicit Critical Coverage / Compliance Override */}
          <div className="fu-critical-box">
            <label className="fu-checkbox-label">
              <input
                type="checkbox"
                checked={isCritical}
                onChange={(e) => {
                  setIsCritical(e.target.checked);
                  if (!e.target.checked && errors.criticalReason) {
                    setErrors((prev) => ({ ...prev, criticalReason: undefined }));
                  }
                }}
              />
              <span>Mark as explicit critical coverage or compliance task</span>
            </label>

            {isCritical && (
              <div className="form-field" style={{ marginTop: 8 }}>
                <label htmlFor="fu-critical-reason" className="form-label">
                  Critical reason (required) <span aria-hidden="true">*</span>
                </label>
                <input
                  id="fu-critical-reason"
                  type="text"
                  className={`form-input ${
                    errors.criticalReason ? 'form-input--error' : ''
                  }`}
                  value={criticalReason}
                  maxLength={140}
                  placeholder="e.g., Grace period ending — coverage lapse risk"
                  onChange={(e) => {
                    setCriticalReason(e.target.value);
                    if (errors.criticalReason)
                      setErrors((prev) => ({ ...prev, criticalReason: undefined }));
                  }}
                />
                {errors.criticalReason && (
                  <span className="field-error">{errors.criticalReason}</span>
                )}
              </div>
            )}
          </div>

          {/* Live Calculated Priority Preview */}
          <div className="goal-preview-strip" role="status" aria-live="polite">
            <div>
              <span className="goal-preview-strip__label">Calculated Priority</span>
              <div style={{ marginTop: 4 }}>
                <StatusBadge variant={livePriority.priority} label={livePriority.label} />
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 160 }}>
              <span className="goal-preview-strip__label">Reason</span>
              <strong>{livePriority.reason}</strong>
            </div>
          </div>

          <div className="modal-panel__footer">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {mode === 'create' ? 'Create follow-up' : 'Save changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
