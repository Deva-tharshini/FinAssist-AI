/*
 * Typed interfaces for the AI Assistant, RAG citations, Safety Firewall,
 * and Decision Passport. Designed to be backend-agnostic so future
 * FastAPI, Gemini, Sarvam AI, and RAG services can plug in cleanly.
 */

import type { SafetyStatus } from './domain';

export type ChatLanguage = 'English' | 'Tamil' | 'Hindi';

export interface ClientContextOption {
  id: string;
  name: string;
  summary: string;
  preferredLanguage: ChatLanguage;
  keyTopic: string;
}

export interface RagCitation {
  id: string;
  documentTitle: string;
  section: string;
  excerpt: string;
  sourceType: 'Synthetic Policy' | 'Synthetic Regulatory Note' | 'Synthetic Product Guide';
}

export interface DecisionPassport {
  verdictSummary: string;
  checksPerformed: Array<{
    name: string;
    outcome: 'passed' | 'flagged' | 'blocked';
    note: string;
  }>;
  matchedRules: string[];
  reviewRecommendation: string;
  dataSourceNotice: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: ChatLanguage;
  timestampIso: string;
  timestampLabel: string;
  isSyntheticMock: true;
  clientContextId?: string;
  safetyStatus?: SafetyStatus;
  citations?: RagCitation[];
  decisionPassport?: DecisionPassport;
  saferAlternative?: string;
  errorMessage?: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  language: ChatLanguage;
  clientContextId: string | null;
  updatedLabel: string;
  messages: AssistantMessage[];
}

export interface SendMessageRequest {
  conversationId: string;
  prompt: string;
  language: ChatLanguage;
  clientContextId: string | null;
  signal?: AbortSignal;
}

export interface AssistantService {
  listConversations: () => Promise<ChatConversation[]>;
  sendMessage: (request: SendMessageRequest) => Promise<AssistantMessage>;
}

export interface WorkspacePreferences {
  appLanguage: ChatLanguage;
  voiceLanguage: ChatLanguage;
  autoPlayVoice: boolean;
  notifySafetyAlerts: boolean;
  notifyRenewalReminders: boolean;
  notifyFollowUpSummaries: boolean;
}
