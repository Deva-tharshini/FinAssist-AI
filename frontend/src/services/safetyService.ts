import { INITIAL_SEED_SAFETY_RECORDS } from '../data/mockSafetyRecords';
import type { AssistantMessage } from '../types/assistant';
import type { ClientRecord } from '../types/clients';
import type { FinancialProduct } from '../types/partners';
import type {
  ConcernBreakdownEntry,
  EvidenceTraceItem,
  ImmutableClientSnapshot,
  ImmutableProductSnapshot,
  SafetyAssessmentRecord,
  SafetyConcernEntry,
  SafetyMetrics,
  SafetyService,
  SafetySourceModule,
} from '../types/safety';

/*
 * Shared Safety Center service & pure calculation helpers.
 * Converts completed AssistantMessage / Follow-up Draft assessments into
 * immutable in-memory SafetyAssessmentRecord snapshots without duplicating
 * the underlying mock safety decision engine.
 */

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }

    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer);
        reject(new DOMException('Request aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

export const mockSafetyService: SafetyService = {
  async listSeedRecords(options = {}): Promise<SafetyAssessmentRecord[]> {
    const {
      delayMs = 120,
      simulateEmpty = false,
      simulateError = false,
      signal,
    } = options;

    await wait(delayMs, signal);

    if (simulateError) {
      throw new Error('Unable to load synthetic safety assessment records.');
    }

    if (simulateEmpty) {
      return [];
    }

    return INITIAL_SEED_SAFETY_RECORDS.map((record) => ({
      ...record,
      concerns: record.concerns.map((c) => ({ ...c })),
      claimAssessments: record.claimAssessments.map((c) => ({ ...c })),
      evidenceItems: record.evidenceItems.map((e) => ({ ...e })),
      clientSnapshot: record.clientSnapshot ? { ...record.clientSnapshot } : null,
      productSnapshot: record.productSnapshot ? { ...record.productSnapshot } : null,
      passport: { ...record.passport },
    }));
  },
};

export function createClientSnapshot(
  client: ClientRecord | null | undefined,
): ImmutableClientSnapshot | null {
  if (!client) return null;
  return {
    id: client.id,
    name: client.name,
    riskProfile: client.riskProfile,
    preferredLanguage: client.preferredLanguage,
    investmentHorizon: client.investmentHorizon,
  };
}

export function createProductSnapshot(
  product: FinancialProduct | null | undefined,
  institutionName?: string,
): ImmutableProductSnapshot | null {
  if (!product) return null;
  const illustrativeRiskBand =
    product.mutualFundDetails?.illustrativeRiskBand ??
    product.retirementDetails?.illustrativeRiskBand ??
    null;

  return {
    id: product.id,
    name: product.name,
    institutionName: institutionName ?? product.institutionId,
    category: product.category,
    illustrativeRiskBand,
  };
}

/** Maps existing AssistantMessage DecisionPassport output into an immutable history record. */
export function buildSafetyRecordFromAssessment(params: {
  id: string;
  passportId: string;
  sourceModule: SafetySourceModule;
  sourceRefId: string;
  originalInput: string;
  assessedSnapshot: string;
  assessedTargetLabel: 'Generated mock response' | 'Submitted follow-up draft';
  message: AssistantMessage;
  clientSnapshot: ImmutableClientSnapshot | null;
  productSnapshot: ImmutableProductSnapshot | null;
  now?: Date;
}): SafetyAssessmentRecord | null {
  const { message } = params;
  // Never invent an Allow record if assessment failed or has no safety decision
  if (!message.safetyStatus || !message.decisionPassport) {
    return null;
  }

  const now = params.now ?? new Date();
  const passport = message.decisionPassport;

  const concerns: SafetyConcernEntry[] = passport.checksPerformed
    .filter((check) => check.outcome === 'flagged' || check.outcome === 'blocked')
    .map((check, idx) => ({
      id: `${params.id}-c-${idx + 1}`,
      category: normalizeConcernCategory(check.name),
      outcome: check.outcome === 'blocked' ? 'blocked' : 'flagged',
      explanation: check.note,
    }));

  const evidenceItems: EvidenceTraceItem[] = [];
  if (passport.relevantFields && passport.relevantFields.length > 0) {
    evidenceItems.push({
      id: `${params.id}-ev-cat`,
      title: params.productSnapshot
        ? `${params.productSnapshot.name} (catalogue fields)`
        : 'Synthetic catalogue fields',
      tier: 'Synthetic product catalogue field',
      detail: passport.relevantFields.map((f) => `${f.label}: ${f.value}`).join(' · '),
      verificationStatus: 'Not verified (Mock)',
    });
  }

  if (passport.referenceDocs && passport.referenceDocs.length > 0) {
    passport.referenceDocs.forEach((doc, idx) => {
      evidenceItems.push({
        id: `${params.id}-ev-doc-${idx + 1}`,
        title: doc.title,
        tier: 'Synthetic reference document metadata',
        detail: `${doc.versionLabel} · ${doc.status}`,
        verificationStatus: 'Not available',
      });
    });
  } else {
    evidenceItems.push({
      id: `${params.id}-ev-missing`,
      title: 'No retrieved regulatory or RAG evidence',
      tier: 'Missing evidence',
      detail: 'Live RAG retrieval and independent verification are not connected.',
      verificationStatus: 'Not available',
    });
  }

  const decisionLabel =
    message.safetyStatus === 'blocked'
      ? 'Block (Mock)'
      : message.safetyStatus === 'needs_review'
        ? 'Review (Mock)'
        : 'Allow (Mock)';

  const primaryConcern =
    concerns[0]?.category ??
    (passport.checkCategory && passport.checkCategory !== 'General mock preview'
      ? normalizeConcernCategory(passport.checkCategory)
      : 'None detected (Mock)');

  return {
    id: params.id,
    passportId: params.passportId,
    origin: 'session',
    sourceModule: params.sourceModule,
    sourceRefId: params.sourceRefId,
    clientSnapshot: params.clientSnapshot ? { ...params.clientSnapshot } : null,
    productSnapshot: params.productSnapshot ? { ...params.productSnapshot } : null,
    language: message.language,
    originalInput: params.originalInput,
    assessedSnapshot: params.assessedSnapshot,
    assessedTargetLabel: params.assessedTargetLabel,
    decision: message.safetyStatus,
    decisionLabel,
    primaryConcern,
    concerns,
    // Independent claim-level verification is NOT implemented in the mock engine
    claimAssessments: [],
    evidenceItems,
    reasoning: passport.verdictSummary,
    saferAlternative: message.saferAlternative,
    recommendedNextStep: passport.reviewRecommendation,
    assessedAtIso: now.toISOString(),
    assessedAtLabel: now.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    verificationMethod:
      params.sourceModule === 'Follow-up Draft'
        ? 'Mock keyword & rule check on submitted follow-up draft'
        : 'Mock keyword & rule check (no live AI / RAG)',
    verificationStatus: 'Mock check only',
    passport: {
      ...passport,
      checksPerformed: passport.checksPerformed.map((c) => ({ ...c })),
      matchedRules: [...passport.matchedRules],
      relevantFields: passport.relevantFields?.map((f) => ({ ...f })),
      referenceDocs: passport.referenceDocs?.map((d) => ({ ...d })),
      missingInformation: passport.missingInformation
        ? [...passport.missingInformation]
        : undefined,
    },
  };
}

function normalizeConcernCategory(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.includes('unsupported') || lower.includes('guarantee')) {
    return 'Unsupported product claims';
  }
  if (lower.includes('mismatch')) {
    return 'Client-product risk mismatch';
  }
  if (lower.includes('risk assessment')) {
    return 'Missing client risk assessment';
  }
  if (lower.includes('disclosure')) {
    return 'Missing material risk disclosures';
  }
  if (lower.includes('eligibility')) {
    return 'Unverified eligibility conditions';
  }
  if (lower.includes('authorization')) {
    return 'Unverified agent authorization';
  }
  if (lower.includes('evidence') || lower.includes('outdated')) {
    return 'Missing verified evidence';
  }
  return raw;
}

export function computeSafetyMetrics(records: SafetyAssessmentRecord[]): SafetyMetrics {
  let allowCount = 0;
  let reviewCount = 0;
  let blockCount = 0;
  let sessionCount = 0;
  let seedCount = 0;

  for (const record of records) {
    if (record.decision === 'verified') allowCount += 1;
    else if (record.decision === 'needs_review') reviewCount += 1;
    else if (record.decision === 'blocked') blockCount += 1;

    if (record.origin === 'session') sessionCount += 1;
    else seedCount += 1;
  }

  return {
    total: records.length,
    allowCount,
    reviewCount,
    blockCount,
    sessionCount,
    seedCount,
  };
}

export function computeConcernBreakdown(
  records: SafetyAssessmentRecord[],
): ConcernBreakdownEntry[] {
  const counts = new Map<string, number>();

  for (const record of records) {
    for (const concern of record.concerns) {
      counts.set(concern.category, (counts.get(concern.category) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
}
