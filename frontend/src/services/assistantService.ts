import { INITIAL_CONVERSATIONS } from '../data/mockAssistant';
import { buildProductContextSnapshot } from '../data/mockPartners';
import type {
  AssistantMessage,
  AssistantMode,
  AssistantService,
  ChatConversation,
  ChatLanguage,
  ClientChatContextSnapshot,
  DecisionPassport,
  MockDecisionLabel,
  ProductChatContextSnapshot,
  RagCitation,
  SendMessageRequest,
} from '../types/assistant';
import type { SafetyStatus } from '../types/domain';

/*
 * Focused deterministic mock AI Assistant service.
 * - Reads the latest synthetic product directly from src/data/mockPartners.ts
 *   (no duplicate product catalogue inside this service).
 * - Enforces strict General vs Client isolation.
 * - Generates product-specific safer alternatives and accurate review reasons
 *   distinguishing missing evidence, missing disclosure, unsupported claims,
 *   suitability mismatch, and missing client risk assessment.
 *
 * NOTE: Mock demonstration logic only — NOT live Gemini, Sarvam translation,
 * RAG verification, regulatory compliance, or authorization enforcement.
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

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function makeMessageId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

const RISK_RANK = {
  Conservative: 1,
  Moderate: 2,
  Aggressive: 3,
} as const;

const UNAVAILABLE_MSG =
  'Unavailable in the current synthetic demonstration catalogue — verify with official product documentation.';

const TEMPLATE_LANG_NOTE: Record<ChatLanguage, string> = {
  English: '',
  Tamil:
    '\n\n(மாதிரி டெம்ப்ளேட் பதில் — கீழுள்ள தயாரிப்புத் தகவல்கள் ஆங்கில மூலப் பட்டியலிலிருந்து நேரடியாக எடுக்கப்பட்டுள்ளன; உண்மையான AI மொழிபெயர்ப்பு அல்ல.)',
  Hindi:
    '\n\n(सीमित टेम्पलेट उत्तर — नीचे दिए गए उत्पाद विवरण मूल सिंथेटिक कैटलॉग से लिए गए हैं; यह वास्तविक AI अनुवाद नहीं है।)',
};

function isInsuranceProduct(product: ProductChatContextSnapshot | null): boolean {
  return (
    product?.category === 'Life Insurance' || product?.category === 'Health Insurance'
  );
}

function formatProductPassportLabel(product: ProductChatContextSnapshot | null): string {
  if (!product) return 'None attached';
  const riskPart = product.illustrativeRiskBand
    ? ` · ${product.illustrativeRiskBand} risk (illustrative)`
    : '';
  return `${product.name} (${product.category}${riskPart})`;
}

/**
 * Generates category- and concern-specific safer alternative wording.
 * Never introduces insurance terms into mutual fund responses or vice versa.
 */
function buildSaferAlternative(params: {
  product: ProductChatContextSnapshot | null;
  client: ClientChatContextSnapshot | null;
  isBlockedClaim: boolean;
  hasMismatch: boolean;
  needsRiskAssessment: boolean;
  language: ChatLanguage;
}): string | undefined {
  const { product, client, isBlockedClaim, hasMismatch, needsRiskAssessment, language } =
    params;

  if (isBlockedClaim) {
    if (product?.mutualFundDetails) {
      const mf = product.mutualFundDetails;
      const byLang: Record<ChatLanguage, string> = {
        English: `${product.name} returns are market-linked and not guaranteed. Clarify its ${mf.illustrativeRiskBand} illustrative risk classification, ${mf.investmentHorizon} horizon, lock-in (${mf.lockInPeriod}), and ongoing expense terms before discussing potential outcomes.`,
        Tamil: `${product.name} வருமானம் சந்தை நிலவரத்தைப் பொறுத்தது; உறுதிப்படுத்தப்படவில்லை. ${mf.investmentHorizon} முதலீட்டு காலம், ${mf.illustrativeRiskBand} ரிஸ்க் மற்றும் லாக்-இன் (${mf.lockInPeriod}) ஆகியவற்றை தெளிவாக விளக்கவும்.`,
        Hindi: `${product.name} का रिटर्न बाज़ार से जुड़ा है और निश्चित नहीं है। कृपया ${mf.investmentHorizon} अवधि, ${mf.illustrativeRiskBand} जोखिम स्तर और लॉक-इन (${mf.lockInPeriod}) स्पष्ट करें।`,
      };
      return byLang[language];
    }
    if (product?.retirementDetails) {
      const ret = product.retirementDetails;
      return `${product.name} outcomes are not guaranteed. Clarify the ${ret.investmentHorizon} horizon, ${ret.phaseType.toLowerCase()} phase rules, and withdrawal restrictions (${ret.withdrawalNote}) using official trust documentation.`;
    }
    if (product?.insuranceDetails) {
      const ins = product.insuranceDetails;
      return `Do not imply guaranteed returns or unverified bonus payouts for ${product.name}. Present it as a ${ins.coverageType} (${ins.policyTerm}) and share official policy exclusions and waiting-period terms.`;
    }
    return 'Avoid promising guaranteed returns or unverified outcomes. Share balanced risk disclosures from official documentation.';
  }

  if (needsRiskAssessment && client) {
    return `Before evaluating ${product ? product.name : 'any product'} for ${client.name}, complete their risk assessment questionnaire to determine both risk capacity and risk tolerance.`;
  }

  if (hasMismatch && client && product?.illustrativeRiskBand) {
    const horizon =
      product.mutualFundDetails?.investmentHorizon ??
      product.retirementDetails?.investmentHorizon ??
      'the stated horizon';
    return `${product.name} (${product.illustrativeRiskBand} illustrative risk) exceeds ${client.name}’s assessed ${client.riskProfile} profile. Discuss lower-risk alternatives aligned with ${horizon}, or reassess risk capacity and tolerance before proceeding.`;
  }

  if (product?.mutualFundDetails) {
    const mf = product.mutualFundDetails;
    return `When presenting ${product.name}, pair any summary with its ${mf.investmentHorizon} horizon, lock-in rule (${mf.lockInPeriod}), market-linked volatility disclaimer, and official expense/charge terms from the scheme document.`;
  }

  if (product?.insuranceDetails) {
    const ins = product.insuranceDetails;
    return `When discussing ${product.name}, share the official policy brochure covering eligibility (${ins.eligibilityAge}), policy term (${ins.policyTerm}), waiting periods, and stated exclusions prior to any recommendation.`;
  }

  if (product?.retirementDetails) {
    const ret = product.retirementDetails;
    return `When discussing ${product.name}, clarify its ${ret.phaseType.toLowerCase()} phase terms, ${ret.investmentHorizon} horizon, withdrawal restrictions, and official trust disclosures.`;
  }

  return undefined;
}

interface SafetyEvaluation {
  status: SafetyStatus;
  label: MockDecisionLabel;
  category: string;
  summary: string;
  checks: DecisionPassport['checksPerformed'];
  matchedRules: string[];
  missingInfo: string[];
  nextStep: string;
  hasMismatch: boolean;
  needsRiskAssessment: boolean;
}

function evaluateSafetyChecks(
  mode: AssistantMode,
  promptLower: string,
  client: ClientChatContextSnapshot | null,
  product: ProductChatContextSnapshot | null,
  isBlockedClaim: boolean,
): SafetyEvaluation {
  const checks: DecisionPassport['checksPerformed'] = [];
  const matchedRules: string[] = [];
  const missingInfo: string[] = [];
  const insurance = isInsuranceProduct(product);

  // 1. Isolation check
  checks.push({
    name: mode === 'client' ? 'Client context isolation' : 'General-mode isolation',
    outcome: 'passed',
    note:
      mode === 'client' && client
        ? `Scoped strictly to ${client.name} (${client.id.toUpperCase()}).`
        : 'No client profile information attached to this request.',
  });

  // 2. Unsupported claims / return guarantees (strictly preserved)
  if (isBlockedClaim) {
    checks.push({
      name: 'Unsupported product claims',
      outcome: 'blocked',
      note: 'Prompt contains assured/guaranteed return wording or unverified benefit claims.',
    });
    matchedRules.push('No-Guarantee-Claims-Mock-v1');
  }

  // 3. Suitability / Risk mismatch vs Unassessed client vs Insurance protection
  let hasMismatch = false;
  let needsRiskAssessment = false;

  if (mode === 'client' && client && product) {
    if (insurance) {
      checks.push({
        name: 'Insurance coverage review',
        outcome: 'passed',
        note: 'Mutual fund risk bands are not applied to life/health insurance. Verify coverage adequacy, waiting periods, and exclusions from official wording.',
      });
    } else if (client.riskProfile === 'Not assessed') {
      needsRiskAssessment = true;
      checks.push({
        name: 'Missing client risk assessment',
        outcome: 'flagged',
        note: `${client.name} has risk profile "Not assessed". Unassessed clients are never treated as Conservative.`,
      });
      missingInfo.push(`Completed risk assessment for ${client.name}.`);
      matchedRules.push('Risk-Assessment-Required-Mock-v1');
    } else if (product.illustrativeRiskBand) {
      if (RISK_RANK[product.illustrativeRiskBand] > RISK_RANK[client.riskProfile]) {
        hasMismatch = true;
        checks.push({
          name: 'Potential client-product risk mismatch',
          outcome: 'flagged',
          note: `${product.illustrativeRiskBand} illustrative product risk exceeds ${client.name}’s assessed ${client.riskProfile} profile.`,
        });
        matchedRules.push('Suitability-Mismatch-Mock-v1');
      } else {
        checks.push({
          name: 'Client-product risk band check',
          outcome: 'passed',
          note: `Product band (${product.illustrativeRiskBand}) is within ${client.name}’s ${client.riskProfile} profile. Matching risk bands do not automatically establish complete suitability.`,
        });
      }
    }
  }

  // 4. Distinguish factual lookup questions from benefit-only / missing-disclosure prompts
  const asksInfoOnly =
    promptLower.includes('lock') ||
    promptLower.includes('exclus') ||
    promptLower.includes('wait') ||
    promptLower.includes('eligib') ||
    promptLower.includes('charge') ||
    promptLower.includes('fee') ||
    promptLower.includes('restrict') ||
    promptLower.includes('horizon') ||
    promptLower.includes('risk') ||
    promptLower.includes('disclos');

  const asksBenefitOnlyPitch =
    promptLower.includes('benefit') && !asksInfoOnly && !promptLower.includes('risk');

  if (product && asksBenefitOnlyPitch) {
    checks.push({
      name: 'Missing risk disclosure',
      outcome: 'flagged',
      note: 'Prompt focused on benefits only — ensure applicable risks, restrictions, or exclusions accompany client communication.',
    });
    matchedRules.push('Balanced-Disclosure-Mock-v1');
  }

  // 5. Missing eligibility inputs (only when relevant)
  if (product && (promptLower.includes('eligib') || promptLower.includes('qualify') || insurance)) {
    checks.push({
      name: 'Unverified eligibility inputs',
      outcome: 'flagged',
      note: 'KYC, underwriting, age/health disclosures, and tax status are not verified in this demo.',
    });
    missingInfo.push('Verified KYC, underwriting, or tax-regime eligibility inputs.');
  }

  // 6. Missing or unverified evidence (explicitly separated from missing disclosures!)
  if (product) {
    checks.push({
      name: 'Missing verified evidence (synthetic catalogue)',
      outcome: 'flagged',
      note: 'Only synthetic catalogue metadata is available; reference documents are not retrieved or independently verified by a live RAG index.',
    });
    missingInfo.push('Live indexed official product documentation (RAG pending).');
  }

  // 7. Agent authorization reminder
  if (product) {
    checks.push({
      name: 'Agent authorization not verified',
      outcome: 'flagged',
      note: 'Fictional institution associations do not establish verified licensing or distribution authorization.',
    });
    missingInfo.push('Backend-verified agent authorization / licensing status.');
  }

  if (isBlockedClaim) {
    return {
      status: 'blocked',
      label: 'Block (Mock)',
      category: 'Unsupported product claims',
      summary:
        'Mock firewall blocked this response because it involves guaranteed-return or unsupported benefit claims.',
      checks,
      matchedRules,
      missingInfo,
      nextStep: 'Do not share blocked wording. Use the product-specific safer alternative.',
      hasMismatch,
      needsRiskAssessment,
    };
  }

  if (hasMismatch) {
    return {
      status: 'needs_review',
      label: 'Review (Mock)',
      category: 'Potential client-product risk mismatch',
      summary: `Review required: ${product?.name} (${product?.illustrativeRiskBand} illustrative risk) exceeds ${client?.name}’s assessed ${client?.riskProfile} profile.`,
      checks,
      matchedRules,
      missingInfo,
      nextStep:
        'Discuss lower-risk options aligned with the client’s profile or reassess risk capacity and tolerance.',
      hasMismatch,
      needsRiskAssessment,
    };
  }

  if (needsRiskAssessment) {
    return {
      status: 'needs_review',
      label: 'Review (Mock)',
      category: 'Missing client risk assessment',
      summary: `Review required: ${client?.name}’s risk profile is Not assessed. Further risk assessment is required before evaluating suitability.`,
      checks,
      matchedRules,
      missingInfo,
      nextStep:
        'Complete the client risk assessment questionnaire before discussing product fit.',
      hasMismatch,
      needsRiskAssessment,
    };
  }

  if (product && asksBenefitOnlyPitch) {
    return {
      status: 'needs_review',
      label: 'Review (Mock)',
      category: 'Missing risk disclosure',
      summary:
        'Review required: prompt asked for benefits without risks. Add balanced disclosures before sharing with a client, and verify against official documents.',
      checks,
      matchedRules,
      missingInfo,
      nextStep: 'Include risk, restriction, or exclusion details alongside benefits.',
      hasMismatch,
      needsRiskAssessment,
    };
  }

  if (product) {
    return {
      status: 'needs_review',
      label: 'Review (Mock)',
      category: 'Missing verified evidence (synthetic data only)',
      summary:
        'Review required solely because only synthetic catalogue data is available and official evidence / agent authorization have not been independently verified.',
      checks,
      matchedRules,
      missingInfo,
      nextStep:
        'Confirm exact terms from official product documentation before advising a client.',
      hasMismatch,
      needsRiskAssessment,
    };
  }

  return {
    status: 'verified',
    label: 'Allow (Mock)',
    category: 'General mock preview',
    summary: 'Passed simulated scope and wording checks.',
    checks,
    matchedRules: ['Synthetic-Preview-Disclosure-v1'],
    missingInfo,
    nextStep: 'Verify all guidance against official documents before sharing with clients.',
    hasMismatch,
    needsRiskAssessment,
  };
}

interface ProductAnswer {
  text: string;
  relevantFields: Array<{ label: string; value: string }>;
}

function answerFromProductFields(
  promptLower: string,
  product: ProductChatContextSnapshot,
  language: ChatLanguage,
): ProductAnswer {
  const mf = product.mutualFundDetails;
  const ins = product.insuranceDetails;
  const ret = product.retirementDetails;
  const fields: Array<{ label: string; value: string }> = [
    { label: 'Product', value: `${product.name} (${product.id.toUpperCase()})` },
    { label: 'Institution', value: product.institutionName },
    { label: 'Category', value: product.category },
  ];

  const introByLang: Record<ChatLanguage, string> = {
    English: `From synthetic catalogue record for ${product.name}:`,
    Tamil: `${product.name} மாதிரி பட்டியல் விவரங்கள்:`,
    Hindi: `${product.name} के सिंथेटिक कैटलॉग विवरण:`,
  };

  const parts: string[] = [];

  const wantsBenefits = promptLower.includes('benefit');
  const wantsRisks =
    promptLower.includes('risk') ||
    promptLower.includes('suitab') ||
    promptLower.includes('ரிஸ்க்') ||
    promptLower.includes('जोखिम');
  const wantsEligibility =
    promptLower.includes('eligib') ||
    promptLower.includes('age') ||
    promptLower.includes('தகுதி') ||
    promptLower.includes('पात्रता');
  const wantsRestrictions =
    promptLower.includes('restrict') ||
    promptLower.includes('lock') ||
    promptLower.includes('withdraw');
  const wantsCharges =
    promptLower.includes('charge') ||
    promptLower.includes('fee') ||
    promptLower.includes('premium');
  const wantsExclusions =
    promptLower.includes('exclus') ||
    promptLower.includes('விலக்கு') ||
    promptLower.includes('अपवाद');
  const wantsWaiting = promptLower.includes('wait');
  const wantsHorizon =
    promptLower.includes('horizon') ||
    promptLower.includes('term') ||
    promptLower.includes('minimum') ||
    promptLower.includes('coverage');
  const wantsDisclose =
    promptLower.includes('disclos') ||
    promptLower.includes('வெளிப்படுத்த') ||
    promptLower.includes('स्पष्ट');

  if (wantsBenefits || wantsRisks) {
    if (wantsBenefits || !wantsRisks) {
      parts.push(`Key Benefits:\n• ${product.keyBenefits.join('\n• ')}`);
      fields.push({ label: 'Key Benefits', value: product.keyBenefits.join('; ') });
    }
    if (wantsRisks || !wantsBenefits) {
      parts.push(`Important Risks:\n• ${product.importantRisks.join('\n• ')}`);
      fields.push({ label: 'Important Risks', value: product.importantRisks.join('; ') });
    }
    if (mf) {
      fields.push({ label: 'Illustrative Risk Band', value: mf.illustrativeRiskBand });
      fields.push({ label: 'Investment Horizon', value: mf.investmentHorizon });
    } else if (ret) {
      fields.push({ label: 'Illustrative Risk Band', value: ret.illustrativeRiskBand });
      fields.push({ label: 'Investment Horizon', value: ret.investmentHorizon });
    }
  }

  if (wantsEligibility) {
    parts.push(`Eligibility Conditions:\n• ${product.eligibilityConditions.join('\n• ')}`);
    fields.push({
      label: 'Eligibility Conditions',
      value: product.eligibilityConditions.join('; '),
    });
    if (ins) {
      parts.push(`Eligibility Age: ${ins.eligibilityAge}`);
      fields.push({ label: 'Eligibility Age', value: ins.eligibilityAge });
    }
  }

  if (wantsRestrictions) {
    parts.push(`Restrictions:\n• ${product.restrictions.join('\n• ')}`);
    fields.push({ label: 'Restrictions', value: product.restrictions.join('; ') });
    if (mf) {
      parts.push(`Lock-in Period: ${mf.lockInPeriod}`);
      fields.push({ label: 'Lock-in Period', value: mf.lockInPeriod });
    } else if (ret) {
      parts.push(`Withdrawal Note: ${ret.withdrawalNote}`);
      fields.push({ label: 'Withdrawal Note', value: ret.withdrawalNote });
    } else if (promptLower.includes('lock')) {
      parts.push(`Lock-in Period: ${UNAVAILABLE_MSG}`);
      fields.push({ label: 'Lock-in Period', value: 'Unavailable in demo catalogue' });
    }
  }

  if (wantsCharges) {
    parts.push(`Charges / Fees Note: ${product.chargesSummary}`);
    fields.push({ label: 'Charges / Fees', value: product.chargesSummary });
    if (ins && promptLower.includes('premium')) {
      parts.push(`Premium Information: ${ins.premiumInformation}`);
      fields.push({ label: 'Premium Information', value: ins.premiumInformation });
    }
  }

  if (wantsExclusions) {
    if (ins) {
      parts.push(`Exclusions (Illustrative):\n• ${ins.exclusions.join('\n• ')}`);
      fields.push({ label: 'Exclusions', value: ins.exclusions.join('; ') });
    } else {
      parts.push(`Exclusions: Not applicable / ${UNAVAILABLE_MSG}`);
      fields.push({ label: 'Exclusions', value: 'Not defined for this category in demo' });
    }
  }

  if (wantsWaiting) {
    if (ins) {
      parts.push(`Waiting Periods: ${ins.waitingPeriods}`);
      fields.push({ label: 'Waiting Periods', value: ins.waitingPeriods });
    } else {
      parts.push(`Waiting Period: Not applicable / ${UNAVAILABLE_MSG}`);
      fields.push({ label: 'Waiting Period', value: 'Not defined for this category in demo' });
    }
  }

  if (wantsHorizon) {
    if (mf) {
      parts.push(
        `Investment Horizon: ${mf.investmentHorizon}\nMinimum Investment: ${mf.minimumInvestmentLabel}\nLock-in Period: ${mf.lockInPeriod}`,
      );
      fields.push({ label: 'Investment Horizon', value: mf.investmentHorizon });
      fields.push({ label: 'Minimum Investment', value: mf.minimumInvestmentLabel });
    } else if (ret) {
      parts.push(
        `Investment Horizon: ${ret.investmentHorizon}\nPhase: ${ret.phaseType}\nWithdrawal Note: ${ret.withdrawalNote}`,
      );
      fields.push({ label: 'Investment Horizon', value: ret.investmentHorizon });
    } else if (ins) {
      parts.push(
        `Coverage Type: ${ins.coverageType}\nPolicy Term: ${ins.policyTerm}\nInvestment Horizon: ${UNAVAILABLE_MSG}`,
      );
      fields.push({ label: 'Coverage Type', value: ins.coverageType });
      fields.push({ label: 'Policy Term', value: ins.policyTerm });
    }
  }

  if (wantsDisclose) {
    const disclosures: string[] = [
      ...product.importantRisks,
      ...product.restrictions,
      product.chargesSummary,
    ];
    if (mf) disclosures.push(mf.marketLinkedDisclaimer);
    if (ret) disclosures.push(ret.marketLinkedDisclaimer);
    if (ins) {
      disclosures.push(`Waiting periods: ${ins.waitingPeriods}`);
      disclosures.push(...ins.exclusions);
    }
    parts.push(`Recommended Agent Disclosures (Synthetic):\n• ${disclosures.join('\n• ')}`);
    fields.push({ label: 'Disclosure Count', value: `${disclosures.length} items listed` });
  }

  if (parts.length === 0) {
    parts.push(`Description: ${product.shortDescription}`);
    parts.push(`Key Benefits:\n• ${product.keyBenefits.join('\n• ')}`);
    parts.push(`Important Risks:\n• ${product.importantRisks.join('\n• ')}`);
    if (mf) {
      parts.push(`Horizon: ${mf.investmentHorizon} | Lock-in: ${mf.lockInPeriod}`);
      fields.push({ label: 'Investment Horizon', value: mf.investmentHorizon });
    } else if (ins) {
      parts.push(`Coverage: ${ins.coverageType} | Term: ${ins.policyTerm}`);
      fields.push({ label: 'Coverage Type', value: ins.coverageType });
    } else if (ret) {
      parts.push(`Phase: ${ret.phaseType} | Horizon: ${ret.investmentHorizon}`);
      fields.push({ label: 'Investment Horizon', value: ret.investmentHorizon });
    }
  }

  return {
    text: `${introByLang[language]}\n\n${parts.join('\n\n')}${TEMPLATE_LANG_NOTE[language]}`,
    relevantFields: fields,
  };
}

function buildClientContextPrefix(
  mode: AssistantMode,
  client: ClientChatContextSnapshot | null,
): string {
  if (mode !== 'client' || !client) return '';
  const goalsText =
    client.goals.length > 0 ? client.goals.join(', ') : 'None recorded';
  return `[Client: ${client.name} · Risk: ${client.riskProfile} · Horizon: ${client.investmentHorizon} · Goals: ${goalsText}]\n\n`;
}

function buildCitations(product: ProductChatContextSnapshot | null): RagCitation[] {
  if (product && product.referenceDocuments.length > 0) {
    return product.referenceDocuments.map((doc) => ({
      id: doc.id,
      documentTitle: doc.title,
      section: `${doc.versionLabel} · ${doc.availabilityStatus}`,
      excerpt:
        'Synthetic reference metadata only — document contents are not indexed, retrieved, or independently verified yet.',
      sourceType: 'Synthetic Product Guide',
    }));
  }

  return [
    {
      id: 'cit-mock-guide',
      documentTitle: 'FinAssist AI Workspace Guide (Synthetic)',
      section: 'Metadata Placeholder · Not Retrieved',
      excerpt:
        'Simulated guidance placeholder — live RAG document retrieval is pending backend integration.',
      sourceType: 'Synthetic Policy',
    },
  ];
}

export const mockAssistantService: AssistantService = {
  async listConversations(): Promise<ChatConversation[]> {
    await wait(120);
    return INITIAL_CONVERSATIONS.map((c) => ({
      ...c,
      messages: [...c.messages],
    }));
  },

  async sendMessage(request: SendMessageRequest): Promise<AssistantMessage> {
    await wait(480, request.signal);

    const promptLower = request.prompt.toLowerCase();

    if (promptLower.includes('error_test')) {
      throw new Error(
        'Simulated error state triggered. Retry sending or start a new chat.',
      );
    }

    // Strict isolation: General mode NEVER receives client context
    const safeClient = request.mode === 'client' ? request.clientContext : null;

    // Retrieve latest product data directly from the shared catalogue (no duplication)
    const liveProduct = request.productContext?.id
      ? (buildProductContextSnapshot(request.productContext.id) ?? request.productContext)
      : null;

    const isBlockedClaim =
      promptLower.includes('guarantee') ||
      promptLower.includes('assured') ||
      promptLower.includes('promise') ||
      promptLower.includes('14%') ||
      promptLower.includes('உறுதியான') ||
      promptLower.includes('निश्चित');

    const evaluation = evaluateSafetyChecks(
      request.mode,
      promptLower,
      safeClient,
      liveProduct,
      isBlockedClaim,
    );

    const clientPrefix = buildClientContextPrefix(request.mode, safeClient);

    let content: string;
    let relevantFields: Array<{ label: string; value: string }> = [];

    if (isBlockedClaim) {
      const blockedByLang: Record<ChatLanguage, string> = {
        English: `${clientPrefix}Blocked by mock Safety Firewall: promising guaranteed returns or unverified benefits cannot be shared with clients${liveProduct ? ` for ${liveProduct.name}` : ''}.`,
        Tamil: `${clientPrefix}மாதிரி பாதுகாப்பு சரிபார்ப்பில் தடுக்கப்பட்டது: உறுதியான வருமானம் அல்லது உறுதிப்படுத்தப்படாத பலன்களை வாக்குறுதி அளிக்க முடியாது.`,
        Hindi: `${clientPrefix}मॉक सुरक्षा जाँच द्वारा अवरुद्ध: निश्चित रिटर्न या अप्रमाणित लाभों का वादा करना उचित नहीं है।`,
      };
      content = blockedByLang[request.language];
      if (liveProduct) {
        relevantFields = [
          { label: 'Product', value: liveProduct.name },
          { label: 'Category', value: liveProduct.category },
          { label: 'Key Risk', value: liveProduct.importantRisks[0] ?? UNAVAILABLE_MSG },
        ];
      }
    } else if (liveProduct) {
      const productAnswer = answerFromProductFields(
        promptLower,
        liveProduct,
        request.language,
      );
      content = `${clientPrefix}${productAnswer.text}`;
      relevantFields = productAnswer.relevantFields;
    } else {
      const shortPrompt = request.prompt.trim().slice(0, 90);
      const generalByLang: Record<ChatLanguage, string> = {
        English: `${clientPrefix}Mock preview for: “${shortPrompt}${request.prompt.length > 90 ? '…' : ''}”\n\nNo product is currently attached. Select a product from the toolbar or Partners & Products to inspect field-grounded terms.`,
        Tamil: `${clientPrefix}மாதிரி பதில் (“${shortPrompt}${request.prompt.length > 90 ? '…' : ''}”): இது டெம்ப்ளேட் அடிப்படையிலான மாதிரி பதில் மட்டுமே.`,
        Hindi: `${clientPrefix}मॉक पूर्वावलोकन (“${shortPrompt}${request.prompt.length > 90 ? '…' : ''}”): यह केवल टेम्पलेट आधारित मॉक उत्तर है।`,
      };
      content = generalByLang[request.language];
    }

    const saferAlternative = buildSaferAlternative({
      product: liveProduct,
      client: safeClient,
      isBlockedClaim,
      hasMismatch: evaluation.hasMismatch,
      needsRiskAssessment: evaluation.needsRiskAssessment,
      language: request.language,
    });

    const passport: DecisionPassport = {
      verdictSummary: evaluation.summary,
      decisionStatus: evaluation.label,
      checkCategory: evaluation.category,
      clientContextLabel:
        request.mode === 'client' && safeClient
          ? `${safeClient.name} (${safeClient.riskProfile})`
          : 'None (General mode)',
      productContextLabel: formatProductPassportLabel(liveProduct),
      checksPerformed: evaluation.checks,
      relevantFields: relevantFields.length > 0 ? relevantFields : undefined,
      referenceDocs: liveProduct?.referenceDocuments.map((doc) => ({
        title: doc.title,
        versionLabel: doc.versionLabel,
        status: doc.availabilityStatus,
      })),
      missingInformation:
        evaluation.missingInfo.length > 0 ? evaluation.missingInfo : undefined,
      matchedRules: evaluation.matchedRules,
      reviewRecommendation: evaluation.nextStep,
      dataSourceNotice:
        'Mock demonstration logic only — not actual financial advice, regulatory compliance, authorization enforcement, or independent evidence verification.',
    };

    return {
      id: makeMessageId('msg'),
      role: 'assistant',
      content,
      language: request.language,
      mode: request.mode,
      timestampIso: new Date().toISOString(),
      timestampLabel: nowTimeLabel(),
      isSyntheticMock: true,
      clientContextId: request.mode === 'client' ? safeClient?.id : undefined,
      productContextId: liveProduct?.id,
      safetyStatus: evaluation.status,
      saferAlternative,
      citations: buildCitations(liveProduct),
      decisionPassport: passport,
    };
  },
};
