import {
  AlertCircle,
  AlertTriangle,
  Globe2,
  History,
  Info,
  MessageSquarePlus,
  MicOff,
  Package,
  RefreshCw,
  Send,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChatMessageBubble } from '../components/ChatMessageBubble';
import { RiskBadge } from '../components/clients/RiskBadge';
import {
  CLIENT_SUGGESTED_QUESTIONS,
  GENERAL_SUGGESTED_QUESTIONS,
  PRODUCT_SUGGESTED_QUESTIONS,
} from '../data/mockAssistant';
import {
  SHARED_PRODUCTS,
  buildProductContextSnapshot,
  getInstitutionById,
  getProductById,
} from '../data/mockPartners';
import { useClients } from '../hooks/useClients';
import { useSafetyRecords } from '../hooks/useSafetyRecords';
import { useWorkspace } from '../hooks/useWorkspace';
import { mockAssistantService } from '../services/assistantService';
import {
  createClientSnapshot,
  createProductSnapshot,
} from '../services/safetyService';
import type {
  AssistantMessage,
  AssistantMode,
  ChatConversation,
  ChatLanguage,
  ClientChatContextSnapshot,
  ProductChatContextSnapshot,
} from '../types/assistant';

/** AI-supported languages for this demonstration (separate from client & agent languages). */
const AI_SUPPORTED_LANGUAGES: readonly ChatLanguage[] = ['English', 'Tamil', 'Hindi'];

function isAiSupportedLanguage(lang: string): lang is ChatLanguage {
  return AI_SUPPORTED_LANGUAGES.includes(lang as ChatLanguage);
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AssistantPage() {
  const { agent, preferences } = useWorkspace();
  const { clients, getClientById } = useClients();
  const { recordAssessment } = useSafetyRecords();
  const [searchParams] = useSearchParams();

  const paramClientId = searchParams.get('clientId') ?? '';
  const paramProductId = searchParams.get('productId') ?? '';
  const shouldStartNewChat = searchParams.get('newChat') === '1';

  const defaultGeneralLang: ChatLanguage = isAiSupportedLanguage(preferences.appLanguage)
    ? preferences.appLanguage
    : 'English';

  const [mode, setMode] = useState<AssistantMode>(paramClientId ? 'client' : 'general');
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [conversationLanguage, setConversationLanguage] = useState<ChatLanguage | ''>(
    paramClientId ? '' : defaultGeneralLang,
  );
  const [clientContextId, setClientContextId] = useState<string>(paramClientId);
  const [productContextId, setProductContextId] = useState<string>(paramProductId);
  const [input, setInput] = useState('');
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const idCounterRef = useRef(0);
  const appliedParamRef = useRef<string | null>(null);
  const appliedProductParamRef = useRef<string | null>(null);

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
        if (!paramClientId && !paramProductId && !shouldStartNewChat) {
          const firstGeneral = list.find((c) => c.mode === 'general');
          if (firstGeneral) {
            setActiveId(firstGeneral.id);
            setMode('general');
            setClientContextId('');
            setProductContextId(firstGeneral.productContextId ?? '');
            setConversationLanguage(firstGeneral.language);
          }
        }
      })
      .finally(() => {
        if (mounted) setIsLoadingHistory(false);
      });

    return () => {
      mounted = false;
      abortRef.current?.abort();
    };
  }, [paramClientId, paramProductId, shouldStartNewChat]);

  useEffect(() => {
    if (!paramClientId || clients.length === 0) return;
    if (appliedParamRef.current === `${paramClientId}-${shouldStartNewChat}`) return;

    const target = getClientById(paramClientId);
    if (!target) return;

    appliedParamRef.current = `${paramClientId}-${shouldStartNewChat}`;
    queueMicrotask(() => {
      setMode('client');
      setClientContextId(target.id);
      setConversationLanguage(
        isAiSupportedLanguage(target.preferredLanguage) ? target.preferredLanguage : '',
      );
      if (shouldStartNewChat) {
        setActiveId(null);
      }
      textareaRef.current?.focus();
    });
  }, [paramClientId, shouldStartNewChat, clients, getClientById]);

  useEffect(() => {
    if (!paramProductId) return;
    if (appliedProductParamRef.current === paramProductId) return;
    const product = getProductById(paramProductId);
    if (!product) return;

    appliedProductParamRef.current = paramProductId;
    queueMicrotask(() => {
      setProductContextId(product.id);
      setActiveId(null);
      textareaRef.current?.focus();
    });
  }, [paramProductId]);

  const activeConversation =
    conversations.find((conv) => conv.id === activeId) ?? null;

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeConversation?.messages.length, isSending]);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 148)}px`;
  }, [input]);

  const selectedClient =
    mode === 'client' ? clients.find((item) => item.id === clientContextId) : undefined;
  const selectedProduct = getProductById(productContextId || undefined);
  const selectedProductInstitution = selectedProduct
    ? getInstitutionById(selectedProduct.institutionId)
    : undefined;

  const clientPrefersUnsupportedLanguage = Boolean(
    selectedClient && !isAiSupportedLanguage(selectedClient.preferredLanguage),
  );

  const needsLanguageSelection =
    mode === 'client' && selectedClient && conversationLanguage === '';

  /**
   * Switching modes clears client context when leaving Client mode,
   * while preserving an intentionally selected product context (Workflow A).
   */
  const handleSwitchMode = (nextMode: AssistantMode) => {
    if (nextMode === mode) return;
    abortRef.current?.abort();
    setSendError(null);
    setLastFailedPrompt(null);
    setInput('');
    setMode(nextMode);
    setActiveId(null);

    if (nextMode === 'general') {
      // Switching to General Assistant strictly removes client context
      setClientContextId('');
      setConversationLanguage(defaultGeneralLang);
    } else {
      setClientContextId('');
      setConversationLanguage('');
    }
  };

  /**
   * Switching clients preserves any intentionally attached product context
   * and opens an isolated matching conversation (or starts clean).
   */
  const handleSelectClient = (nextId: string) => {
    abortRef.current?.abort();
    setSendError(null);
    setLastFailedPrompt(null);
    setClientContextId(nextId);

    if (!nextId) {
      setActiveId(null);
      setConversationLanguage('');
      return;
    }

    const found = clients.find((c) => c.id === nextId);
    if (found) {
      setConversationLanguage(
        isAiSupportedLanguage(found.preferredLanguage) ? found.preferredLanguage : '',
      );
    }

    const existing = conversations.find(
      (c) =>
        c.mode === 'client' &&
        c.clientContextId === nextId &&
        (c.productContextId ?? '') === productContextId,
    );
    setActiveId(existing ? existing.id : null);
  };

  /**
   * Attaching or switching a product preserves the selected client context
   * (Workflow B) and isolates into a matching conversation thread.
   */
  const handleSelectProduct = (nextProductId: string) => {
    abortRef.current?.abort();
    setSendError(null);
    setLastFailedPrompt(null);
    setProductContextId(nextProductId);

    const existing = conversations.find(
      (c) =>
        c.mode === mode &&
        (mode === 'general' || c.clientContextId === clientContextId) &&
        (c.productContextId ?? '') === nextProductId,
    );
    setActiveId(existing ? existing.id : null);
  };

  /**
   * Removing a product never clears the selected client and isolates
   * subsequent messages into a product-free thread.
   */
  const handleRemoveProductContext = () => {
    abortRef.current?.abort();
    setSendError(null);
    setLastFailedPrompt(null);
    setProductContextId('');

    const existing = conversations.find(
      (c) =>
        c.mode === mode &&
        (mode === 'general' || c.clientContextId === clientContextId) &&
        !c.productContextId,
    );
    setActiveId(existing ? existing.id : null);
  };

  const handleNewChat = () => {
    abortRef.current?.abort();
    setActiveId(null);
    setInput('');
    setSendError(null);
    setLastFailedPrompt(null);
    setIsHistoryOpen(false);
    if (mode === 'general') {
      setClientContextId('');
      setProductContextId('');
      setConversationLanguage(defaultGeneralLang);
    } else if (selectedClient) {
      setProductContextId('');
      setConversationLanguage(
        isAiSupportedLanguage(selectedClient.preferredLanguage)
          ? selectedClient.preferredLanguage
          : '',
      );
    } else {
      setProductContextId('');
      setConversationLanguage('');
    }
    textareaRef.current?.focus();
  };

  const handleSelectConversation = (conv: ChatConversation) => {
    abortRef.current?.abort();
    setMode(conv.mode);
    setActiveId(conv.id);
    setClientContextId(conv.mode === 'client' ? (conv.clientContextId ?? '') : '');
    setProductContextId(conv.productContextId ?? '');
    setConversationLanguage(conv.language);
    setSendError(null);
    setLastFailedPrompt(null);
    setIsHistoryOpen(false);
  };

  const handleSend = async (promptOverride?: string) => {
    const prompt = (promptOverride ?? input).trim();
    if (!prompt || isSending) return;
    if (mode === 'client' && !selectedClient) return;
    if (!conversationLanguage) return;

    const chosenLanguage = conversationLanguage;

    setInput('');
    setSendError(null);
    setLastFailedPrompt(null);

    const timestampIso = new Date().toISOString();
    const userMessage: AssistantMessage = {
      id: createLocalId('user'),
      role: 'user',
      content: prompt,
      language: chosenLanguage,
      mode,
      timestampIso,
      timestampLabel: nowTimeLabel(),
      isSyntheticMock: true,
      clientContextId: mode === 'client' ? selectedClient?.id : undefined,
      productContextId: selectedProduct?.id,
    };

    const clientSnapshot: ClientChatContextSnapshot | null =
      mode === 'client' && selectedClient
        ? {
            id: selectedClient.id,
            name: selectedClient.name,
            riskProfile: selectedClient.riskProfile,
            investmentHorizon: selectedClient.investmentHorizon,
            preferredLanguage: selectedClient.preferredLanguage,
            goals: selectedClient.goals.map((g) => g.name),
            keyTopic: selectedClient.keyTopic,
          }
        : null;

    const productSnapshot: ProductChatContextSnapshot | null =
      buildProductContextSnapshot(selectedProduct?.id);

    let targetConversationId = activeId;

    const activeConvMatches =
      activeConversation &&
      activeConversation.mode === mode &&
      (mode === 'general' || activeConversation.clientContextId === selectedClient?.id) &&
      (activeConversation.productContextId ?? '') === (selectedProduct?.id ?? '');

    if (!targetConversationId || !activeConvMatches) {
      targetConversationId = createLocalId('conv');
      const titlePrefix =
        mode === 'client' && selectedClient
          ? `${selectedClient.name.split(' ')[0]} · `
          : selectedProduct
            ? `${selectedProduct.name.split(' ')[0]} · `
            : '';
      const newConversation: ChatConversation = {
        id: targetConversationId,
        title:
          `${titlePrefix}${prompt}`.length > 44
            ? `${`${titlePrefix}${prompt}`.slice(0, 44)}…`
            : `${titlePrefix}${prompt}`,
        mode,
        language: chosenLanguage,
        clientContextId: mode === 'client' ? (selectedClient?.id ?? null) : null,
        productContextId: selectedProduct?.id ?? null,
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
        mode,
        prompt,
        language: chosenLanguage,
        clientContext: clientSnapshot,
        productContext: productSnapshot,
        signal: controller.signal,
      });

      // Record completed assessment once in shared read-only safety history
      recordAssessment({
        sourceModule: 'AI Assistant',
        sourceRefId: targetConversationId,
        originalInput: prompt,
        assessedSnapshot: reply.content,
        assessedTargetLabel: 'Generated mock response',
        message: reply,
        clientSnapshot:
          mode === 'client' ? createClientSnapshot(selectedClient) : null,
        productSnapshot: createProductSnapshot(
          selectedProduct,
          selectedProductInstitution?.name,
        ),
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

  const filteredHistory = conversations.filter((conv) => conv.mode === mode);
  const suggestionLang: ChatLanguage = conversationLanguage || defaultGeneralLang;
  const suggestions = selectedProduct
    ? PRODUCT_SUGGESTED_QUESTIONS[suggestionLang]
    : mode === 'client'
      ? CLIENT_SUGGESTED_QUESTIONS[suggestionLang]
      : GENERAL_SUGGESTED_QUESTIONS[suggestionLang];

  const isClientMissingInClientMode = mode === 'client' && !selectedClient;
  const composerDisabled =
    isSending || isClientMissingInClientMode || needsLanguageSelection;

  const languageOverridden =
    mode === 'client' &&
    selectedClient &&
    conversationLanguage !== '' &&
    isAiSupportedLanguage(selectedClient.preferredLanguage) &&
    selectedClient.preferredLanguage !== conversationLanguage;

  return (
    <div className="chat-workspace">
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

        <div className="chat-sidebar__section-label">
          {mode === 'general' ? 'General Chats' : 'Client Chats'}
        </div>

        {isLoadingHistory ? (
          <div className="chat-history-skeleton">
            <div className="skeleton-block" style={{ height: 48 }} />
            <div className="skeleton-block" style={{ height: 48 }} />
          </div>
        ) : filteredHistory.length === 0 ? (
          <p className="chat-history-empty">
            No {mode === 'general' ? 'general' : 'client'} conversations yet.
          </p>
        ) : (
          <ul className="chat-history-list">
            {filteredHistory.map((conv) => {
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
        {/* Toolbar */}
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

            <div className="segmented-control" role="tablist" aria-label="Assistant mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'general'}
                className={`segmented-control__btn ${
                  mode === 'general' ? 'segmented-control__btn--active' : ''
                }`}
                onClick={() => handleSwitchMode('general')}
              >
                General Assistant
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'client'}
                className={`segmented-control__btn ${
                  mode === 'client' ? 'segmented-control__btn--active' : ''
                }`}
                onClick={() => handleSwitchMode('client')}
              >
                Client Assistant
              </button>
            </div>

            {mode === 'client' && (
              <label className="chat-select-wrap" htmlFor="chat-client-context">
                <UserCheck size={14} strokeWidth={1.85} aria-hidden="true" />
                <span className="sr-only">Select client</span>
                <select
                  id="chat-client-context"
                  className="chat-select"
                  value={clientContextId}
                  onChange={(e) => handleSelectClient(e.target.value)}
                >
                  <option value="">Select a client…</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name} · {client.riskProfile} ({client.preferredLanguage})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="chat-select-wrap" htmlFor="chat-product-context">
              <Package size={14} strokeWidth={1.85} aria-hidden="true" />
              <span className="sr-only">Attach product context</span>
              <select
                id="chat-product-context"
                className="chat-select"
                value={productContextId}
                onChange={(e) => handleSelectProduct(e.target.value)}
              >
                <option value="">Attach product (optional)…</option>
                {SHARED_PRODUCTS.map((prod) => (
                  <option key={prod.id} value={prod.id}>
                    {prod.name} ({prod.category})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label
            className="chat-select-wrap"
            htmlFor="chat-language-select"
            title={`Agent working languages: ${agent.supportedLanguages.join(', ')}`}
          >
            <Globe2 size={14} strokeWidth={1.85} aria-hidden="true" />
            <span className="chat-select-prefix">AI Reply</span>
            <select
              id="chat-language-select"
              className="chat-select"
              value={conversationLanguage}
              onChange={(e) =>
                setConversationLanguage(e.target.value as ChatLanguage | '')
              }
            >
              {conversationLanguage === '' && (
                <option value="">Select language…</option>
              )}
              {AI_SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Client Context Strip */}
        {mode === 'client' && selectedClient && (
          <div
            className="chat-client-context-bar"
            role="region"
            aria-label="Selected client context"
          >
            <div className="chat-client-context-bar__main">
              <strong>{selectedClient.name}</strong>
              <RiskBadge profile={selectedClient.riskProfile} />
              <span>{selectedClient.investmentHorizon}</span>
              <span>
                Goals:{' '}
                {selectedClient.goals.length > 0
                  ? selectedClient.goals.map((g) => g.name).join(', ')
                  : 'None yet'}
              </span>
            </div>
            <div className="chat-client-context-bar__lang">
              <span>Client prefers: {selectedClient.preferredLanguage}</span>
              {languageOverridden && (
                <span className="chat-context-note">
                  Next replies in {conversationLanguage}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Optional Product Context Strip (works in General OR Client mode) */}
        {selectedProduct && selectedProductInstitution && (
          <div
            className="chat-product-context-bar"
            role="region"
            aria-label="Attached product context"
          >
            <div className="chat-client-context-bar__main">
              <Package size={14} strokeWidth={2} aria-hidden="true" />
              <strong>{selectedProduct.name}</strong>
              <span>· {selectedProductInstitution.name.replace(' (Fictional)', '')}</span>
              <span className="service-tag">{selectedProduct.category}</span>
            </div>
            <button
              type="button"
              className="chat-remove-context-btn"
              onClick={handleRemoveProductContext}
              aria-label={`Remove product context ${selectedProduct.name}`}
            >
              <X size={13} strokeWidth={2} aria-hidden="true" />
              <span>Remove product</span>
            </button>
          </div>
        )}

        {/* Explicit Unsupported Language Notice */}
        {clientPrefersUnsupportedLanguage && selectedClient && (
          <div className="chat-lang-warning" role="alert">
            <AlertTriangle size={15} strokeWidth={2} aria-hidden="true" />
            <span>
              <strong>{selectedClient.preferredLanguage}</strong> is not yet supported for
              AI replies (supported: {AI_SUPPORTED_LANGUAGES.join(', ')}). Agent working
              languages: {agent.supportedLanguages.join(', ')}.{' '}
              {conversationLanguage
                ? `Future replies will be generated in ${conversationLanguage}.`
                : 'Select a supported language in the AI Reply selector to continue.'}
            </span>
          </div>
        )}

        {/* Single Concise Transparency Line */}
        <div className="chat-mock-banner" role="note">
          <Info size={14} strokeWidth={1.85} aria-hidden="true" />
          <span>
            {mode === 'general'
              ? 'General mode excludes all client profiles. '
              : 'Isolated client thread. '}
            Mock preview — simulated checks &amp; references, not live AI or regulatory
            verification.
          </span>
        </div>

        {/* Message Stream / Empty State */}
        <div className="chat-thread" aria-live="polite">
          {isClientMissingInClientMode ? (
            <div className="chat-empty">
              <span className="icon-box icon-box--royal" aria-hidden="true">
                <Users size={22} strokeWidth={1.85} />
              </span>
              <h2 className="chat-empty__title">Select a client to begin</h2>
              <p className="chat-empty__subtitle">
                Choose a client profile above to load their risk profile, goals, investment
                horizon, and preferred language in an isolated conversation.
              </p>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => handleSwitchMode('general')}
              >
                Switch to General Assistant
              </button>
            </div>
          ) : !activeConversation || activeConversation.messages.length === 0 ? (
            <div className="chat-empty">
              <h2 className="chat-empty__title">
                {selectedProduct
                  ? `Ask about ${selectedProduct.name}`
                  : mode === 'client' && selectedClient
                    ? `Ask about ${selectedClient.name}`
                    : 'General Financial Assistant'}
              </h2>
              <p className="chat-empty__subtitle">
                {selectedProduct && mode === 'client' && selectedClient
                  ? `Using isolated context for ${selectedClient.name} (${selectedClient.riskProfile} risk) and ${selectedProduct.name}.`
                  : selectedProduct
                    ? `Product context attached from ${selectedProductInstitution?.name}. No client profile is included.`
                    : mode === 'client' && selectedClient
                      ? `Isolated context for ${selectedClient.name} (${selectedClient.riskProfile} risk, ${selectedClient.investmentHorizon}).`
                      : 'Ask general questions about financial concepts, products, regulations, or disclosures without referencing any client.'}
              </p>

              {!needsLanguageSelection && (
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
              )}
            </div>
          ) : (
            <div className="chat-messages">
              {activeConversation.messages.map((message) => (
                <ChatMessageBubble key={message.id} message={message} />
              ))}

              {isSending && (
                <div className="chat-loading" role="status" aria-live="polite">
                  <span className="chat-loading__dot" />
                  <span className="chat-loading__dot" />
                  <span className="chat-loading__dot" />
                  <span className="chat-loading__text">
                    Preparing mock response…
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

        {/* Sticky Composer */}
        <div className="chat-composer-wrap">
          <div className="chat-composer">
            <button
              type="button"
              className="chat-composer__icon-btn chat-composer__icon-btn--disabled"
              disabled
              aria-disabled="true"
              aria-label="Voice input disabled — Sarvam AI speech-to-text is not connected"
              title="Voice input disabled — Sarvam AI speech-to-text is not connected yet"
            >
              <MicOff size={18} strokeWidth={1.85} aria-hidden="true" />
            </button>

            <label htmlFor="chat-input" className="sr-only">
              Ask a financial question
            </label>
            <textarea
              ref={textareaRef}
              id="chat-input"
              rows={1}
              className="chat-composer__input"
              placeholder={
                isClientMissingInClientMode
                  ? 'Select a client above to enable Client Assistant…'
                  : needsLanguageSelection
                    ? 'Select a supported AI reply language above to continue…'
                    : `Ask in ${conversationLanguage}…`
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={composerDisabled}
            />

            <button
              type="button"
              className="chat-composer__send-btn"
              onClick={() => void handleSend()}
              disabled={!input.trim() || composerDisabled}
              aria-label="Send message"
            >
              <Send size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <p className="chat-composer__hint">
            Enter to send · Shift + Enter for new line · Voice controls disabled (Sarvam
            AI not connected).
          </p>
        </div>
      </section>
    </div>
  );
}
