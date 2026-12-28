/*
 * Backend-agnostic Partners & Products interfaces.
 * Designed so synthetic in-memory data can later be replaced by FastAPI
 * endpoints and Nithila's RAG document metadata without inventing final API contracts.
 */

import type { PartnerInstitutionRef } from './domain';

export type ProductCategory =
  | 'Mutual Funds'
  | 'Life Insurance'
  | 'Health Insurance'
  | 'Retirement';

/**
 * Market-linked illustrative risk label.
 * Intentionally applied ONLY to mutual funds and market-linked retirement products —
 * never indiscriminately to protection insurance policies.
 */
export type ProductRiskBand = 'Conservative' | 'Moderate' | 'Aggressive';

export type ReferenceDocumentStatus =
  | 'Metadata only (RAG pending)'
  | 'Draft synthetic record'
  | 'Needs review (Mock)';

export interface ReferenceDocumentMeta {
  id: string;
  productId: string;
  institutionId: string;
  title: string;
  documentType:
    | 'Product Overview Note'
    | 'Policy Schedule Template'
    | 'Risk Disclosure Checklist'
    | 'Exclusions Summary';
  versionLabel: string;
  updatedDateIso: string;
  updatedDateLabel: string;
  sourceType: 'Synthetic Demonstration Metadata';
  availabilityStatus: ReferenceDocumentStatus;
}

export interface PartnerInstitution extends PartnerInstitutionRef {
  initials: string;
  description: string;
  associationStatus: 'Demo Association Only';
  serviceCategories: ProductCategory[];
  lastUpdatedLabel: string;
  notes: string;
}

export interface MutualFundSpecifics {
  investmentObjective: string;
  investmentHorizon: string;
  illustrativeRiskBand: ProductRiskBand;
  minimumInvestmentLabel: string;
  lockInPeriod: string;
  marketLinkedDisclaimer: string;
}

export interface InsuranceSpecifics {
  coverageType: string;
  eligibilityAge: string;
  policyTerm: string;
  premiumInformation: string;
  exclusions: string[];
  waitingPeriods: string;
}

export interface RetirementSpecifics {
  phaseType: 'Accumulation' | 'Annuity / Income';
  investmentHorizon: string;
  illustrativeRiskBand: ProductRiskBand;
  withdrawalNote: string;
  marketLinkedDisclaimer: string;
}

export interface FinancialProduct {
  id: string;
  institutionId: string;
  name: string;
  category: ProductCategory;
  shortDescription: string;
  keyBenefits: string[];
  importantRisks: string[];
  eligibilityConditions: string[];
  restrictions: string[];
  chargesSummary: string;
  lastUpdatedLabel: string;
  isSyntheticDemo: true;
  mutualFundDetails?: MutualFundSpecifics;
  insuranceDetails?: InsuranceSpecifics;
  retirementDetails?: RetirementSpecifics;
  referenceDocuments: ReferenceDocumentMeta[];
}

export interface ProductSafetyCheckPreview {
  id: string;
  label: string;
  status: 'Allow (Mock)' | 'Review (Mock)' | 'Block (Mock)';
  explanation: string;
}

export interface PartnersService {
  listInstitutions: (options?: {
    delayMs?: number;
    signal?: AbortSignal;
  }) => Promise<PartnerInstitution[]>;
  listProducts: (options?: {
    delayMs?: number;
    signal?: AbortSignal;
  }) => Promise<FinancialProduct[]>;
}
