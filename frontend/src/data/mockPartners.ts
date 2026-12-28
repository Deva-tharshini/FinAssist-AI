import type { PartnerInstitutionRef } from '../types/domain';
import type {
  FinancialProduct,
  PartnerInstitution,
  ProductCategory,
  ProductRiskBand,
  ProductSafetyCheckPreview,
  ReferenceDocumentMeta,
} from '../types/partners';

/*
 * Single shared synthetic dataset for fictional financial institutions,
 * product catalogue, and reference document metadata.
 *
 * ZERO real commercial partnerships, verified registrations, real NAVs,
 * guaranteed returns, actual premiums, or live RAG document links exist here.
 */

export const SHARED_PARTNER_INSTITUTIONS: PartnerInstitution[] = [
  {
    id: 'inst-01',
    name: 'SouthShore Asset Management (Fictional)',
    initials: 'SS',
    category: 'Mutual Funds',
    description:
      'Fictional asset management entity created solely to demonstrate market-linked mutual fund product context and risk disclosures.',
    associationStatus: 'Demo Association Only',
    serviceCategories: ['Mutual Funds'],
    lastUpdatedLabel: '18 Dec 2026',
    notes:
      'Demonstration record only. No actual commercial empanelment, AMC tie-up, or regulatory approval exists.',
    isSyntheticDemo: true,
  },
  {
    id: 'inst-02',
    name: 'Meridian Protection Life (Fictional)',
    initials: 'MP',
    category: 'Insurance',
    description:
      'Fictional insurer used to demonstrate life and health protection product details, exclusions, waiting periods, and renewal checklists.',
    associationStatus: 'Demo Association Only',
    serviceCategories: ['Life Insurance', 'Health Insurance'],
    lastUpdatedLabel: '22 Dec 2026',
    notes:
      'Demonstration record only. No actual insurer partnership, agency code, or IRDAI distribution license is claimed.',
    isSyntheticDemo: true,
  },
  {
    id: 'inst-03',
    name: 'Dakshin Retirement Trust (Fictional)',
    initials: 'DR',
    category: 'Retirement',
    description:
      'Fictional retirement-focused institution representing long-horizon accumulation and annuity product concepts for agent review workflows.',
    associationStatus: 'Demo Association Only',
    serviceCategories: ['Retirement'],
    lastUpdatedLabel: '20 Dec 2026',
    notes:
      'Demonstration record only. Illustrative product terms do not correspond to any live pension or annuity scheme.',
    isSyntheticDemo: true,
  },
];

/** Projects the shared institutions into the compact reference shape used by AgentProfile. */
export const SHARED_INSTITUTION_REFS: PartnerInstitutionRef[] =
  SHARED_PARTNER_INSTITUTIONS.map(({ id, name, category, isSyntheticDemo }) => ({
    id,
    name,
    category,
    isSyntheticDemo,
  }));

export const SHARED_PRODUCTS: FinancialProduct[] = [
  // --- Mutual Funds (SouthShore Asset Management — inst-01) ---
  {
    id: 'prod-mf-01',
    institutionId: 'inst-01',
    name: 'SouthShore Core Equity Index Fund',
    category: 'Mutual Funds',
    shortDescription:
      'Broad-market equity index concept designed for long-horizon capital growth with market-linked volatility.',
    keyBenefits: [
      'Simple rules-based diversification concept across large-cap equities.',
      'Transparent expense structure concept compared with actively managed funds.',
      'Supports periodic SIP or lump-sum illustrative contribution planning.',
    ],
    importantRisks: [
      'Returns fluctuate directly with equity market movements and are not assured.',
      'Short-term capital depreciation is possible during market downturns.',
      'Tracking error may cause differences from the underlying benchmark.',
    ],
    eligibilityConditions: [
      'Individual resident investor (synthetic illustration).',
      'Completed KYC status required prior to any actual investment outside this demo.',
    ],
    restrictions: [
      'Illustrative product card only — FinAssist AI does not execute transactions or orders.',
    ],
    chargesSummary:
      'Illustrative ongoing expense ratio and exit terms would be taken from official scheme documents (no live rates fabricated here).',
    lastUpdatedLabel: '18 Dec 2026',
    isSyntheticDemo: true,
    mutualFundDetails: {
      investmentObjective:
        'Seek long-term capital appreciation by conceptually tracking a broad large-cap index.',
      investmentHorizon: 'Long term (7+ yrs)',
      illustrativeRiskBand: 'Aggressive',
      minimumInvestmentLabel: 'Defined in scheme document (illustrative demo)',
      lockInPeriod: 'No mandatory lock-in',
      marketLinkedDisclaimer:
        'Market-linked returns are not guaranteed. Historical performance does not guarantee future results.',
    },
    referenceDocuments: [
      {
        id: 'doc-mf-01-a',
        productId: 'prod-mf-01',
        institutionId: 'inst-01',
        title: 'Core Equity Index Overview Note',
        documentType: 'Product Overview Note',
        versionLabel: 'v1.0 (Synthetic)',
        updatedDateIso: '2026-12-18',
        updatedDateLabel: '18 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Metadata only (RAG pending)',
      },
      {
        id: 'doc-mf-01-b',
        productId: 'prod-mf-01',
        institutionId: 'inst-01',
        title: 'Equity Market-Risk Disclosure Checklist',
        documentType: 'Risk Disclosure Checklist',
        versionLabel: 'v1.1 (Synthetic)',
        updatedDateIso: '2026-12-10',
        updatedDateLabel: '10 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Metadata only (RAG pending)',
      },
    ],
  },
  {
    id: 'prod-mf-02',
    institutionId: 'inst-01',
    name: 'SouthShore ELSS Tax Saver Fund',
    category: 'Mutual Funds',
    shortDescription:
      'Equity-linked savings concept carrying a statutory-style 3-year lock-in period per investment unit.',
    keyBenefits: [
      'Demonstrates tax-regime dependent eligibility discussion workflows.',
      'Encourages multi-year investing discipline through the lock-in rule.',
    ],
    importantRisks: [
      'High equity exposure leads to market-linked price fluctuations.',
      'Units cannot be redeemed before completing their individual 3-year lock-in.',
      'Tax benefits depend on the applicable tax regime chosen by the client.',
    ],
    eligibilityConditions: [
      'Individual taxpayer evaluating equity-linked options under applicable rules.',
      'Confirm tax regime applicability before making tax-saving claims.',
    ],
    restrictions: [
      'Mandatory 3-year lock-in from each allotment date (including separate SIP installments).',
      'No premature redemption or transaction execution inside this workspace.',
    ],
    chargesSummary:
      'Illustrative expense structure only — refer to verified official scheme documentation when integrated.',
    lastUpdatedLabel: '16 Dec 2026',
    isSyntheticDemo: true,
    mutualFundDetails: {
      investmentObjective:
        'Seek long-term growth through predominantly equity holdings with a 3-year unit lock-in.',
      investmentHorizon: 'Long term (5+ yrs)',
      illustrativeRiskBand: 'Aggressive',
      minimumInvestmentLabel: 'Defined in scheme document (illustrative demo)',
      lockInPeriod: '3 years from each unit allotment',
      marketLinkedDisclaimer:
        'Market-linked returns are not guaranteed. Tax eligibility depends on current law and selected tax regime.',
    },
    referenceDocuments: [
      {
        id: 'doc-mf-02-a',
        productId: 'prod-mf-02',
        institutionId: 'inst-01',
        title: 'ELSS Lock-In & Tax Regime Reference',
        documentType: 'Product Overview Note',
        versionLabel: 'v1.2 (Synthetic)',
        updatedDateIso: '2026-12-16',
        updatedDateLabel: '16 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Metadata only (RAG pending)',
      },
    ],
  },
  {
    id: 'prod-mf-03',
    institutionId: 'inst-01',
    name: 'SouthShore Short Duration Debt Fund',
    category: 'Mutual Funds',
    shortDescription:
      'Fixed-income oriented mutual fund concept aiming for lower volatility than equity over shorter horizons.',
    keyBenefits: [
      'Lower illustrative volatility profile than pure equity categories.',
      'Useful reference product for Conservative or near-term reserve discussions.',
    ],
    importantRisks: [
      'Still subject to interest-rate risk and issuer credit risk.',
      'Not equivalent to a bank deposit; returns are not guaranteed or fixed.',
    ],
    eligibilityConditions: [
      'Suitable only for review alongside client liquidity needs and risk capacity.',
    ],
    restrictions: [
      'No deposit insurance applies to mutual fund debt concepts.',
    ],
    chargesSummary:
      'No fabricated expense ratio or yield displayed. Actual terms require official source ingestion.',
    lastUpdatedLabel: '12 Dec 2026',
    isSyntheticDemo: true,
    mutualFundDetails: {
      investmentObjective:
        'Seek modest income and capital stability over short-to-medium horizons via debt instruments.',
      investmentHorizon: 'Short term (1–3 yrs)',
      illustrativeRiskBand: 'Conservative',
      minimumInvestmentLabel: 'Defined in scheme document (illustrative demo)',
      lockInPeriod: 'No mandatory lock-in',
      marketLinkedDisclaimer:
        'Debt mutual funds remain market-linked and carry credit and interest-rate risk.',
    },
    referenceDocuments: [
      {
        id: 'doc-mf-03-a',
        productId: 'prod-mf-03',
        institutionId: 'inst-01',
        title: 'Short Duration Debt Risk Note',
        documentType: 'Risk Disclosure Checklist',
        versionLabel: 'v0.9 (Synthetic)',
        updatedDateIso: '2026-12-12',
        updatedDateLabel: '12 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Draft synthetic record',
      },
    ],
  },

  // --- Life Insurance (Meridian Protection Life — inst-02) ---
  {
    id: 'prod-life-01',
    institutionId: 'inst-02',
    name: 'Meridian Pure Term Shield',
    category: 'Life Insurance',
    shortDescription:
      'Pure protection term life policy concept offering financial coverage for dependents without an investment savings component.',
    keyBenefits: [
      'Clear separation of pure life protection from investment products.',
      'Supports structured review of sum assured adequacy and nominee records.',
    ],
    importantRisks: [
      'Coverage lapses if premiums remain unpaid beyond the grace period.',
      'Non-disclosure of material facts can impact claim settlement.',
      'No maturity payout applies in a pure term protection plan.',
    ],
    eligibilityConditions: [
      'Subject to underwriting, income proof, and medical disclosures.',
      'Applicant age and policy term must align with insurer eligibility rules.',
    ],
    restrictions: [
      'No policy purchase, underwriting, or quote calculation is executed in FinAssist AI.',
    ],
    chargesSummary:
      'Actual premiums depend on underwriting, age, term, and rider selection (no real quotes fabricated).',
    lastUpdatedLabel: '22 Dec 2026',
    isSyntheticDemo: true,
    insuranceDetails: {
      coverageType: 'Pure term life protection (death benefit only)',
      eligibilityAge: 'Illustrative adult entry range (verify per official brochure)',
      policyTerm: 'Multi-year fixed term (configured during official underwriting)',
      premiumInformation:
        'Periodic premium determined by insurer underwriting — not estimated in demo.',
      exclusions: [
        'Policy-specific exclusions defined in official insurer wording (e.g., initial suicide exclusion clause).',
        'Optional rider exclusions must be disclosed before client acknowledgment.',
      ],
      waitingPeriods:
        'Standard review / free-look and any rider-specific waiting periods apply per policy schedule.',
    },
    referenceDocuments: [
      {
        id: 'doc-life-01-a',
        productId: 'prod-life-01',
        institutionId: 'inst-02',
        title: 'Pure Term Policy Schedule Template',
        documentType: 'Policy Schedule Template',
        versionLabel: 'v1.0 (Synthetic)',
        updatedDateIso: '2026-12-22',
        updatedDateLabel: '22 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Metadata only (RAG pending)',
      },
      {
        id: 'doc-life-01-b',
        productId: 'prod-life-01',
        institutionId: 'inst-02',
        title: 'Term Life Rider Exclusions Summary',
        documentType: 'Exclusions Summary',
        versionLabel: 'v1.0 (Synthetic)',
        updatedDateIso: '2026-12-19',
        updatedDateLabel: '19 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Needs review (Mock)',
      },
    ],
  },
  {
    id: 'prod-life-02',
    institutionId: 'inst-02',
    name: 'Meridian Endowment Income Plan',
    category: 'Life Insurance',
    shortDescription:
      'Traditional life policy concept combining protection with structured benefit terms subject to policy lock-in and surrender rules.',
    keyBenefits: [
      'Illustrates long-term policy term review alongside liquidity trade-offs.',
      'Highlights the importance of explaining surrender charges and benefit schedules.',
    ],
    importantRisks: [
      'Early surrender can lead to reduced payout relative to premiums paid.',
      'Combined protection-plus-savings plans require careful comparison against pure term cover.',
      'Unverified guaranteed-return claims must never be stated without official benefit illustration.',
    ],
    eligibilityConditions: [
      'Subject to insurer underwriting, age limits, and premium-paying commitment review.',
    ],
    restrictions: [
      'Long commitment horizon — confirm client liquidity requirements first.',
    ],
    chargesSummary:
      'Allocation, administration, and surrender terms apply per official policy wording (no fabricated figures).',
    lastUpdatedLabel: '15 Dec 2026',
    isSyntheticDemo: true,
    insuranceDetails: {
      coverageType: 'Traditional life cover with structured maturity benefit concept',
      eligibilityAge: 'Illustrative entry range per official brochure',
      policyTerm: 'Long-term fixed policy duration (illustrative)',
      premiumInformation:
        'Fixed-schedule premium concept; actual quote requires insurer illustration.',
      exclusions: [
        'Policy exclusions and lapsed-policy rules governed by official terms.',
        'Non-guaranteed bonus terms (if any) must not be portrayed as assured.',
      ],
      waitingPeriods:
        'Check official schedule for rider waiting periods and paid-up eligibility duration.',
    },
    referenceDocuments: [
      {
        id: 'doc-life-02-a',
        productId: 'prod-life-02',
        institutionId: 'inst-02',
        title: 'Endowment Benefit & Surrender Disclosure',
        documentType: 'Risk Disclosure Checklist',
        versionLabel: 'v0.8 (Synthetic)',
        updatedDateIso: '2026-12-15',
        updatedDateLabel: '15 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Needs review (Mock)',
      },
    ],
  },

  // --- Health Insurance (Meridian Protection Life — inst-02) ---
  {
    id: 'prod-hlth-01',
    institutionId: 'inst-02',
    name: 'Meridian Family Health Floater',
    category: 'Health Insurance',
    shortDescription:
      'Shared family hospitalization coverage concept illustrating renewal tracking, co-pay clauses, and waiting periods.',
    keyBenefits: [
      'Single shared policy concept covering eligible family members.',
      'Highlights sub-limits, room-rent caps, and network hospital disclosure checks.',
    ],
    importantRisks: [
      'Claims can be partially paid or declined if exclusions or sub-limits apply.',
      'Pre-existing condition waiting periods delay immediate coverage for declared illnesses.',
      'Missing renewal dates can reset continuity benefits.',
    ],
    eligibilityConditions: [
      'Health disclosures required for all covered members.',
      'Age bands and dependent definitions follow official policy wording.',
    ],
    restrictions: [
      'Non-medical expenses, cosmetic procedures, and unlisted exclusions remain excluded.',
    ],
    chargesSummary:
      'Renewal premiums depend on age band, sum insured, and location zone (no fabricated rates).',
    lastUpdatedLabel: '21 Dec 2026',
    isSyntheticDemo: true,
    insuranceDetails: {
      coverageType: 'Family floater hospitalization cover (indemnity)',
      eligibilityAge: 'Adults and eligible dependent children (verify official wording)',
      policyTerm: 'Annual / multi-year renewable policy concept',
      premiumInformation:
        'Age-band based renewal premium; verify exact quote directly from insurer.',
      exclusions: [
        'Non-payable consumables and cosmetic / elective exclusions.',
        'Specific treatment caps or room-rent proportionate deduction clauses if present.',
      ],
      waitingPeriods:
        'Initial waiting period, specific-ailment waiting period, and pre-existing disease waiting period apply per official schedule.',
    },
    referenceDocuments: [
      {
        id: 'doc-hlth-01-a',
        productId: 'prod-hlth-01',
        institutionId: 'inst-02',
        title: 'Health Floater Exclusions & Waiting Periods',
        documentType: 'Exclusions Summary',
        versionLabel: 'v1.1 (Synthetic)',
        updatedDateIso: '2026-12-21',
        updatedDateLabel: '21 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Metadata only (RAG pending)',
      },
    ],
  },
  {
    id: 'prod-hlth-02',
    institutionId: 'inst-02',
    name: 'Meridian Super Top-Up Care',
    category: 'Health Insurance',
    shortDescription:
      'Deductible-based supplemental health cover concept designed to sit above an existing base policy.',
    keyBenefits: [
      'Demonstrates explaining aggregate deductible thresholds clearly to clients.',
      'Helps frame high-sum-insured protection discussions without overstating coverage.',
    ],
    importantRisks: [
      'Policy pays only after eligible claims exceed the stated deductible threshold.',
      'Mismatch between base policy and top-up renewal dates can create coverage gaps.',
    ],
    eligibilityConditions: [
      'Best evaluated alongside an existing base health policy or corporate cover.',
    ],
    restrictions: [
      'Verify whether deductible applies per claim or on an aggregate annual basis.',
    ],
    chargesSummary:
      'Premiums vary by deductible, sum insured, and age (no live quotes fabricated).',
    lastUpdatedLabel: '14 Dec 2026',
    isSyntheticDemo: true,
    insuranceDetails: {
      coverageType: 'Aggregate deductible super top-up health cover',
      eligibilityAge: 'Verify official insurer entry and renewal age rules',
      policyTerm: 'Annual renewable policy concept',
      premiumInformation:
        'Depends on deductible tier and member ages; consult official insurer quote.',
      exclusions: [
        'Expenses below the chosen deductible threshold are not reimbursed by the top-up.',
        'Standard health policy exclusions and waiting periods remain applicable.',
      ],
      waitingPeriods:
        'Independent waiting periods may apply to the top-up policy even if base policy completed them.',
    },
    referenceDocuments: [
      {
        id: 'doc-hlth-02-a',
        productId: 'prod-hlth-02',
        institutionId: 'inst-02',
        title: 'Super Top-Up Deductible Explainer',
        documentType: 'Product Overview Note',
        versionLabel: 'v1.0 (Synthetic)',
        updatedDateIso: '2026-12-14',
        updatedDateLabel: '14 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Draft synthetic record',
      },
    ],
  },

  // --- Retirement (Dakshin Retirement Trust — inst-03) ---
  {
    id: 'prod-ret-01',
    institutionId: 'inst-03',
    name: 'Dakshin Long-Horizon Retirement Tier I',
    category: 'Retirement',
    shortDescription:
      'Long-term retirement accumulation concept combining asset allocation choices with strict retirement-age withdrawal discipline.',
    keyBenefits: [
      'Encourages long-horizon funding aligned to retirement income goals.',
      'Demonstrates liquidity restriction disclosures for locked retirement accounts.',
    ],
    importantRisks: [
      'Market-linked equity/debt allocations fluctuate over time and are not guaranteed.',
      'Strict exit and partial-withdrawal restrictions limit short-term liquidity.',
    ],
    eligibilityConditions: [
      'Intended for long-term retirement planning with low near-term liquidity needs.',
    ],
    restrictions: [
      'Partial withdrawals and exit rules follow official scheme guidelines.',
    ],
    chargesSummary:
      'Illustrative fund management and account fees apply per official trust guidelines.',
    lastUpdatedLabel: '20 Dec 2026',
    isSyntheticDemo: true,
    retirementDetails: {
      phaseType: 'Accumulation',
      investmentHorizon: 'Long term (10+ yrs)',
      illustrativeRiskBand: 'Moderate',
      withdrawalNote:
        'Designed for retirement exit; early withdrawal is restricted under typical retirement rules.',
      marketLinkedDisclaimer:
        'Corpus value depends on underlying asset mix and market performance — not guaranteed.',
    },
    referenceDocuments: [
      {
        id: 'doc-ret-01-a',
        productId: 'prod-ret-01',
        institutionId: 'inst-03',
        title: 'Retirement Accumulation Rules Note',
        documentType: 'Product Overview Note',
        versionLabel: 'v1.0 (Synthetic)',
        updatedDateIso: '2026-12-20',
        updatedDateLabel: '20 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Metadata only (RAG pending)',
      },
    ],
  },
  {
    id: 'prod-ret-02',
    institutionId: 'inst-03',
    name: 'Dakshin Post-Retirement Annuity Option',
    category: 'Retirement',
    shortDescription:
      'Illustrative post-retirement payout concept converting accumulated corpus into periodic income streams.',
    keyBenefits: [
      'Supports structured discussion of longevity risk and payout-option trade-offs.',
      'Clearly surfaces irrevocability considerations prior to committing capital.',
    ],
    importantRisks: [
      'Inflation can erode fixed periodic payouts over long retirement durations.',
      'Annuity purchases are typically irreversible with limited liquidity after commitment.',
    ],
    eligibilityConditions: [
      'Evaluated at retirement exit or planned income phase after reviewing liquidity reserves.',
    ],
    restrictions: [
      'Return-of-purchase-price and joint-life choices must be verified in official policy terms.',
    ],
    chargesSummary:
      'Payout terms and applicable taxes follow official scheme documentation (no rates fabricated).',
    lastUpdatedLabel: '17 Dec 2026',
    isSyntheticDemo: true,
    retirementDetails: {
      phaseType: 'Annuity / Income',
      investmentHorizon: 'Post-retirement income phase',
      illustrativeRiskBand: 'Conservative',
      withdrawalNote:
        'Capital is typically converted into periodic payouts; lump-sum access is limited.',
      marketLinkedDisclaimer:
        'Illustrative concept only — actual annuity rates, taxability, and terms require official documents.',
    },
    referenceDocuments: [
      {
        id: 'doc-ret-02-a',
        productId: 'prod-ret-02',
        institutionId: 'inst-03',
        title: 'Annuity Irrevocability & Inflation Disclosure',
        documentType: 'Risk Disclosure Checklist',
        versionLabel: 'v1.0 (Synthetic)',
        updatedDateIso: '2026-12-17',
        updatedDateLabel: '17 Dec 2026',
        sourceType: 'Synthetic Demonstration Metadata',
        availabilityStatus: 'Metadata only (RAG pending)',
      },
    ],
  },
];

export function getInstitutionById(id: string | undefined): PartnerInstitution | undefined {
  if (!id) return undefined;
  return SHARED_PARTNER_INSTITUTIONS.find((inst) => inst.id === id);
}

export function getProductById(id: string | undefined): FinancialProduct | undefined {
  if (!id) return undefined;
  return SHARED_PRODUCTS.find((prod) => prod.id === id);
}

export function getProductsByInstitution(institutionId: string): FinancialProduct[] {
  return SHARED_PRODUCTS.filter((prod) => prod.institutionId === institutionId);
}

export function getProductCountForInstitution(institutionId: string): number {
  return getProductsByInstitution(institutionId).length;
}

export function getDocumentsForInstitution(institutionId: string): ReferenceDocumentMeta[] {
  return getProductsByInstitution(institutionId).flatMap(
    (prod) => prod.referenceDocuments,
  );
}

export function getProductRiskBand(product: FinancialProduct): ProductRiskBand | null {
  if (product.mutualFundDetails) return product.mutualFundDetails.illustrativeRiskBand;
  if (product.retirementDetails) return product.retirementDetails.illustrativeRiskBand;
  return null;
}

/**
 * Builds an up-to-date AI Assistant context snapshot directly from the shared
 * synthetic catalogue so product data is never duplicated inside AI services.
 */
export function buildProductContextSnapshot(productId: string | undefined) {
  const product = getProductById(productId);
  if (!product) return null;
  const institution = getInstitutionById(product.institutionId);
  if (!institution) return null;

  return {
    id: product.id,
    name: product.name,
    institutionId: institution.id,
    institutionName: institution.name,
    category: product.category,
    shortDescription: product.shortDescription,
    keyBenefits: [...product.keyBenefits],
    importantRisks: [...product.importantRisks],
    eligibilityConditions: [...product.eligibilityConditions],
    restrictions: [...product.restrictions],
    chargesSummary: product.chargesSummary,
    illustrativeRiskBand: getProductRiskBand(product),
    mutualFundDetails: product.mutualFundDetails
      ? { ...product.mutualFundDetails }
      : undefined,
    insuranceDetails: product.insuranceDetails
      ? {
          ...product.insuranceDetails,
          exclusions: [...product.insuranceDetails.exclusions],
        }
      : undefined,
    retirementDetails: product.retirementDetails
      ? { ...product.retirementDetails }
      : undefined,
    referenceDocuments: product.referenceDocuments.map((doc) => ({ ...doc })),
    lastUpdatedLabel: product.lastUpdatedLabel,
  };
}

/**
 * Pure helper previewing the 8 product-related Financial Safety Firewall checks
 * that will run on the backend in future phases.
 */
export function buildProductSafetyPreview(
  product: FinancialProduct,
): ProductSafetyCheckPreview[] {
  const isInsurance =
    product.category === 'Life Insurance' || product.category === 'Health Insurance';
  const riskBand = getProductRiskBand(product);
  const hasPendingDoc = product.referenceDocuments.some(
    (d) => d.availabilityStatus !== 'Metadata only (RAG pending)',
  );

  return [
    {
      id: 'chk-guarantee',
      label: 'Unsupported return guarantees',
      status: 'Block (Mock)',
      explanation: isInsurance
        ? 'Blocks any claim assuring unverified bonuses or non-guaranteed maturity returns.'
        : 'Blocks statements promising assured or fixed future returns on market-linked holdings.',
    },
    {
      id: 'chk-suitability',
      label: 'Product risk & client suitability mismatch',
      status: riskBand === 'Aggressive' ? 'Review (Mock)' : 'Allow (Mock)',
      explanation: riskBand
        ? `Compares illustrative ${riskBand} product band against the selected client’s assessed risk profile.`
        : 'Insurance products are checked against coverage need & budget rather than mutual fund risk bands.',
    },
    {
      id: 'chk-disclosure',
      label: 'Missing risk disclosures',
      status: 'Review (Mock)',
      explanation:
        'Flags drafts that omit market-linked risk, surrender rules, or deductible conditions.',
    },
    {
      id: 'chk-eligibility',
      label: 'Eligibility concerns',
      status: 'Review (Mock)',
      explanation:
        'Checks age, KYC, underwriting, or horizon notes before sharing product summaries.',
    },
    {
      id: 'chk-benefits',
      label: 'Unsupported product benefits',
      status: 'Block (Mock)',
      explanation:
        'Blocks unverified tax savings, payout figures, or claims not backed by official documents.',
    },
    {
      id: 'chk-exclusions',
      label: 'Insurance exclusions & waiting periods',
      status: isInsurance ? 'Review (Mock)' : 'Allow (Mock)',
      explanation: isInsurance
        ? 'Requires explicit disclosure of waiting periods, exclusions, and sub-limits.'
        : 'Not applicable to non-insurance categories.',
    },
    {
      id: 'chk-evidence',
      label: 'Missing or outdated evidence',
      status: hasPendingDoc ? 'Review (Mock)' : 'Review (Mock)',
      explanation:
        'Live RAG document indexing is pending — backend will enforce source freshness checks.',
    },
    {
      id: 'chk-auth',
      label: 'Agent authorization concerns',
      status: 'Review (Mock)',
      explanation:
        'Actual license & authorization verification must be enforced on the backend.',
    },
  ];
}

export const ALL_PRODUCT_CATEGORIES: ProductCategory[] = [
  'Mutual Funds',
  'Life Insurance',
  'Health Insurance',
  'Retirement',
];
