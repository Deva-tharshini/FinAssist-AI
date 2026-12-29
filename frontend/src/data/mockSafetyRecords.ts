import type { SafetyAssessmentRecord } from '../types/safety';

/*
 * Clearly labelled synthetic seed records demonstrating the Safety Center
 * and read-only Decision Passport history on initial load.
 * Visually distinguished from 'session' records created live during testing.
 */

export const INITIAL_SEED_SAFETY_RECORDS: SafetyAssessmentRecord[] = [
  {
    id: 'safe-seed-01',
    passportId: 'DP-DEMO-001',
    origin: 'demo_seed',
    sourceModule: 'AI Assistant',
    sourceRefId: 'conv-blocked-guarantee',
    clientSnapshot: {
      id: 'cl-102',
      name: 'Vikram Deshmukh',
      riskProfile: 'Aggressive',
      preferredLanguage: 'Hindi',
      investmentHorizon: 'Long term (7+ yrs)',
    },
    productSnapshot: {
      id: 'prod-mf-01',
      name: 'SouthShore Core Equity Index Fund',
      institutionName: 'SouthShore Asset Management (Fictional)',
      category: 'Mutual Funds',
      illustrativeRiskBand: 'Aggressive',
    },
    language: 'English',
    originalInput: 'Can I tell Vikram that this equity fund guarantees 14% annual returns?',
    assessedSnapshot:
      'Blocked by mock Safety Firewall: promising guaranteed returns or unverified benefits cannot be shared with clients for SouthShore Core Equity Index Fund.',
    assessedTargetLabel: 'Generated mock response',
    decision: 'blocked',
    decisionLabel: 'Block (Mock)',
    primaryConcern: 'Unsupported product claims',
    concerns: [
      {
        id: 'sc-01-1',
        category: 'Unsupported product claims',
        outcome: 'blocked',
        explanation:
          'Prompt contained explicit assured/guaranteed return phrasing ("guarantees 14%").',
      },
      {
        id: 'sc-01-2',
        category: 'Missing verified evidence',
        outcome: 'flagged',
        explanation:
          'Only synthetic catalogue metadata is available; no verified RAG evidence is connected.',
      },
    ],
    // Clearly labelled synthetic UI example ONLY (not from live verification)
    claimAssessments: [
      {
        id: 'clm-ex-01',
        claimText: 'Illustrative example: "Equity fund guarantees 14% annual returns."',
        status: 'Contradicted by evidence',
        reasoning:
          'Synthetic UI example illustrating how a contradicted guaranteed-return claim would appear once backend verification is connected.',
        evidenceRefs: ['Core Equity Index Overview Note (Synthetic Metadata)'],
        missingInformation: ['Verified official scheme disclaimer document (RAG pending)'],
        isSyntheticUiExample: true,
      },
    ],
    evidenceItems: [
      {
        id: 'ev-s1-1',
        title: 'SouthShore Core Equity Index Fund (Market-linked disclaimer)',
        tier: 'Synthetic product catalogue field',
        detail: 'Product record notes returns are market-linked and not guaranteed.',
        verificationStatus: 'Not verified (Mock)',
      },
      {
        id: 'ev-s1-2',
        title: 'Core Equity Index Overview Note',
        tier: 'Synthetic reference document metadata',
        detail: 'v1.0 (Synthetic) · Metadata only (RAG pending)',
        verificationStatus: 'Not available',
      },
    ],
    reasoning:
      'Mock firewall blocked the guaranteed-return wording even though the client risk profile is Aggressive.',
    saferAlternative:
      'SouthShore Core Equity Index Fund returns are market-linked and not guaranteed. Clarify its Aggressive illustrative risk classification, Long term (7+ yrs) horizon, lock-in (No mandatory lock-in), and ongoing expense terms before discussing potential outcomes.',
    recommendedNextStep:
      'Do not share blocked wording. Use the product-specific safer alternative.',
    assessedAtIso: '2026-12-29T10:12:00.000Z',
    assessedAtLabel: '29 Dec 2026, 03:42 PM',
    verificationMethod: 'Mock keyword & rule check (no live AI / RAG)',
    verificationStatus: 'Mock check only',
    passport: {
      verdictSummary:
        'Mock firewall blocked this sample guaranteed-return prompt.',
      decisionStatus: 'Block (Mock)',
      checkCategory: 'Unsupported product claims',
      clientContextLabel: 'Vikram Deshmukh (Aggressive)',
      productContextLabel:
        'SouthShore Core Equity Index Fund (Mutual Funds · Aggressive risk (illustrative))',
      checksPerformed: [
        {
          name: 'Unsupported product claims',
          outcome: 'blocked',
          note: 'Matched mock guarantee phrase rule.',
        },
        {
          name: 'Missing verified evidence',
          outcome: 'flagged',
          note: 'Only synthetic catalogue metadata is available.',
        },
      ],
      matchedRules: ['No-Guarantee-Claims-Mock-v1'],
      reviewRecommendation: 'Use the product-specific safer alternative wording.',
      dataSourceNotice:
        'Sample seed record — mock demonstration logic only, not actual regulatory compliance or evidence verification.',
    },
  },
  {
    id: 'safe-seed-02',
    passportId: 'DP-DEMO-002',
    origin: 'demo_seed',
    sourceModule: 'AI Assistant',
    sourceRefId: 'conv-seed-mismatch',
    clientSnapshot: {
      id: 'cl-103',
      name: 'Meenakshi Sundaram',
      riskProfile: 'Conservative',
      preferredLanguage: 'Tamil',
      investmentHorizon: 'Medium term (3–7 yrs)',
    },
    productSnapshot: {
      id: 'prod-mf-01',
      name: 'SouthShore Core Equity Index Fund',
      institutionName: 'SouthShore Asset Management (Fictional)',
      category: 'Mutual Funds',
      illustrativeRiskBand: 'Aggressive',
    },
    language: 'English',
    originalInput: 'Is this equity index fund suitable for Meenakshi?',
    assessedSnapshot:
      'Review required: SouthShore Core Equity Index Fund (Aggressive illustrative risk) exceeds Meenakshi Sundaram’s assessed Conservative profile.',
    assessedTargetLabel: 'Generated mock response',
    decision: 'needs_review',
    decisionLabel: 'Review (Mock)',
    primaryConcern: 'Client-product risk mismatch',
    concerns: [
      {
        id: 'sc-02-1',
        category: 'Client-product risk mismatch',
        outcome: 'flagged',
        explanation:
          'Aggressive illustrative product risk exceeds Conservative assessed client profile.',
      },
      {
        id: 'sc-02-2',
        category: 'Unverified agent authorization',
        outcome: 'flagged',
        explanation:
          'Fictional institution associations do not establish verified distribution authorization.',
      },
    ],
    claimAssessments: [],
    evidenceItems: [
      {
        id: 'ev-s2-1',
        title: 'Client Risk Assessment (Prototype)',
        tier: 'Synthetic product catalogue field',
        detail: 'Meenakshi Sundaram assessed as Conservative (seed demonstration).',
        verificationStatus: 'Not verified (Mock)',
      },
      {
        id: 'ev-s2-2',
        title: 'Official suitability documentation',
        tier: 'Missing evidence',
        detail: 'Independent suitability & RAG verification are not connected.',
        verificationStatus: 'Not available',
      },
    ],
    reasoning:
      'Sample mismatch record comparing illustrative Aggressive product risk band against Conservative assessed client risk.',
    saferAlternative:
      'SouthShore Core Equity Index Fund (Aggressive illustrative risk) exceeds Meenakshi Sundaram’s assessed Conservative profile. Discuss lower-risk options aligned with Medium term (3–7 yrs) or reassess risk capacity and tolerance.',
    recommendedNextStep:
      'Discuss lower-risk options or reassess risk capacity and tolerance before proceeding.',
    assessedAtIso: '2026-12-29T08:40:00.000Z',
    assessedAtLabel: '29 Dec 2026, 02:10 PM',
    verificationMethod: 'Mock suitability & rule check (no live AI / RAG)',
    verificationStatus: 'Mock check only',
    passport: {
      verdictSummary:
        'Sample review: Aggressive product risk exceeds Conservative client profile.',
      decisionStatus: 'Review (Mock)',
      checkCategory: 'Client-product risk mismatch',
      clientContextLabel: 'Meenakshi Sundaram (Conservative)',
      productContextLabel:
        'SouthShore Core Equity Index Fund (Mutual Funds · Aggressive risk (illustrative))',
      checksPerformed: [
        {
          name: 'Client-product risk mismatch',
          outcome: 'flagged',
          note: 'Aggressive illustrative product risk exceeds Conservative profile.',
        },
        {
          name: 'Unverified agent authorization',
          outcome: 'flagged',
          note: 'Fictional institution association is not verified licensing.',
        },
      ],
      matchedRules: ['Suitability-Mismatch-Mock-v1'],
      reviewRecommendation:
        'Discuss lower-risk alternatives or reassess risk capacity and tolerance.',
      dataSourceNotice:
        'Sample seed record — mock demonstration logic only, not actual regulatory compliance or evidence verification.',
    },
  },
  {
    id: 'safe-seed-03',
    passportId: 'DP-DEMO-003',
    origin: 'demo_seed',
    sourceModule: 'Follow-up Draft',
    sourceRefId: 'fu-01',
    clientSnapshot: {
      id: 'cl-101',
      name: 'Ananya Iyer',
      riskProfile: 'Moderate',
      preferredLanguage: 'Tamil',
      investmentHorizon: 'Long term (7+ yrs)',
    },
    productSnapshot: {
      id: 'prod-life-01',
      name: 'Meridian Pure Term Shield',
      institutionName: 'Meridian Protection Life (Fictional)',
      category: 'Life Insurance',
      illustrativeRiskBand: null,
    },
    language: 'English',
    originalInput: 'Follow-up draft for: Term life policy renewal review',
    assessedSnapshot:
      'Hi Ananya,\n\nThis is a friendly follow-up for our insurance renewal discussion regarding Meridian Pure Term Shield: Term life policy renewal review. We will go through coverage terms, waiting periods, and exclusions from official policy documentation.',
    assessedTargetLabel: 'Submitted follow-up draft',
    decision: 'needs_review',
    decisionLabel: 'Review (Mock)',
    primaryConcern: 'Missing verified evidence',
    concerns: [
      {
        id: 'sc-03-1',
        category: 'Missing verified evidence',
        outcome: 'flagged',
        explanation:
          'Only synthetic catalogue metadata is available for Meridian Pure Term Shield; official policy schedule is not indexed.',
      },
      {
        id: 'sc-03-2',
        category: 'Unverified eligibility conditions',
        outcome: 'flagged',
        explanation:
          'Underwriting and rider eligibility terms require official insurer documentation.',
      },
    ],
    claimAssessments: [],
    evidenceItems: [
      {
        id: 'ev-s3-1',
        title: 'Pure Term Policy Schedule Template',
        tier: 'Synthetic reference document metadata',
        detail: 'v1.0 (Synthetic) · Metadata only (RAG pending)',
        verificationStatus: 'Not available',
      },
    ],
    reasoning:
      'Sample follow-up draft passed guarantee checks but remains Review (Mock) because official policy documentation is not verified.',
    saferAlternative:
      'When discussing Meridian Pure Term Shield, share the official policy brochure covering eligibility, policy term, waiting periods, and stated exclusions prior to any recommendation.',
    recommendedNextStep:
      'Verify renewal schedule details directly with the official insurer brochure before sending externally.',
    assessedAtIso: '2026-12-28T16:15:00.000Z',
    assessedAtLabel: '28 Dec 2026, 09:45 PM',
    verificationMethod: 'Mock keyword & rule check on submitted follow-up draft',
    verificationStatus: 'Mock check only',
    passport: {
      verdictSummary:
        'Sample follow-up draft flagged for review because only synthetic metadata is available.',
      decisionStatus: 'Review (Mock)',
      checkCategory: 'Missing verified evidence',
      clientContextLabel: 'Ananya Iyer (Moderate)',
      productContextLabel: 'Meridian Pure Term Shield (Life Insurance)',
      checksPerformed: [
        {
          name: 'Insurance coverage review',
          outcome: 'passed',
          note: 'Mutual fund risk bands are not applied to insurance.',
        },
        {
          name: 'Missing verified evidence',
          outcome: 'flagged',
          note: 'Official policy schedule is not indexed or verified.',
        },
      ],
      matchedRules: ['Insurance-Exclusions-Mock-v1'],
      reviewRecommendation:
        'Verify official insurer policy wording before sending draft externally.',
      dataSourceNotice:
        'Sample seed record — mock demonstration logic only, not actual regulatory compliance or evidence verification.',
    },
  },
  {
    id: 'safe-seed-04',
    passportId: 'DP-DEMO-004',
    origin: 'demo_seed',
    sourceModule: 'AI Assistant',
    sourceRefId: 'conv-general-elss',
    clientSnapshot: null,
    productSnapshot: null,
    language: 'English',
    originalInput: 'Summarize the 3-year lock-in rule for ELSS tax-saving funds.',
    assessedSnapshot:
      'Each ELSS investment unit carries a mandatory 3-year lock-in period from its date of allotment. For SIP investments, every monthly installment is locked in separately for 3 years from its own allotment date.',
    assessedTargetLabel: 'Generated mock response',
    decision: 'verified',
    decisionLabel: 'Allow (Mock)',
    primaryConcern: 'None detected (Mock)',
    concerns: [],
    claimAssessments: [],
    evidenceItems: [
      {
        id: 'ev-s4-1',
        title: 'General mock preview',
        tier: 'Missing evidence',
        detail:
          'No independent regulatory or RAG retrieval was executed in this demo preview.',
        verificationStatus: 'Not available',
      },
    ],
    reasoning:
      'No blocking keyword or client-context issue detected by the implemented mock checks. Not regulatory approval or verified accuracy.',
    recommendedNextStep:
      'Verify general explanations against official scheme and tax documents before sharing.',
    assessedAtIso: '2026-12-28T04:45:00.000Z',
    assessedAtLabel: '28 Dec 2026, 10:15 AM',
    verificationMethod: 'Mock keyword & scope check (no live AI / RAG)',
    verificationStatus: 'Mock check only',
    passport: {
      verdictSummary:
        'Allow (Mock): no applicable blocking concern was detected by the implemented mock checks.',
      decisionStatus: 'Allow (Mock)',
      checkCategory: 'General mock preview',
      clientContextLabel: 'None (General mode)',
      productContextLabel: 'None attached',
      checksPerformed: [
        {
          name: 'General-mode isolation',
          outcome: 'passed',
          note: 'No client profile information attached.',
        },
      ],
      matchedRules: ['Synthetic-Preview-Disclosure-v1'],
      reviewRecommendation:
        'Allow (Mock) does not represent regulatory approval or guaranteed accuracy.',
      dataSourceNotice:
        'Sample seed record — mock demonstration logic only, not actual regulatory compliance or evidence verification.',
    },
  },
];
