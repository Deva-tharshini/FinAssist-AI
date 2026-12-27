import {
  BookOpen,
  Check,
  Copy,
  Lock,
  ShieldCheck,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import type { AssistantMessage } from '../types/assistant';
import { DecisionPassportPanel } from './DecisionPassportPanel';
import { StatusBadge } from './StatusBadge';

interface ChatMessageBubbleProps {
  message: AssistantMessage;
}

const SAFETY_LABELS = {
  verified: 'Passed (Mock)',
  needs_review: 'Needs review (Mock)',
  blocked: 'Blocked (Mock)',
} as const;

export function ChatMessageBubble({ message }: ChatMessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [copiedAlt, setCopiedAlt] = useState(false);
  const [isPassportOpen, setIsPassportOpen] = useState(
    message.safetyStatus === 'blocked',
  );
  const [openCitationId, setOpenCitationId] = useState<string | null>(null);

  const isBlocked = message.safetyStatus === 'blocked';

  const handleCopy = async (text: string, isAlternative = false) => {
    if (!isAlternative && isBlocked) return;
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
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  if (message.role === 'user') {
    return (
      <article className="chat-msg chat-msg--user" aria-label="Your message">
        <div className="chat-bubble chat-bubble--user">
          <p className="chat-bubble__text">{message.content}</p>
        </div>
        <span className="chat-msg__meta tabular-nums">
          {message.timestampLabel} · {message.language}
        </span>
      </article>
    );
  }

  return (
    <article
      className="chat-msg chat-msg--assistant"
      aria-label="Mock assistant response"
    >
      <div className="chat-assistant-head">
        <span className="chat-assistant-name">FinAssist AI</span>
        {message.safetyStatus && (
          <StatusBadge
            variant={message.safetyStatus}
            label={SAFETY_LABELS[message.safetyStatus]}
            showIcon
          />
        )}
        <span className="chat-assistant-time tabular-nums">
          {message.timestampLabel} · {message.language}
        </span>
      </div>

      <div
        className={`chat-bubble chat-bubble--assistant ${
          isBlocked ? 'chat-bubble--blocked' : ''
        }`}
      >
        <p className="chat-bubble__text">{message.content}</p>

        {/* Safer Alternative Response — always copyable */}
        {message.saferAlternative && (
          <div className="safer-alt-box" role="note">
            <div className="safer-alt-box__head">
              <span className="safer-alt-box__title">
                <ShieldCheck size={15} strokeWidth={2} aria-hidden="true" />
                <span>Safer Alternative Wording</span>
              </span>
              <button
                type="button"
                className="chat-inline-btn"
                onClick={() => handleCopy(message.saferAlternative!, true)}
                aria-label="Copy safer alternative wording"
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
            <p className="safer-alt-box__text">{message.saferAlternative}</p>
          </div>
        )}

        {/* Synthetic Reference Citations */}
        {message.citations && message.citations.length > 0 && (
          <div className="citations-block">
            <p className="citations-block__label">
              <BookOpen size={13} strokeWidth={1.85} aria-hidden="true" />
              <span>Synthetic References</span>
            </p>
            <div className="citations-list">
              {message.citations.map((cit) => {
                const isOpen = openCitationId === cit.id;
                return (
                  <div key={cit.id} className="citation-item">
                    <button
                      type="button"
                      className={`citation-chip ${isOpen ? 'citation-chip--active' : ''}`}
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenCitationId((prev) => (prev === cit.id ? null : cit.id))
                      }
                    >
                      <span>{cit.documentTitle}</span>
                      <span className="citation-chip__section">{cit.section}</span>
                    </button>
                    {isOpen && (
                      <div className="citation-excerpt">
                        <span className="citation-excerpt__type">{cit.sourceType}</span>
                        <p>{cit.excerpt}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Expandable Decision Passport */}
        {message.decisionPassport && (
          <DecisionPassportPanel
            id={`passport-${message.id}`}
            passport={message.decisionPassport}
            isExpanded={isPassportOpen}
            onToggle={() => setIsPassportOpen((prev) => !prev)}
          />
        )}
      </div>

      {/* Assistant Message Actions — Blocked content cannot be copied or read aloud */}
      <div className="chat-msg__actions">
        {isBlocked ? (
          <span
            className="chat-action-disabled"
            title="Blocked claims cannot be copied through app actions. Use the safer alternative instead."
          >
            <Lock size={13} strokeWidth={2} aria-hidden="true" />
            <span>Copy disabled for blocked response</span>
          </span>
        ) : (
          <button
            type="button"
            className="chat-action-btn"
            onClick={() => handleCopy(message.content)}
            aria-label="Copy response"
          >
            {copied ? (
              <>
                <Check size={14} strokeWidth={2} aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={14} strokeWidth={1.85} aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          className="chat-action-btn chat-action-btn--unavailable"
          disabled
          aria-disabled="true"
          title={
            isBlocked
              ? 'Read-aloud disabled for blocked claims'
              : 'Voice playback unavailable — Sarvam AI text-to-speech is not connected'
          }
        >
          <VolumeX size={14} strokeWidth={1.85} aria-hidden="true" />
          <span>{isBlocked ? 'Audio blocked' : 'Voice unavailable'}</span>
        </button>
      </div>
    </article>
  );
}
