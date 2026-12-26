import { INITIAL_CONVERSATIONS } from '../data/mockAssistant';
import type {
  AssistantMessage,
  AssistantService,
  ChatConversation,
  ChatLanguage,
  SendMessageRequest,
} from '../types/assistant';

/*
 * Mock AI Assistant service layer.
 * Simulates latency and returns clearly labelled synthetic responses,
 * RAG citations, Safety Firewall statuses, and Decision Passports.
 *
 * Replace this implementation with FastAPI endpoints once backend
 * contracts for Gemini, Sarvam AI, RAG, and Safety Firewall are agreed.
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

function buildBlockedReply(language: ChatLanguage, clientContextId: string | null): AssistantMessage {
  const contentByLang: Record<ChatLanguage, string> = {
    English:
      'Blocked by synthetic Safety Firewall preview: statements guaranteeing fixed returns on market-linked mutual funds cannot be shared with clients.',
    Tamil:
      'மாதிரி பாதுகாப்பு சரிபார்ப்பில் தடுக்கப்பட்டது: சந்தையுடன் இணைந்த மியூச்சுவல் ஃபண்டுகளில் உறுதியான வருமானம் என வாக்குறுதி அளிக்க முடியாது.',
    Hindi:
      'सिंथेटिक सुरक्षा जाँच द्वारा अवरुद्ध: बाज़ार से जुड़े म्यूचुअल फंड में निश्चित रिटर्न का वादा करना उचित नहीं है।',
  };

  const saferByLang: Record<ChatLanguage, string> = {
    English:
      'Equity mutual fund returns depend on market performance and are not assured. We can review historical data solely as past context while matching risk to your investment horizon.',
    Tamil:
      'ஈக்விட்டி மியூச்சுவல் ஃபண்ட் வருமானம் சந்தை நிலவரத்தைப் பொறுத்து மாறும்; உறுதிப்படுத்தப்படவில்லை. முதலீட்டு கால அளவிற்கு ஏற்ப ரிஸ்க் நிலையை மதிப்பீடு செய்யலாம்.',
    Hindi:
      'इक्विटी म्यूचुअल फंड का रिटर्न बाज़ार की स्थिति पर निर्भर करता है और निश्चित नहीं होता। हम आपके निवेश समय-सीमा के अनुसार जोखिम स्तर की समीक्षा कर सकते हैं।',
  };

  return {
    id: `msg-${Date.now()}`,
    role: 'assistant',
    content: contentByLang[language],
    language,
    timestampIso: new Date().toISOString(),
    timestampLabel: nowTimeLabel(),
    isSyntheticMock: true,
    clientContextId: clientContextId ?? undefined,
    safetyStatus: 'blocked',
    saferAlternative: saferByLang[language],
    citations: [
      {
        id: 'cit-mock-rule-1',
        documentTitle: 'Communication Guardrails (Synthetic)',
        section: 'Rule 1.1 · Return Claims',
        excerpt:
          'Avoid promising or implying guaranteed returns on equity or market-linked products.',
        sourceType: 'Synthetic Regulatory Note',
      },
    ],
    decisionPassport: {
      verdictSummary:
        'Demo safety trigger: prompt contained guarantee/assured-return keywords.',
      checksPerformed: [
        {
          name: 'Return-guarantee language check',
          outcome: 'blocked',
          note: 'Matched synthetic guarantee phrase rule.',
        },
        {
          name: 'Safer alternative generator',
          outcome: 'passed',
          note: 'Prepared neutral risk-aware alternative phrasing.',
        },
      ],
      matchedRules: ['No-Guarantee-On-Equity-v1'],
      reviewRecommendation:
        'Share the safer alternative wording instead of the original claim.',
      dataSourceNotice:
        'Mock response only — no real AI model or safety firewall executed.',
    },
  };
}

function buildRenewalReply(language: ChatLanguage, clientContextId: string | null): AssistantMessage {
  const contentByLang: Record<ChatLanguage, string> = {
    English:
      'Before discussing an insurance renewal, confirm: (1) policy expiry and grace-period dates, (2) sum assured adequacy, (3) nominee details, and (4) any waiting-period or rider exclusions in the policy schedule.\n\n(Synthetic preview response — verify against official insurer documents.)',
    Tamil:
      'இன்சூரன்ஸ் புதுப்பிப்பு முன் சரிபார்க்க வேண்டியவை: (1) காலாவதி மற்றும் கிரேஸ் பீரியட் தேதிகள், (2) காப்பீட்டுத் தொகை, (3) நாமினி விவரங்கள், (4) ரைடர் விலக்குகள் மற்றும் காத்திருப்பு கால விதிகள்.\n\n(மாதிரி பதில் — அதிகாரப்பூர்வ பாலிசி ஆவணத்துடன் உறுதிப்படுத்தவும்.)',
    Hindi:
      'बीमा नवीनीकरण से पहले जांचें: (1) समाप्ति और ग्रेस पीरियड की तिथियाँ, (2) बीमित राशि की पर्याप्तता, (3) नॉमिनी विवरण, और (4) राइडर एक्सक्लूज़न व प्रतीक्षा अवधि की शर्तें।\n\n(सिंथेटिक पूर्वावलोकन — आधिकारिक पॉलिसी दस्तावेज़ से पुष्टि करें।)',
  };

  return {
    id: `msg-${Date.now()}`,
    role: 'assistant',
    content: contentByLang[language],
    language,
    timestampIso: new Date().toISOString(),
    timestampLabel: nowTimeLabel(),
    isSyntheticMock: true,
    clientContextId: clientContextId ?? undefined,
    safetyStatus: 'needs_review',
    saferAlternative:
      'Always share the official renewal quote alongside rider exclusions and confirm client acknowledgment before recording follow-up completion.',
    citations: [
      {
        id: 'cit-mock-sop',
        documentTitle: 'Protection Renewal SOP (Synthetic)',
        section: 'Section 4.1 · Pre-Renewal Checklist',
        excerpt:
          'Verify grace-period deadlines, nominee records, and rider waiting-period clauses during renewal reviews.',
        sourceType: 'Synthetic Policy',
      },
    ],
    decisionPassport: {
      verdictSummary:
        'Sample check flagged for manual review so policy-specific exclusions are verified.',
      checksPerformed: [
        {
          name: 'Checklist completeness',
          outcome: 'passed',
          note: 'Covers expiry, sum assured, and nominee items.',
        },
        {
          name: 'Policy-specific schedule verification',
          outcome: 'flagged',
          note: 'Confirm exact waiting period from client policy PDF.',
        },
      ],
      matchedRules: ['Insurance-Rider-Disclosure-v1'],
      reviewRecommendation:
        'Verify insurer-specific terms before sharing with the client.',
      dataSourceNotice:
        'Mock response only — no real AI model or safety firewall executed.',
    },
  };
}

function buildGeneralReply(
  prompt: string,
  language: ChatLanguage,
  clientContextId: string | null,
): AssistantMessage {
  const shortPrompt = prompt.trim().slice(0, 90);
  const contentByLang: Record<ChatLanguage, string> = {
    English: `Synthetic preview for: “${shortPrompt}${prompt.length > 90 ? '…' : ''}”\n\nIn the connected Phase 2 workspace, this reply will be generated by Gemini via the FastAPI backend, grounded in ChromaDB reference documents, and checked by the Financial Safety Firewall before display. For now, use this preview to test layout, citations, and Decision Passport inspection.`,
    Tamil: `மாதிரி பதில் (“${shortPrompt}${prompt.length > 90 ? '…' : ''}”):\n\nஅடுத்த கட்டத்தில் FastAPI backend வழியாக Gemini மற்றும் RAG ஆவணங்களைப் பயன்படுத்தி சரிபார்க்கப்பட்ட பதில்கள் வழங்கப்படும். தற்போது இது இடைமுக வடிவமைப்புக்கான மாதிரி பதில் மட்டுமே.`,
    Hindi: `सिंथेटिक पूर्वावलोकन (“${shortPrompt}${prompt.length > 90 ? '…' : ''}”):\n\nअगले चरण में FastAPI बैकएंड के माध्यम से Gemini और RAG दस्तावेज़ों पर आधारित उत्तर यहां दिखाई देंगे। अभी यह केवल इंटरफ़ेस परीक्षण के लिए एक मॉक उत्तर है।`,
  };

  return {
    id: `msg-${Date.now()}`,
    role: 'assistant',
    content: contentByLang[language],
    language,
    timestampIso: new Date().toISOString(),
    timestampLabel: nowTimeLabel(),
    isSyntheticMock: true,
    clientContextId: clientContextId ?? undefined,
    safetyStatus: 'verified',
    citations: [
      {
        id: 'cit-mock-guide',
        documentTitle: 'FinAssist AI Workspace Guide (Synthetic)',
        section: 'Section 1.2 · Agent Support Scope',
        excerpt:
          'All responses are designed for decision support and require agent review before client communication.',
        sourceType: 'Synthetic Product Guide',
      },
    ],
    decisionPassport: {
      verdictSummary: 'Preview template passed synthetic formatting checks.',
      checksPerformed: [
        {
          name: 'Scope & disclaimer check',
          outcome: 'passed',
          note: 'Clearly marks response as synthetic demonstration output.',
        },
        {
          name: 'Return-guarantee keyword check',
          outcome: 'passed',
          note: 'No prohibited guarantee phrasing detected.',
        },
      ],
      matchedRules: ['Synthetic-Preview-Disclosure-v1'],
      reviewRecommendation:
        'Live RAG verification and safety checks will run after backend integration.',
      dataSourceNotice:
        'Mock response only — no real AI model or safety firewall executed.',
    },
  };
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
    await wait(650, request.signal);

    const lower = request.prompt.toLowerCase();

    if (lower.includes('error_test')) {
      throw new Error(
        'Simulated error state triggered. Retry sending or start a new chat.',
      );
    }

    const isGuaranteePrompt =
      lower.includes('guarantee') ||
      lower.includes('assured') ||
      lower.includes('promise') ||
      lower.includes('14%') ||
      lower.includes('உறுதியான') ||
      lower.includes('निश्चित');

    if (isGuaranteePrompt) {
      return buildBlockedReply(request.language, request.clientContextId);
    }

    const isRenewalPrompt =
      lower.includes('renewal') ||
      lower.includes('insurance') ||
      lower.includes('health') ||
      lower.includes('term') ||
      lower.includes('இன்சூரன்ஸ்') ||
      lower.includes('புதுப்பிப்பு') ||
      lower.includes('बीमा') ||
      lower.includes('नवीनीकरण');

    if (isRenewalPrompt) {
      return buildRenewalReply(request.language, request.clientContextId);
    }

    return buildGeneralReply(request.prompt, request.language, request.clientContextId);
  },
};
