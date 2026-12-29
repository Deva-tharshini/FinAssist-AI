/*
 * Shared backend-agnostic Safety Assessment & Decision Passport history types.
 * Reuses existing DecisionPassport, SafetyStatus, MockDecisionLabel, and
 * ChatLanguage types so there is ONE safety schema across the app.
 */

import type {
  ChatLanguage,
  DecisionPassport,
  MockDecisionLabel,
} from './assistant';
import type { RiskProfile } from './clients';
import type { SafetyStatus, SupportedLanguage } from './domain';
import type { ProductCategory, ProductRiskBand } from './partners';

export type SafetySourceModule = 'AI Assistant' | 'Follow-up Draft';

export type SafetyRecordOrigin = 'demo_seed' | 'session';

export type ClaimVerificationStatus =
  | 'Supported by evidence'
  | 'Contradicted by evidence'
  | 'Insufficient evidence'
  | 'Not assessed';

export type EvidenceTier =
  | 'Synthetic product catalogue field'
  | 'Synthetic reference document metadata'
  | 'Retrieved evidence'
  | 'Independently verified evidence'
  | 'Missing evidence';

export interface ClaimAssessmentRecord {
  id: string;
  claimText: string;
  status: ClaimVerificationStatus;
  reasoning: string;
  evidenceRefs: string[];
  missingInformation: string[];
  isSyntheticUiExample?: true;
}

export interface EvidenceTraceItem {
  id: string;
  title: string;
  tier: EvidenceTier;
  detail: string;
  verificationStatus: 'Not verified (Mock)' | 'Not available';
  supportingExcerpt?: string;
}

export interface SafetyConcernEntry {
  id: string;
  category: string;
  outcome: 'flagged' | 'blocked';
  explanation: string;
  contextNote?: string;
}

export interface ImmutableClientSnapshot {
  id: string;
  name: string;
  riskProfile: RiskProfile;
  preferredLanguage: SupportedLanguage;
  investmentHorizon: string;
}

export interface ImmutableProductSnapshot {
  id: string;
  name: string;
  institutionName: string;
  category: ProductCategory;
  illustrativeRiskBand: ProductRiskBand | null;
}

export interface SafetyAssessmentRecord {
  id: string;
  passportId: string;
  origin: SafetyRecordOrigin;
  sourceModule: SafetySourceModule;
  /** Conversation ID for AI Assistant or Follow-up task ID for Follow-up Draft */
  sourceRefId: string;
  clientSnapshot: ImmutableClientSnapshot | null;
  productSnapshot: ImmutableProductSnapshot | null;
  language: ChatLanguage;
  /** Original user question or follow-up communication purpose */
  originalInput: string;
  /** Exact assessed response text (AI Assistant) or exact submitted draft (Follow-up Draft) */
  assessedSnapshot: string;
  assessedTargetLabel: 'Generated mock response' | 'Submitted follow-up draft';
  decision: SafetyStatus;
  decisionLabel: MockDecisionLabel;
  primaryConcern: string;
  concerns: SafetyConcernEntry[];
  /** Empty on session mock records unless real claim-level verification exists. */
  claimAssessments: ClaimAssessmentRecord[];
  evidenceItems: EvidenceTraceItem[];
  reasoning: string;
  saferAlternative?: string;
  recommendedNextStep: string;
  assessedAtIso: string;
  assessedAtLabel: string;
  verificationMethod: string;
  verificationStatus: 'Mock check only';
  passport: DecisionPassport;
}

export interface SafetyMetrics {
  total: number;
  allowCount: number;
  reviewCount: number;
  blockCount: number;
  sessionCount: number;
  seedCount: number;
}

export interface ConcernBreakdownEntry {
  category: string;
  count: number;
}

export interface SafetyService {
  listSeedRecords: (options?: {
    delayMs?: number;
    simulateEmpty?: boolean;
    simulateError?: boolean;
    signal?: AbortSignal;
  }) => Promise<SafetyAssessmentRecord[]>;
}
