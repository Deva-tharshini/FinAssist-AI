import {
  CheckCircle2,
  Mail,
  MessageSquareText,
  Pencil,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProductById } from '../../data/mockPartners';
import {
  evaluateTaskPriority,
  formatShortCalendarDate,
} from '../../services/taskPriorityService';
import type { ClientRecord } from '../../types/clients';
import type { FollowUpTask } from '../../types/followUps';
import { FOLLOW_UP_CATEGORY_LABELS } from '../../types/followUps';
import { Button } from '../Button';
import { StatusBadge } from '../StatusBadge';

interface FollowUpDetailModalProps {
  task: FollowUpTask;
  client: ClientRecord | undefined;
  onEdit: () => void;
  onComplete: (notes: string) => void;
  onReopen: () => void;
  onDelete: () => void;
  onDraftMessage: () => void;
  onAskAi: () => void;
  onClose: () => void;
}

export function FollowUpDetailModal({
  task,
  client,
  onEdit,
  onComplete,
  onReopen,
  onDelete,
  onDraftMessage,
  onAskAi,
  onClose,
}: FollowUpDetailModalProps) {
  const [completionNotes, setCompletionNotes] = useState(task.completionNotes);
  const [showCompleteForm, setShowCompleteForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const product = task.productId ? getProductById(task.productId) : undefined;
  const computed = evaluateTaskPriority({
    dueDateIso: task.dueDateIso,
    isCritical: task.isCritical,
    criticalReason: task.criticalReason,
    isCompleted: task.status === 'completed',
  });

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fu-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel--wide">
        <div className="modal-panel__header">
          <div style={{ minWidth: 0 }}>
            <div className="client-hero-card__name-row">
              <h2 id="fu-detail-title" className="modal-panel__title">
                {task.title}
              </h2>
              <StatusBadge
                variant={task.status === 'completed' ? 'verified' : computed.priority}
                label={task.status === 'completed' ? 'Completed' : computed.label}
              />
            </div>
            <p className="modal-panel__subtitle">
              {FOLLOW_UP_CATEGORY_LABELS[task.category]} · {task.id.toUpperCase()}
            </p>
          </div>
          <button
            type="button"
            className="header-icon-btn"
            aria-label="Close task details"
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-panel__body">
          {task.description && <p className="fu-detail-desc">{task.description}</p>}

          <dl className="info-dl">
            <div className="info-dl__row">
              <dt>Client</dt>
              <dd>
                {client ? (
                  <Link to={`/clients/${client.id}`} className="inline-link" onClick={onClose}>
                    {client.name} ({client.riskProfile})
                  </Link>
                ) : (
                  task.clientId.toUpperCase()
                )}
              </dd>
            </div>
            <div className="info-dl__row">
              <dt>Associated Product</dt>
              <dd>
                {product ? (
                  <Link to={`/products/${product.id}`} className="inline-link" onClick={onClose}>
                    {product.name}
                  </Link>
                ) : (
                  'None'
                )}
              </dd>
            </div>
            <div className="info-dl__row">
              <dt>Due Date</dt>
              <dd className="tabular-nums">
                {task.dueDateIso
                  ? `${formatShortCalendarDate(task.dueDateIso)} (${computed.dueLabel})`
                  : 'No due date'}
              </dd>
            </div>
            <div className="info-dl__row">
              <dt>Priority Calculation</dt>
              <dd>{task.status === 'completed' ? 'Completed (excluded from pending)' : computed.reason}</dd>
            </div>
            <div className="info-dl__row">
              <dt>Communication Preference</dt>
              <dd>
                {task.communicationPreference} · {task.preferredLanguage}
              </dd>
            </div>
          </dl>

          {task.status === 'completed' && task.completionNotes && (
            <div className="fu-completion-box">
              <strong>Completion notes:</strong> {task.completionNotes}
            </div>
          )}

          {/* Action Buttons */}
          <div className="fu-detail-actions">
            {client && (
              <Button
                variant="primary"
                size="sm"
                icon={<Mail size={14} strokeWidth={2} aria-hidden="true" />}
                onClick={onDraftMessage}
              >
                Draft follow-up message
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              icon={<MessageSquareText size={14} strokeWidth={2} aria-hidden="true" />}
              onClick={onAskAi}
            >
              Ask AI about this follow-up
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Pencil size={14} strokeWidth={2} aria-hidden="true" />}
              onClick={onEdit}
            >
              Edit
            </Button>

            {task.status === 'pending' ? (
              <Button
                variant="secondary"
                size="sm"
                icon={<CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />}
                onClick={() => setShowCompleteForm((prev) => !prev)}
              >
                Mark complete
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                icon={<RotateCcw size={14} strokeWidth={2} aria-hidden="true" />}
                onClick={onReopen}
              >
                Reopen
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              icon={<Trash2 size={14} strokeWidth={2} aria-hidden="true" />}
              onClick={() => setConfirmDelete(true)}
            >
              Delete
            </Button>
          </div>

          {showCompleteForm && task.status === 'pending' && (
            <div className="fu-inline-panel">
              <label htmlFor="fu-complete-notes" className="form-label">
                Completion notes (optional)
              </label>
              <textarea
                id="fu-complete-notes"
                rows={2}
                className="form-input form-textarea"
                placeholder="Summarize outcome (do not fabricate message delivery)"
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
              />
              <div className="fu-inline-panel__actions">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowCompleteForm(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    onComplete(completionNotes);
                    setShowCompleteForm(false);
                  }}
                >
                  Confirm complete
                </Button>
              </div>
            </div>
          )}

          {confirmDelete && (
            <div className="fu-inline-panel fu-inline-panel--danger" role="alertdialog" aria-label="Confirm task deletion">
              <p className="fu-inline-panel__text">
                Delete &ldquo;{task.title}&rdquo; from this in-memory session? This action
                cannot be undone.
              </p>
              <div className="fu-inline-panel__actions">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  onClick={onDelete}
                >
                  Delete task
                </button>
              </div>
            </div>
          )}

          {/* Activity History */}
          <div className="fu-history">
            <h3 className="fu-history__title">Activity History (Demo)</h3>
            <ul className="fu-history__list">
              {task.activityHistory.map((ev) => (
                <li key={ev.id} className="fu-history__item">
                  <span className="fu-history__action">{ev.action}</span>
                  <span className="fu-history__time tabular-nums">
                    {ev.timestampLabel}
                  </span>
                  {ev.note && <span className="fu-history__note">{ev.note}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
