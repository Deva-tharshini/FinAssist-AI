/*
 * Backend-agnostic Client Management interfaces.
 * Designed so the in-memory mock service can later be replaced by FastAPI
 * endpoints once final API contracts are agreed.
 */

import type { SupportedLanguage } from './domain';

export type AssessedRiskLevel = 'Conservative' | 'Moderate' | 'Aggressive';

export type RiskProfile = AssessedRiskLevel | 'Not assessed';

export type InvestmentCategory =
  | 'Equity Mutual Funds'
  | 'Debt & Fixed Income'
  | 'Retirement & NPS'
  | 'Protection & Endowment'
  | 'Liquid Reserve';

export type InvestmentHorizon =
  | 'Short term (1–3 yrs)'
  | 'Medium term (3–7 yrs)'
  | 'Long term (7+ yrs)';

/**
 * 8-question risk assessment answers separating capacity from tolerance.
 * Each score is 1 (low), 2 (moderate), or 3 (high).
 */
export interface RiskQuestionnaireAnswers {
  // Financial Risk Capacity factors
  investmentHorizon: 1 | 2 | 3;
  incomeStability: 1 | 2 | 3;
  financialObligations: 1 | 2 | 3;
  emergencySavings: 1 | 2 | 3;
  liquidityRequirements: 1 | 2 | 3;
  // Behavioral Risk Tolerance factors
  investmentExperience: 1 | 2 | 3;
  riskTolerance: 1 | 2 | 3;
  lossWithstandAbility: 1 | 2 | 3;
}

export interface RiskAssessmentResult {
  classification: AssessedRiskLevel;
  riskCapacity: AssessedRiskLevel;
  riskTolerance: AssessedRiskLevel;
  capacityScore: number;
  capacityMaxScore: number;
  toleranceScore: number;
  toleranceMaxScore: number;
  wasCappedByCapacity: boolean;
  explanation: string;
  assessedDateIso: string;
  assessedDateLabel: string;
  answers: RiskQuestionnaireAnswers;
  isPrototypeAssessment: true;
}

export interface ClientInvestment {
  id: string;
  name: string;
  type: InvestmentCategory;
  investedAmountInr: number;
  currentValueInr: number;
}

export interface ClientInsurancePolicy {
  id: string;
  policyType: string;
  insurerLabel: string;
  coverageAmountInr: number;
  annualPremiumInr: number;
  renewalDateIso: string;
  renewalDateLabel: string;
}

export interface ClientGoal {
  id: string;
  name: string;
  targetAmountInr: number;
  currentAmountInr: number;
  targetDateIso: string;
  targetDateLabel: string;
}

export interface GoalFormInput {
  name: string;
  targetAmountInr: number;
  currentAmountInr: number;
  targetDateIso: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  initials: string;
  age: number;
  occupation: string;
  annualIncomeInr: number;
  preferredLanguage: SupportedLanguage;
  riskProfile: RiskProfile;
  riskAssessment?: RiskAssessmentResult;
  investmentHorizon: InvestmentHorizon;
  nextReviewDateIso: string;
  nextReviewLabel: string;
  keyTopic: string;
  activeThisMonth: boolean;
  /** Optional summary goal tags entered via Add/Edit client form */
  goalSummaryNotes: string[];
  investments: ClientInvestment[];
  insurancePolicies: ClientInsurancePolicy[];
  goals: ClientGoal[];
}

export interface ClientFormInput {
  name: string;
  age: number;
  occupation: string;
  annualIncomeInr: number;
  preferredLanguage: SupportedLanguage;
  financialGoalsText: string;
  riskProfile: RiskProfile;
  investmentHorizon: InvestmentHorizon;
}

export interface ClientAllocationSlice {
  label: InvestmentCategory;
  valueInr: number;
  sharePercent: number;
  color: string;
}

export interface ClientService {
  listClients: (options?: {
    delayMs?: number;
    simulateEmpty?: boolean;
    simulateError?: boolean;
    signal?: AbortSignal;
  }) => Promise<ClientRecord[]>;
}
