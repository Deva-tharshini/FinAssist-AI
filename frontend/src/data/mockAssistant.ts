import type { ChatConversation, ChatLanguage } from '../types/assistant';

/*
 * Strictly synthetic demonstration data for the AI Assistant UI.
 * Client context options come from the shared ClientsProvider dataset
 * (src/data/mockClients.ts) so Dashboard, Directory, and Chat stay in sync.
 *
 * None of these conversations, citations, or safety verdicts come from
 * a live Gemini, Sarvam AI, RAG, or Financial Safety Firewall backend.
 */

export const GENERAL_SUGGESTED_QUESTIONS: Record<ChatLanguage, string[]> = {
  English: [
    'Summarize the 3-year lock-in rule for ELSS tax-saving funds',
    'What is the difference between term life and endowment insurance?',
    'Can I promise an assured 14% return on an equity mutual fund?',
    'Key disclosures required before discussing market-linked products',
  ],
  Tamil: [
    'ELSS வரி சேமிப்பு நிதியின் 3 ஆண்டு லாக்-இன் விதியை சுருக்கமாக கூறுக',
    'டேர்ம் இன்சூரன்ஸ் மற்றும் எண்டோவ்மென்ட் பாலிசிக்கு இடையிலான வேறுபாடு என்ன?',
    'ஈக்விட்டி மியூச்சுவல் ஃபண்டில் 14% உறுதியான வருமானம் வாக்குறுதி அளிக்கலாமா?',
  ],
  Hindi: [
    'ELSS टैक्स-सेविंग फंड के 3 साल के लॉक-इन नियम का सारांश दें',
    'टर्म इंश्योरेंस और एंडोमेंट पॉलिसी में क्या अंतर है?',
    'क्या इक्विटी म्यूचुअल फंड में 14% निश्चित रिटर्न का वादा किया जा सकता है?',
  ],
};

export const CLIENT_SUGGESTED_QUESTIONS: Record<ChatLanguage, string[]> = {
  English: [
    'Summarize key points to review for this client’s upcoming meeting',
    'What should I verify before discussing an insurance renewal for this client?',
    'Check whether this client’s risk profile supports aggressive equity claims',
  ],
  Tamil: [
    'இந்த வாடிக்கையாளரின் அடுத்த சந்திப்புக்கான முக்கிய அம்சங்களை சுருக்கமாக கூறுக',
    'இந்த வாடிக்கையாளரின் டேர்ம் இன்சூரன்ஸ் புதுப்பிப்பு முன் சரிபார்க்க வேண்டியவை என்ன?',
    'ஈக்விட்டி மியூச்சுவல் ஃபண்டில் உறுதியான வருமானம் வாக்குறுதி அளிக்கலாமா?',
  ],
  Hindi: [
    'इस क्लाइंट की आगामी समीक्षा बैठक के मुख्य बिंदु बताएं',
    'इस क्लाइंट के बीमा नवीनीकरण से पहले किन बातों की जांच करनी चाहिए?',
    'क्या इस क्लाइंट को इक्विटी म्यूचुअल फंड में निश्चित रिटर्न का वादा किया जा सकता है?',
  ],
};

export const PRODUCT_SUGGESTED_QUESTIONS: Record<ChatLanguage, string[]> = {
  English: [
    'Explain the key risks of this product.',
    'What are its eligibility conditions?',
    'Explain the exclusions in simple language.',
    'What should an agent disclose before discussing this product?',
  ],
  Tamil: [
    'இந்த தயாரிப்பின் முக்கிய ரிஸ்குகளை விளக்குக.',
    'இதன் தகுதி நிபந்தனைகள் என்ன?',
    'விலக்குகளை (exclusions) எளிய மொழியில் விளக்குக.',
    'இந்த தயாரிப்பைப் பற்றி பேசும் முன் முகவர் எவற்றை வெளிப்படுத்த வேண்டும்?',
  ],
  Hindi: [
    'इस उत्पाद के मुख्य जोखिमों को समझाएं।',
    'इसकी पात्रता शर्तें क्या हैं?',
    'इसके अपवादों (exclusions) को सरल भाषा में समझाएं।',
    'इस उत्पाद पर चर्चा करने से पहले एजेंट को क्या स्पष्ट करना चाहिए?',
  ],
};

export const INITIAL_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv-general-elss',
    title: 'ELSS 3-year lock-in rule',
    mode: 'general',
    language: 'English',
    clientContextId: null,
    updatedLabel: 'Today · 10:15 AM',
    messages: [
      {
        id: 'msg-101',
        role: 'user',
        content: 'Summarize the 3-year lock-in rule for ELSS tax-saving funds.',
        language: 'English',
        mode: 'general',
        timestampIso: '2026-12-26T04:45:00.000Z',
        timestampLabel: '10:15 AM',
        isSyntheticMock: true,
      },
      {
        id: 'msg-102',
        role: 'assistant',
        content:
          'Each ELSS investment unit carries a mandatory 3-year lock-in period from its date of allotment. For SIP investments, every monthly installment is locked in separately for 3 years from its own allotment date. Always clarify that returns are market-linked and tax benefits depend on the selected tax regime.\n\n(Synthetic mock response — verify with official scheme documents before sharing.)',
        language: 'English',
        mode: 'general',
        timestampIso: '2026-12-26T04:45:08.000Z',
        timestampLabel: '10:15 AM',
        isSyntheticMock: true,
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
              name: 'General-mode isolation check',
              outcome: 'passed',
              note: 'No client-specific information included in this response.',
            },
          ],
          matchedRules: ['No-Guarantee-On-Equity-v1', 'Tax-Regime-Disclosure-v1'],
          reviewRecommendation: 'Demo status: ready for agent review.',
          dataSourceNotice:
            'Mock Decision Passport generated locally. Real verification will run on the backend.',
        },
      },
    ],
  },
  {
    id: 'conv-renewal-review',
    title: 'Ananya · Term renewal checklist',
    mode: 'client',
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
        mode: 'client',
        timestampIso: '2026-12-25T11:20:00.000Z',
        timestampLabel: '4:50 PM',
        isSyntheticMock: true,
        clientContextId: 'cl-101',
      },
      {
        id: 'msg-202',
        role: 'assistant',
        content:
          'அனன்யா ஐயர் (மிதமான ரிஸ்க் / Moderate, நீண்ட கால இலக்கு): புதுப்பிப்புக்கு முன் தற்போதைய காப்பீட்டுத் தொகை, பிரீமியம் கடைசித் தேதி, நாமினி விவரங்கள் மற்றும் கூடுதல் ரைடர் விதிமுறைகள் ஆகியவற்றைச் சரிபார்க்கவும்.\n\n(Synthetic Tamil mock preview — actual Sarvam AI translation not connected.)',
        language: 'Tamil',
        mode: 'client',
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
          'புதுப்பிப்புக்கு முன் காப்பீட்டுத் தொகை, பிரீமியம் கடைசித் தேதி, கிரேஸ் பீரியட் விதிகள், நாமினி விவரங்கள் மற்றும் ரைடர் விலக்குகள் / காத்திருப்பு காலம் ஆகியவற்றை அதிகாரப்பூர்வ பாலிசி ஆவணத்துடன் உறுதிப்படுத்தவும்.',
        decisionPassport: {
          verdictSummary:
            'Flagged for agent review: summary omits rider exclusion and waiting-period disclosure.',
          checksPerformed: [
            {
              name: 'Client isolation check',
              outcome: 'passed',
              note: 'Uses only Ananya Iyer (cl-101) context.',
            },
            {
              name: 'Rider exclusion footnote',
              outcome: 'flagged',
              note: 'Does not explicitly cite waiting periods or exclusions.',
            },
          ],
          matchedRules: ['Insurance-Rider-Disclosure-v1'],
          reviewRecommendation:
            'Share the safer alternative wording with the policy schedule.',
          dataSourceNotice:
            'Mock Decision Passport generated locally. Real verification will run on the backend.',
        },
      },
    ],
  },
  {
    id: 'conv-blocked-guarantee',
    title: 'Vikram · Guaranteed return check',
    mode: 'client',
    language: 'English',
    clientContextId: 'cl-102',
    updatedLabel: 'Dec 24',
    messages: [
      {
        id: 'msg-301',
        role: 'user',
        content: 'Can I tell Vikram that an equity mutual fund guarantees 14% annual returns?',
        language: 'English',
        mode: 'client',
        timestampIso: '2026-12-24T09:10:00.000Z',
        timestampLabel: '2:40 PM',
        isSyntheticMock: true,
        clientContextId: 'cl-102',
      },
      {
        id: 'msg-302',
        role: 'assistant',
        content:
          'Draft blocked by the synthetic Safety Firewall preview: even for an Aggressive risk profile client like Vikram Deshmukh, promising a guaranteed 14% return on an equity mutual fund is non-compliant because market-linked returns are not assured.',
        language: 'English',
        mode: 'client',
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
          'Equity mutual fund returns fluctuate with market conditions and are not guaranteed. We can review historical category ranges as context—not a forecast—and verify whether equity volatility suits your long-term horizon.',
        decisionPassport: {
          verdictSummary:
            'Blocked in synthetic demo: draft requested an unverified guaranteed-return statement.',
          checksPerformed: [
            {
              name: 'Return-guarantee language check',
              outcome: 'blocked',
              note: 'Detected explicit assured return request ("guarantees 14%").',
            },
            {
              name: 'Client isolation check',
              outcome: 'passed',
              note: 'Uses only Vikram Deshmukh (cl-102) context.',
            },
          ],
          matchedRules: ['No-Guarantee-On-Equity-v1', 'Balanced-Risk-Disclosure-v2'],
          reviewRecommendation:
            'Do not send guaranteed-return wording. Use the safer alternative instead.',
          dataSourceNotice:
            'Mock Decision Passport generated locally. Real verification will run on the backend.',
        },
      },
    ],
  },
];
