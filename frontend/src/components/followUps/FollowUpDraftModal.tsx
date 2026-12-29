import {
  AlertTriangle,
  Check,
  Copy,
  Globe2,
  Info,
  Lock,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { getInstitutionById, getProductById } from '../../data/mockPartners';
import { useSafetyRecords } from '../../hooks/useSafetyRecords';
import { useWorkspace } from '../../hooks/useWorkspace';
import {
  buildFollowUpDraft,
  checkFollowUpDraftSafety,
} from '../../services/followUpService';
import {
  createClientSnapshot,
  createProductSnapshot,
} from '../../services/safetyService';
import type { AssistantMessage, ChatLanguage } from '../../types/assistant';
import type { ClientRecord } from '../../types/clients';
import type { FollowUpTask } from '../../types/followUps';
import { Button } from '../Button';
import { DecisionPassportPanel } from '../DecisionPassportPanel';
import { StatusBadge } from '../StatusBadge';

interface FollowUpDraftModalProps {
  task: FollowUpTask;
  client: ClientRecord;
  onClose: () => void;
}

const AI_SUPPORTED_LANGUAGES: readonly ChatLanguage[] = ['English', 'Tamil', 'Hindi'];

function isSupported(lang: string): lang is ChatLanguage {
  return AI_SUPPORTED_LANGUAGES.includes(lang as ChatLanguage);
}

export function FollowUpDraftModal({
  task,
  client,
  onClose,
}: FollowUpDraftModalProps) {
  const { agent } = useWorkspace();
  const { recordAssessment } = useSafetyRecords();

  const initialChatLang: ChatLanguage | '' = isSupported(client.preferredLanguage)
    ? client.preferredLanguage
    : '';
  const clientSupported = initialChatLang !== '';
  const [selectedLanguage, setSelectedLanguage] = useState<ChatLanguage | ''>(
    initialChatLang,
  );
  const [variant, setVariant] = useState(0);
  const [draftText, setDraftText] = useState(() =>
    initialChatLang
      ? buildFollowUpDraft({
          task,
          client,
          language: initialChatLang,
          variant: 0,
        })
      : '',
  );
  const [safetyResult, setSafetyResult] = useState<AssistantMessage | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isSafetyStale, setIsSafetyStale] = useState(true);
  const [isPassportOpen, setIsPassportOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedAlt, setCopiedAlt] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleLanguageChange = (nextLang: ChatLanguage | '') => {
    setSelectedLanguage(nextLang);
    setSafetyResult(null);
    setIsSafetyStale(true);
    setCopied(false);
    if (nextLang) {
      setDraftText(
        buildFollowUpDraft({ task, client, language: nextLang, variant: 0 }),
      );
      setVariant(0);
    } else {
      setDraftText('');
    }
  };

  const handleRegenerate = () => {
    if (!selectedLanguage) return;
    const nextVariant = variant + 1;
    setVariant(nextVariant);
    setDraftText(
      buildFollowUpDraft({
        task,
        client,
        language: selectedLanguage,
        variant: nextVariant,
      }),
    );
    setSafetyResult(null);
    setIsSafetyStale(true);
    setCopied(false);
  };

  const handleDraftChange = (value: string) => {
    setDraftText(value);
    // Any edit strictly invalidates the previous safety check result
    setSafetyResult(null);
    setIsSafetyStale(true);
    setCopied(false);
  };

  const handleRunSafetyCheck = async () => {
    if (!selectedLanguage || !draftText.trim() || isChecking) return;
    setIsChecking(true);
    try {
      const result = await checkFollowUpDraftSafety({
        draftText,
        task,
        client,
        language: selectedLanguage,
      });
      const product = task.productId ? getProductById(task.productId) : undefined;
      const inst = product ? getInstitutionById(product.institutionId) : undefined;
      // Store the EXACT submitted follow-up draft in Safety Center history
      recordAssessment({
        sourceModule: 'Follow-up Draft',
        sourceRefId: task.id,
        originalInput: `Follow-up draft for: ${task.title}`,
        assessedSnapshot: draftText,
        assessedTargetLabel: 'Submitted follow-up draft',
        message: result,
        clientSnapshot: createClientSnapshot(client),
        productSnapshot: createProductSnapshot(product, inst?.name),
      });
      setSafetyResult(result);
      setIsSafetyStale(false);
      setIsPassportOpen(result.safetyStatus === 'blocked');
    } finally {
      setIsChecking(false);
    }
  };

  const isBlocked = safetyResult?.safetyStatus === 'blocked';
  const canCopyDraft =
    Boolean(safetyResult) && !isSafetyStale && !isBlocked && draftText.trim().length > 0;

  const handleCopy = async (text: string, isAlternative = false) => {
    if (!isAlternative && !canCopyDraft) return;
    try {
      await navigator.clipboard.writeText(text);
      if (isAlternative) {
        setCopiedAlt(true);
        window.setTimeout(() => setCopiedAlt(false), 1800);
      } else {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="draft-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel--wide">
        <div className="modal-panel__header">
          <div>
            <h2 id="draft-modal-title" className="modal-panel__title">
              Draft Follow-up Message (Mock)
            </h2>
            <p className="modal-panel__subtitle">
              {client.name} · {task.title} — review and check safety before copying.
            </p>
          </div>
          <button
            type="button"
            className="header-icon-btn"
            aria-label="Close message draft"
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
              Demonstration draft only — no SMS, WhatsApp, or email is sent, and copying
              does not mark the task completed. Uses the shared mock Safety Firewall.
            </span>
          </div>

          <div className="draft-controls">
            <label className="chat-select-wrap" htmlFor="draft-lang-select">
              <Globe2 size={14} strokeWidth={1.85} aria-hidden="true" />
              <span className="chat-select-prefix">Draft language</span>
              <select
                id="draft-lang-select"
                className="chat-select"
                value={selectedLanguage}
                onChange={(e) =>
                  handleLanguageChange(e.target.value as ChatLanguage | '')
                }
              >
                {selectedLanguage === '' && (
                  <option value="">Select supported language…</option>
                )}
                {AI_SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </label>

            <Button
              variant="secondary"
              size="sm"
              icon={<RefreshCw size={14} strokeWidth={2} aria-hidden="true" />}
              disabled={!selectedLanguage}
              onClick={handleRegenerate}
            >
              Regenerate draft
            </Button>
          </div>

          {!clientSupported && (
            <div className="chat-lang-warning" role="alert" style={{ borderRadius: 8 }}>
              <AlertTriangle size={15} strokeWidth={2} aria-hidden="true" />
              <span>
                {client.name} prefers <strong>{client.preferredLanguage}</strong>, which
                is not yet supported in this mock draft generator (supported:{' '}
                {AI_SUPPORTED_LANGUAGES.join(', ')}). Agent working languages:{' '}
                {agent.supportedLanguages.join(', ')}. Choose a supported language above.
              </span>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="draft-textarea" className="form-label">
              Editable draft message
            </label>
            <textarea
              id="draft-textarea"
              rows={6}
              className="form-input form-textarea"
              value={draftText}
              disabled={!selectedLanguage}
              placeholder={
                selectedLanguage
                  ? 'Edit your draft message…'
                  : 'Select a supported language above to generate a draft.'
              }
              onChange={(e) => handleDraftChange(e.target.value)}
            />
            {isSafetyStale && selectedLanguage && (
              <span className="field-hint">
                Run &ldquo;Check draft safety&rdquo; after editing to enable copying.
              </span>
            )}
          </div>

          {/* Safety Check Action & Result */}
          <div className="draft-safety-bar">
            <Button
              variant="secondary"
              size="sm"
              icon={<ShieldCheck size={14} strokeWidth={2} aria-hidden="true" />}
              disabled={!selectedLanguage || !draftText.trim() || isChecking}
              onClick={() => void handleRunSafetyCheck()}
            >
              {isChecking ? 'Checking draft…' : 'Check draft safety (Mock)'}
            </Button>

            {safetyResult?.safetyStatus && !isSafetyStale && (
              <StatusBadge
                variant={safetyResult.safetyStatus}
                label={
                  safetyResult.safetyStatus === 'blocked'
                    ? 'Blocked (Mock)'
                    : safetyResult.safetyStatus === 'needs_review'
                      ? 'Needs review (Mock)'
                      : 'Passed (Mock)'
                }
                showIcon
              />
            )}
          </div>

          {safetyResult && !isSafetyStale && (
            <div className="draft-safety-result">
              {safetyResult.saferAlternative && (
                <div className="safer-alt-box" role="note">
                  <div className="safer-alt-box__head">
                    <span className="safer-alt-box__title">
                      <ShieldCheck size={14} strokeWidth={2} aria-hidden="true" />
                      <span>Safer Alternative Wording</span>
                    </span>
                    <button
                      type="button"
                      className="chat-inline-btn"
                      onClick={() =>
                        void handleCopy(safetyResult.saferAlternative!, true)
                      }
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
                  <p className="safer-alt-box__text">{safetyResult.saferAlternative}</p>
                </div>
              )}

              {safetyResult.decisionPassport && (
                <DecisionPassportPanel
                  id={`draft-passport-${task.id}`}
                  passport={safetyResult.decisionPassport}
                  isExpanded={isPassportOpen}
                  onToggle={() => setIsPassportOpen((prev) => !prev)}
                />
              )}
            </div>
          )}

          <div className="modal-panel__footer">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>

            {isBlocked && !isSafetyStale ? (
              <span className="chat-action-disabled">
                <Lock size={13} strokeWidth={2} aria-hidden="true" />
                <span>Copy disabled for blocked draft</span>
              </span>
            ) : (
              <Button
                variant="primary"
                icon={<Copy size={14} strokeWidth={2} aria-hidden="true" />}
                disabled={!canCopyDraft}
                onClick={() => void handleCopy(draftText)}
                title={
                  !canCopyDraft
                    ? 'Run mock safety check after editing before copying'
                    : 'Copy reviewed draft'
                }
              >
                {copied ? 'Copied' : 'Copy reviewed draft'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
