import {
  AlertCircle,
  Globe2,
  History,
  Info,
  MessageSquarePlus,
  Mic,
  RefreshCw,
  Send,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ChatMessageBubble } from '../components/ChatMessageBubble';
import {
  CLIENT_CONTEXT_OPTIONS,
  SUGGESTED_QUESTIONS,
} from '../data/mockAssistant';
import { useWorkspace } from '../hooks/useWorkspace';
import { mockAssistantService } from '../services/assistantService';
import type {
  AssistantMessage,
  ChatConversation,
  ChatLanguage,
} from '../types/assistant';

const LANGUAGES: ChatLanguage[] = ['English', 'Tamil', 'Hindi'];

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AssistantPage() {
  const { preferences } = useWorkspace();

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [language, setLanguage] = useState<ChatLanguage>(preferences.appLanguage);
  const [clientContextId, setClientContextId] = useState<string>('');
  const [input, setInput] = useState('');
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const idCounterRef = useRef(0);

  const createLocalId = (prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${idCounterRef.current}`;
  };

  useEffect(() => {
    let mounted = true;
    mockAssistantService
      .listConversations()
      .then((list) => {
        if (!mounted) return;
        setConversations(list);
        if (list.length > 0) {
          setActiveId(list[0].id);
          setLanguage(list[0].language);
          setClientContextId(list[0].clientContextId ?? '');
        }
      })
      .finally(() => {
        if (mounted) setIsLoadingHistory(false);
      });

    return () => {
      mounted = false;
      abortRef.current?.abort();
    };
  }, []);

  const activeConversation =
    conversations.find((conv) => conv.id === activeId) ?? null;

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeConversation?.messages.length, isSending]);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
  }, [input]);

  const showVoiceUnavailable = (source: 'mic' | 'tts') => {
    setVoiceNotice(
      source === 'mic'
        ? 'Voice input is unavailable in this frontend preview. Sarvam AI speech-to-text will be integrated through the FastAPI backend.'
        : 'Audio playback is unavailable in this frontend preview. Sarvam AI text-to-speech will be integrated through the FastAPI backend.',
    );
  };

  const handleNewChat = () => {
    abortRef.current?.abort();
    setActiveId(null);
    setLanguage(preferences.appLanguage);
    setClientContextId('');
    setInput('');
    setSendError(null);
    setLastFailedPrompt(null);
    setVoiceNotice(null);
    setIsHistoryOpen(false);
    textareaRef.current?.focus();
  };

  const handleSelectConversation = (conv: ChatConversation) => {
    abortRef.current?.abort();
    setActiveId(conv.id);
    setLanguage(conv.language);
    setClientContextId(conv.clientContextId ?? '');
    setSendError(null);
    setLastFailedPrompt(null);
    setVoiceNotice(null);
    setIsHistoryOpen(false);
  };

  const handleSend = async (promptOverride?: string) => {
    const prompt = (promptOverride ?? input).trim();
    if (!prompt || isSending) return;

    setInput('');
    setSendError(null);
    setLastFailedPrompt(null);
    setVoiceNotice(null);

    const timestampIso = new Date().toISOString();
    const userMessage: AssistantMessage = {
      id: createLocalId('user'),
      role: 'user',
      content: prompt,
      language,
      timestampIso,
      timestampLabel: nowTimeLabel(),
      isSyntheticMock: true,
      clientContextId: clientContextId || undefined,
    };

    let targetConversationId = activeId;

    if (!targetConversationId) {
      targetConversationId = createLocalId('conv');
      const newConversation: ChatConversation = {
        id: targetConversationId,
        title: prompt.length > 40 ? `${prompt.slice(0, 40)}…` : prompt,
        language,
        clientContextId: clientContextId || null,
        updatedLabel: 'Just now',
        messages: [userMessage],
      };
      setConversations((prev) => [newConversation, ...prev]);
      setActiveId(targetConversationId);
    } else {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === targetConversationId
            ? {
                ...conv,
                language,
                clientContextId: clientContextId || null,
                updatedLabel: 'Just now',
                messages: [...conv.messages, userMessage],
              }
            : conv,
        ),
      );
    }

    setIsSending(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const reply = await mockAssistantService.sendMessage({
        conversationId: targetConversationId,
        prompt,
        language,
        clientContextId: clientContextId || null,
        signal: controller.signal,
      });

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === targetConversationId
            ? {
                ...conv,
                updatedLabel: 'Just now',
                messages: [...conv.messages, reply],
              }
            : conv,
        ),
      );
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setSendError(
        err instanceof Error
          ? err.message
          : 'Unable to generate synthetic preview reply.',
      );
      setLastFailedPrompt(prompt);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  const selectedClient = CLIENT_CONTEXT_OPTIONS.find(
    (item) => item.id === clientContextId,
  );

  const suggestions = SUGGESTED_QUESTIONS[language];

  return (
    <div className="chat-workspace">
      {/* Mobile backdrop for conversation history drawer */}
      {isHistoryOpen && (
        <div
          className="chat-drawer-backdrop"
          onClick={() => setIsHistoryOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Conversation History Panel */}
      <aside
        className={`chat-sidebar ${isHistoryOpen ? 'chat-sidebar--open' : ''}`}
        aria-label="Conversation history"
      >
        <div className="chat-sidebar__top">
          <button
            type="button"
            className="btn btn--primary chat-new-btn"
            onClick={handleNewChat}
          >
            <MessageSquarePlus size={16} strokeWidth={2} aria-hidden="true" />
            <span>New chat</span>
          </button>

          <button
            type="button"
            className="header-icon-btn chat-sidebar__close"
            aria-label="Close conversation history"
            onClick={() => setIsHistoryOpen(false)}
          >
            <X size={17} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        <div className="chat-sidebar__section-label">Recent Conversations (Mock)</div>

        {isLoadingHistory ? (
          <div className="chat-history-skeleton">
            <div className="skeleton-block" style={{ height: 48 }} />
            <div className="skeleton-block" style={{ height: 48 }} />
            <div className="skeleton-block" style={{ height: 48 }} />
          </div>
        ) : (
          <ul className="chat-history-list">
            {conversations.map((conv) => {
              const isActive = conv.id === activeId;
              return (
                <li key={conv.id}>
                  <button
                    type="button"
                    className={`chat-history-item ${
                      isActive ? 'chat-history-item--active' : ''
                    }`}
                    onClick={() => handleSelectConversation(conv)}
                  >
                    <span className="chat-history-item__title">{conv.title}</span>
                    <span className="chat-history-item__meta">
                      {conv.language} · {conv.updatedLabel}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </aside>

      {/* Main Conversation Pane */}
      <section className="chat-main" aria-label="AI Assistant conversation">
        {/* Controls Toolbar */}
        <div className="chat-toolbar">
          <div className="chat-toolbar__left">
            <button
              type="button"
              className="btn btn--secondary btn--sm chat-history-toggle"
              onClick={() => setIsHistoryOpen(true)}
              aria-label="Open conversation history"
            >
              <History size={14} strokeWidth={2} aria-hidden="true" />
              <span>History</span>
            </button>

            <label className="chat-select-wrap" htmlFor="chat-client-context">
              <UserCheck size={14} strokeWidth={1.85} aria-hidden="true" />
              <span className="sr-only">Client context</span>
              <select
                id="chat-client-context"
                className="chat-select"
                value={clientContextId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setClientContextId(nextId);
                  const found = CLIENT_CONTEXT_OPTIONS.find((c) => c.id === nextId);
                  if (found) setLanguage(found.preferredLanguage);
                }}
              >
                <option value="">General (no client selected)</option>
                {CLIENT_CONTEXT_OPTIONS.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} ({client.preferredLanguage})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="chat-select-wrap" htmlFor="chat-language-select">
            <Globe2 size={14} strokeWidth={1.85} aria-hidden="true" />
            <span className="sr-only">Response language</span>
            <select
              id="chat-language-select"
              className="chat-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as ChatLanguage)}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Honest Mock Notice */}
        <div className="chat-mock-banner" role="note">
          <Info size={14} strokeWidth={1.85} aria-hidden="true" />
          <span>
            Interactive mock preview only — responses, citations, and safety statuses are
            synthetic and not generated by a live Gemini, Sarvam AI, or RAG backend.
          </span>
        </div>

        {/* Message Stream / Empty State */}
        <div className="chat-thread" aria-live="polite">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <div className="chat-empty">
              <h2 className="chat-empty__title">How can I help with a client query?</h2>
              <p className="chat-empty__subtitle">
                Choose a client context or language above, then try a sample question to
                preview citations, Safety Firewall status, and the Decision Passport.
              </p>

              {selectedClient && (
                <p className="chat-context-pill">
                  Context: <strong>{selectedClient.name}</strong> ·{' '}
                  {selectedClient.summary}
                </p>
              )}

              <div className="chat-suggestions">
                {suggestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    className="chat-suggestion-btn"
                    onClick={() => void handleSend(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="chat-messages">
              {selectedClient && (
                <p className="chat-thread-context">
                  Synthetic context: <strong>{selectedClient.name}</strong> —{' '}
                  {selectedClient.keyTopic}
                </p>
              )}

              {activeConversation.messages.map((message) => (
                <ChatMessageBubble
                  key={message.id}
                  message={message}
                  onVoiceUnavailable={() => showVoiceUnavailable('tts')}
                />
              ))}

              {isSending && (
                <div className="chat-loading" role="status" aria-live="polite">
                  <span className="chat-loading__dot" />
                  <span className="chat-loading__dot" />
                  <span className="chat-loading__dot" />
                  <span className="chat-loading__text">
                    Preparing synthetic preview response…
                  </span>
                </div>
              )}

              {sendError && (
                <div className="chat-error-banner" role="alert">
                  <div className="chat-error-banner__content">
                    <AlertCircle size={16} strokeWidth={2} aria-hidden="true" />
                    <span>{sendError}</span>
                  </div>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => void handleSend(lastFailedPrompt)}
                    >
                      <RefreshCw size={13} strokeWidth={2} aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              )}

              <div ref={threadEndRef} />
            </div>
          )}
        </div>

        {/* Voice Unavailable Notice */}
        {voiceNotice && (
          <div className="chat-voice-notice" role="status">
            <Info size={14} strokeWidth={1.85} aria-hidden="true" />
            <span>{voiceNotice}</span>
            <button
              type="button"
              className="chat-voice-notice__close"
              aria-label="Dismiss voice notice"
              onClick={() => setVoiceNotice(null)}
            >
              <X size={14} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Composer */}
        <div className="chat-composer-wrap">
          <div className="chat-composer">
            <button
              type="button"
              className="chat-composer__icon-btn"
              aria-label="Microphone voice input (unavailable in demo)"
              title="Sarvam AI voice input is not connected yet"
              onClick={() => showVoiceUnavailable('mic')}
            >
              <Mic size={18} strokeWidth={1.85} aria-hidden="true" />
            </button>

            <label htmlFor="chat-input" className="sr-only">
              Ask a financial question
            </label>
            <textarea
              ref={textareaRef}
              id="chat-input"
              rows={1}
              className="chat-composer__input"
              placeholder={`Ask a question in ${language}… (Try asking about ELSS, renewals, or guaranteed returns)`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isSending}
            />

            <button
              type="button"
              className="chat-composer__send-btn"
              onClick={() => void handleSend()}
              disabled={!input.trim() || isSending}
              aria-label="Send message"
            >
              <Send size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <p className="chat-composer__hint">
            Enter to send · Shift + Enter for new line · Demo mode uses synthetic mock
            replies only.
          </p>
        </div>
      </section>
    </div>
  );
}
