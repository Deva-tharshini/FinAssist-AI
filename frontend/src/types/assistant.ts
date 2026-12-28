/*
 * Typed interfaces for the AI Assistant, RAG citations, Safety Firewall,
 * and Decision Passport. Designed to be backend-agnostic so future
 * FastAPI, Gemini, Sarvam AI, and RAG services can plug in cleanly.
 */

import type { RiskProfile } from './clients';
import type { SafetyStatus, SupportedLanguage } from './domain';
import type {
  InsuranceSpecifics,
  MutualFundSpecifics,
  ProductCategory,
  ProductRiskBand,
  ReferenceDocumentMeta,
  RetirementSpecifics,
} from './partners';

export type ChatLanguage = 'English' | 'Tamil' | 'Hindi';

export type AssistantMode = 'general' | 'client';

export interface ClientChatContextSnapshot {
  id: string;
  name: string;
  riskProfile: RiskProfile;
  investmentHorizon: string;
  preferredLanguage: SupportedLanguage;
  goals: string[];
  keyTopic: string;
}

/**
 * Full read-only snapshot constructed dynamically from the shared synthetic
 * catalogue (src/data/mockPartners.ts). Never duplicate catalogue data inside
 * the AI service.
 */
export interface ProductChatContextSnapshot {
  id: string;
  name: string;
  institutionId: string;
  institutionName: string;
  category: ProductCategory;
  shortDescription: string;
  keyBenefits: string[];
  importantRisks: string[];
  eligibilityConditions: string[];
  restrictions: string[];
  chargesSummary: string;
  illustrativeRiskBand: ProductRiskBand | null;
  mutualFundDetails?: MutualFundSpecifics;
  insuranceDetails?: InsuranceSpecifics;
  retirementDetails?: RetirementSpecifics;
  referenceDocuments: ReferenceDocumentMeta[];
  lastUpdatedLabel: string;
}

export interface RagCitation {
  id: string;
  documentTitle: string;
  section: string;
  excerpt: string;
  sourceType: 'Synthetic Policy' | 'Synthetic Regulatory Note' | 'Synthetic Product Guide';
}

export type MockDecisionLabel = 'Allow (Mock)' | 'Review (Mock)' | 'Block (Mock)';

export interface DecisionPassport {
  verdictSummary: string;
  decisionStatus?: MockDecisionLabel;
  checkCategory?: string;
  clientContextLabel?: string;
  productContextLabel?: string;
  checksPerformed: Array<{
    name: string;
    outcome: 'passed' | 'flagged' | 'blocked';
    note: string;
  }>;
  relevantFields?: Array<{
    label: string;
    value: string;
  }>;
  referenceDocs?: Array<{
    title: string;
    versionLabel: string;
    status: string;
  }>;
  missingInformation?: string[];
  matchedRules: string[];
  reviewRecommendation: string;
  dataSourceNotice: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: ChatLanguage;
  mode: AssistantMode;
  timestampIso: string;
  timestampLabel: string;
  isSyntheticMock: true;
  clientContextId?: string;
  productContextId?: string;
  safetyStatus?: SafetyStatus;
  citations?: RagCitation[];
  decisionPassport?: DecisionPassport;
  saferAlternative?: string;
  errorMessage?: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  mode: AssistantMode;
  language: ChatLanguage;
  clientContextId: string | null;
  productContextId?: string | null;
  updatedLabel: string;
  messages: AssistantMessage[];
}

export interface SendMessageRequest {
  conversationId: string;
  mode: AssistantMode;
  prompt: string;
  language: ChatLanguage;
  clientContext: ClientChatContextSnapshot | null;
  productContext: ProductChatContextSnapshot | null;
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
