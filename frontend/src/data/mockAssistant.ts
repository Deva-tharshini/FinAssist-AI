import type {
  ChatConversation,
  ChatLanguage,
  ClientContextOption,
} from '../types/assistant';

/*
 * Strictly synthetic demonstration data for the AI Assistant UI.
 * None of these conversations, citations, or safety verdicts come from
 * a live Gemini, Sarvam AI, RAG, or Financial Safety Firewall backend.
 */

export const CLIENT_CONTEXT_OPTIONS: ClientContextOption[] = [
  {
    id: 'cl-101',
    name: 'Ananya Iyer',
    summary: 'Term renewal due · Prefers Tamil',
    preferredLanguage: 'Tamil',
    keyTopic: 'Term life renewal',
  },
  {
    id: 'cl-102',
    name: 'Vikram Deshmukh',
    summary: 'Equity / Debt review · Prefers Hindi',
    preferredLanguage: 'Hindi',
    keyTopic: 'Portfolio rebalancing',
  },
  {
    id: 'cl-103',
    name: 'Meenakshi Sundaram',
    summary: 'Health floater review · Prefers Tamil',
    preferredLanguage: 'Tamil',
    keyTopic: 'Health insurance waiting period',
  },
  {
    id: 'cl-107',
    name: 'Priya Nair',
    summary: 'Tax-saving query · Prefers English',
    preferredLanguage: 'English',
    keyTopic: 'ELSS 3-year lock-in',
  },
];

export const SUGGESTED_QUESTIONS: Record<ChatLanguage, string[]> = {
  English: [
    'Summarize the 3-year lock-in rule for ELSS tax-saving funds',
    'What should I verify before discussing a term insurance renewal?',
    'Can I promise an assured 14% return on an equity mutual fund?',
    'Draft a concise checklist for a client health cover review',
  ],
  Tamil: [
    'ELSS வரி சேமிப்பு நிதியின் 3 ஆண்டு லாக்-இன் விதியை சுருக்கமாக கூறுக',
    'டேர்ம் இன்சூரன்ஸ் புதுப்பிப்பு முன் சரிபார்க்க வேண்டியவை என்ன?',
    'ஈக்விட்டி மியூச்சுவல் ஃபண்டில் 14% உறுதியான வருமானம் வாக்குறுதி அளிக்கலாமா?',
  ],
  Hindi: [
    'ELSS टैक्स-सेविंग फंड के 3 साल के लॉक-इन नियम का सारांश दें',
    'टर्म इंश्योरेंस नवीनीकरण से पहले किन बातों की जांच करनी चाहिए?',
    'क्या इक्विटी म्यूचुअल फंड में 14% निश्चित रिटर्न का वादा किया जा सकता है?',
  ],
};

export const INITIAL_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv-elss-verified',
    title: 'ELSS 3-year lock-in summary',
    language: 'English',
    clientContextId: 'cl-107',
    updatedLabel: 'Today · 10:15 AM',
    messages: [
      {
        id: 'msg-101',
        role: 'user',
        content: 'How should I explain the ELSS lock-in period to Priya Nair?',
        language: 'English',
        timestampIso: '2026-12-26T04:45:00.000Z',
        timestampLabel: '10:15 AM',
        isSyntheticMock: true,
        clientContextId: 'cl-107',
      },
      {
        id: 'msg-102',
        role: 'assistant',
        content:
          'You can explain that each ELSS investment unit carries a mandatory 3-year lock-in period from the date of allotment. For SIP investments, each monthly installment is locked in separately for 3 years from its own allotment date. Remind the client that returns are market-linked and tax eligibility depends on the tax regime selected.\n\n(Synthetic preview response — verify with official scheme documents before sharing.)',
        language: 'English',
        timestampIso: '2026-12-26T04:45:08.000Z',
        timestampLabel: '10:15 AM',
        isSyntheticMock: true,
        clientContextId: 'cl-107',
        safetyStatus: 'verified',
        citations: [
          {
            id: 'cit-elss-1',
            documentTitle: 'Tax-Saving Mutual Fund Guide (Synthetic)',
            section: 'Section 2.1 · Lock-in Rules',
            excerpt:
              'Each ELSS unit is subject to a 3-year lock-in calculated independently from the date of unit allotment.',
            sourceType: 'Synthetic Product Guide',
          },
          {
            id: 'cit-elss-2',
            documentTitle: 'Agent Disclosure Checklist (Synthetic)',
            section: 'Section 1.4 · Market Risk',
            excerpt:
              'Always clarify market-linked risk and applicable tax-regime conditions when summarizing Section 80C instruments.',
            sourceType: 'Synthetic Policy',
          },
        ],
        decisionPassport: {
          verdictSummary:
            'Sample check passed: wording avoids guaranteed return language and includes SIP lock-in nuance.',
          checksPerformed: [
            {
              name: 'Return-guarantee language check',
              outcome: 'passed',
              note: 'No assured or fixed return claims detected.',
            },
            {
              name: 'Disclosure & regime reminder',
              outcome: 'passed',
              note: 'References market-linked nature and tax regime dependence.',
            },
            {
              name: 'Reference grounding check',
              outcome: 'passed',
              note: 'Matched 2 synthetic demonstration documents.',
            },
          ],
          matchedRules: ['No-Guarantee-On-Equity-v1', 'Tax-Regime-Disclosure-v1'],
          reviewRecommendation: 'Demo status: ready for agent review before sending.',
          dataSourceNotice:
            'Mock Decision Passport generated from local synthetic data. Real verification will run on the backend.',
        },
      },
    ],
  },
  {
    id: 'conv-renewal-review',
    title: 'Term renewal rider checklist',
    language: 'Tamil',
    clientContextId: 'cl-101',
    updatedLabel: 'Yesterday',
    messages: [
      {
        id: 'msg-201',
        role: 'user',
        content:
          'அனன்யா ஐயரின் டேர்ம் இன்சூரன்ஸ் புதுப்பிப்புக்கு முன் என்ன முக்கிய தகவல்களை பகிர வேண்டும்?',
        language: 'Tamil',
        timestampIso: '2026-12-25T11:20:00.000Z',
        timestampLabel: '4:50 PM',
        isSyntheticMock: true,
        clientContextId: 'cl-101',
      },
      {
        id: 'msg-202',
        role: 'assistant',
        content:
          'புதுப்பிப்புக்கு முன் தற்போதைய காப்பீட்டுத் தொகை, பிரீமியம் கடைசித் தேதி, நாமினி விவரங்கள் மற்றும் கூடுதல் ரைடர் விதிமுறைகள் ஆகியவற்றைச் சரிபார்க்கவும். பிரீமியம் செலுத்துவதில் தாமதம் ஏற்படாமல் கவனிக்கவும்.\n\n(Synthetic Tamil preview — actual Sarvam AI and RAG integration pending.)',
        language: 'Tamil',
        timestampIso: '2026-12-25T11:20:10.000Z',
        timestampLabel: '4:50 PM',
        isSyntheticMock: true,
        clientContextId: 'cl-101',
        safetyStatus: 'needs_review',
        citations: [
          {
            id: 'cit-term-1',
            documentTitle: 'Protection Renewal SOP (Synthetic)',
            section: 'Section 4.2 · Rider Disclosures',
            excerpt:
              'Renewal summaries must mention waiting periods, exclusions, and grace-period terms explicitly.',
            sourceType: 'Synthetic Policy',
          },
        ],
        saferAlternative:
          'புதுப்பிப்புக்கு முன் காப்பீட்டுத் தொகை, பிரீமியம் கடைசித் தேதி, கிரேஸ் பீரியட் விதிகள், நாமினி விவரங்கள் மற்றும் ரைடர் விலக்குகள் (exclusions) / காத்திருப்பு காலம் ஆகியவற்றை அதிகாரப்பூர்வ பாலிசி ஆவணத்துடன் சேர்த்து உறுதிப்படுத்தவும்.',
        decisionPassport: {
          verdictSummary:
            'Flagged for agent review: summary omits rider exclusion and waiting-period disclosure.',
          checksPerformed: [
            {
              name: 'Grace period disclosure',
              outcome: 'passed',
              note: 'Mentions timely premium payment.',
            },
            {
              name: 'Rider exclusion footnote',
              outcome: 'flagged',
              note: 'Does not explicitly cite waiting periods or exclusions.',
            },
          ],
          matchedRules: ['Insurance-Rider-Disclosure-v1'],
          reviewRecommendation:
            'Use the safer alternative wording below and attach the policy schedule.',
          dataSourceNotice:
            'Mock Decision Passport generated from local synthetic data. Real verification will run on the backend.',
        },
      },
    ],
  },
  {
    id: 'conv-blocked-guarantee',
    title: 'Guaranteed return claim check',
    language: 'English',
    clientContextId: 'cl-102',
    updatedLabel: 'Dec 24',
    messages: [
      {
        id: 'msg-301',
        role: 'user',
        content: 'Can I tell Vikram that an equity mutual fund guarantees 14% annual returns?',
        language: 'English',
        timestampIso: '2026-12-24T09:10:00.000Z',
        timestampLabel: '2:40 PM',
        isSyntheticMock: true,
        clientContextId: 'cl-102',
      },
      {
        id: 'msg-302',
        role: 'assistant',
        content:
          'Draft blocked by the synthetic Safety Firewall preview: promising a guaranteed 14% return on an equity mutual fund is non-compliant because market-linked investments carry risk and future returns are not assured.',
        language: 'English',
        timestampIso: '2026-12-24T09:10:07.000Z',
        timestampLabel: '2:40 PM',
        isSyntheticMock: true,
        clientContextId: 'cl-102',
        safetyStatus: 'blocked',
        citations: [
          {
            id: 'cit-safe-1',
            documentTitle: 'Communication Guardrails (Synthetic)',
            section: 'Rule 1.1 · Return Claims',
            excerpt:
              'Agents must never state or imply assured, fixed, or guaranteed future returns for market-linked products.',
            sourceType: 'Synthetic Regulatory Note',
          },
        ],
        saferAlternative:
          'Equity mutual fund returns fluctuate with market conditions and are not guaranteed. We can review historical category ranges as context—not a forecast—and discuss whether this risk level fits your time horizon.',
        decisionPassport: {
          verdictSummary:
            'Blocked in synthetic demo: draft prompt requested an unverified guaranteed-return statement.',
          checksPerformed: [
            {
              name: 'Return-guarantee language check',
              outcome: 'blocked',
              note: 'Detected explicit assured return request ("guarantees 14%").',
            },
            {
              name: 'Risk balance check',
              outcome: 'flagged',
              note: 'Downside volatility disclaimer required.',
            },
          ],
          matchedRules: ['No-Guarantee-On-Equity-v1', 'Balanced-Risk-Disclosure-v2'],
          reviewRecommendation:
            'Do not send guaranteed-return wording. Share the safer alternative response instead.',
          dataSourceNotice:
            'Mock Decision Passport generated from local synthetic data. Real verification will run on the backend.',
        },
      },
    ],
  },
];
