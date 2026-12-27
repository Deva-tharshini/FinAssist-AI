import { INITIAL_CONVERSATIONS } from '../data/mockAssistant';
import type {
  AssistantMessage,
  AssistantMode,
  AssistantService,
  ChatConversation,
  ChatLanguage,
  ClientChatContextSnapshot,
  SendMessageRequest,
} from '../types/assistant';

/*
 * Mock AI Assistant service layer.
 * Enforces strict separation between General Assistant (no client data)
 * and Client Assistant (only the explicitly passed client context snapshot).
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

function makeMessageId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function buildContextHeader(
  mode: AssistantMode,
  language: ChatLanguage,
  client: ClientChatContextSnapshot | null,
): string {
  if (mode !== 'client' || !client) return '';

  const goalsText =
    client.goals.length > 0 ? client.goals.join(', ') : 'No goals recorded yet';

  if (language === 'Tamil') {
    return `[மாதிரி வாடிக்கையாளர் பின்னணி: ${client.name} | ரிஸ்க்: ${client.riskProfile} | காலம்: ${client.investmentHorizon} | இலக்குகள்: ${goalsText}]\n\n`;
  }
  if (language === 'Hindi') {
    return `[मॉक क्लाइंट संदर्भ: ${client.name} | जोखिम: ${client.riskProfile} | अवधि: ${client.investmentHorizon} | लक्ष्य: ${goalsText}]\n\n`;
  }
  return `[Client context: ${client.name} · Risk: ${client.riskProfile} · Horizon: ${client.investmentHorizon} · Goals: ${goalsText}]\n\n`;
}

function buildBlockedReply(
  mode: AssistantMode,
  language: ChatLanguage,
  client: ClientChatContextSnapshot | null,
): AssistantMessage {
  const prefix = buildContextHeader(mode, language, client);
  const contentByLang: Record<ChatLanguage, string> = {
    English: `${prefix}Blocked by synthetic Safety Firewall preview: statements guaranteeing fixed returns on market-linked mutual funds cannot be shared with clients regardless of risk profile.`,
    Tamil: `${prefix}மாதிரி பாதுகாப்பு சரிபார்ப்பில் தடுக்கப்பட்டது: சந்தையுடன் இணைந்த மியூச்சுவல் ஃபண்டுகளில் உறுதியான வருமானம் என வாக்குறுதி அளிக்க முடியாது.`,
    Hindi: `${prefix}सिंथेटिक सुरक्षा जाँच द्वारा अवरुद्ध: बाज़ार से जुड़े म्यूचुअल फंड में निश्चित रिटर्न का वादा करना उचित नहीं है।`,
  };

  const saferByLang: Record<ChatLanguage, string> = {
    English:
      'Equity mutual fund returns depend on market performance and are not assured. We can review historical data solely as past context while matching risk to the investment horizon.',
    Tamil:
      'ஈக்விட்டி மியூச்சுவல் ஃபண்ட் வருமானம் சந்தை நிலவரத்தைப் பொறுத்து மாறும்; உறுதிப்படுத்தப்படவில்லை. முதலீட்டு கால அளவிற்கு ஏற்ப ரிஸ்க் நிலையை மதிப்பீடு செய்யலாம்.',
    Hindi:
      'इक्विटी म्यूचुअल फंड का रिटर्न बाज़ार की स्थिति पर निर्भर करता है और निश्चित नहीं होता। हम निवेश समय-सीमा के अनुसार जोखिम स्तर की समीक्षा कर सकते हैं।',
  };

  return {
    id: makeMessageId('msg'),
    role: 'assistant',
    content: contentByLang[language],
    language,
    mode,
    timestampIso: new Date().toISOString(),
    timestampLabel: nowTimeLabel(),
    isSyntheticMock: true,
    clientContextId: mode === 'client' ? client?.id : undefined,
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
          name: mode === 'client' ? 'Client isolation check' : 'General-mode isolation check',
          outcome: 'passed',
          note:
            mode === 'client' && client
              ? `Scoped strictly to ${client.name} (${client.id.toUpperCase()}).`
              : 'No client information included in general mode.',
        },
      ],
      matchedRules: ['No-Guarantee-On-Equity-v1'],
      reviewRecommendation:
        'Share the safer alternative wording instead of the original claim.',
      dataSourceNotice:
        'Mock response only — no real AI model, translation, or safety firewall executed.',
    },
  };
}

function buildRenewalReply(
  mode: AssistantMode,
  language: ChatLanguage,
  client: ClientChatContextSnapshot | null,
): AssistantMessage {
  const prefix = buildContextHeader(mode, language, client);
  const contentByLang: Record<ChatLanguage, string> = {
    English: `${prefix}Before discussing an insurance renewal, confirm: (1) policy expiry and grace-period dates, (2) sum assured adequacy, (3) nominee details, and (4) any waiting-period or rider exclusions in the policy schedule.\n\n(Synthetic mock response — verify against official insurer documents.)`,
    Tamil: `${prefix}இன்சூரன்ஸ் புதுப்பிப்பு முன் சரிபார்க்க வேண்டியவை: (1) காலாவதி மற்றும் கிரேஸ் பீரியட் தேதிகள், (2) காப்பீட்டுத் தொகை, (3) நாமினி விவரங்கள், (4) ரைடர் விலக்குகள் மற்றும் காத்திருப்பு கால விதிகள்.\n\n(மாதிரி பதில் — உண்மையான AI மொழிபெயர்ப்பு அல்ல.)`,
    Hindi: `${prefix}बीमा नवीनीकरण से पहले जांचें: (1) समाप्ति और ग्रेस पीरियड की तिथियाँ, (2) बीमित राशि की पर्याप्तता, (3) नॉमिनी विवरण, और (4) राइडर एक्सक्लूज़न व प्रतीक्षा अवधि की शर्तें।\n\n(सिंथेटिक मॉक उत्तर — वास्तविक AI अनुवाद नहीं।)`,
  };

  return {
    id: makeMessageId('msg'),
    role: 'assistant',
    content: contentByLang[language],
    language,
    mode,
    timestampIso: new Date().toISOString(),
    timestampLabel: nowTimeLabel(),
    isSyntheticMock: true,
    clientContextId: mode === 'client' ? client?.id : undefined,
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
      reviewRecommendation: 'Verify insurer-specific terms before sharing.',
      dataSourceNotice:
        'Mock response only — no real AI model, translation, or safety firewall executed.',
    },
  };
}

function buildGeneralReply(
  prompt: string,
  mode: AssistantMode,
  language: ChatLanguage,
  client: ClientChatContextSnapshot | null,
): AssistantMessage {
  const shortPrompt = prompt.trim().slice(0, 90);
  const prefix = buildContextHeader(mode, language, client);

  const scopeNote =
    mode === 'client' && client
      ? `Prepared using synthetic context for ${client.name} (${client.riskProfile} risk).`
      : 'General Assistant mode — no client profile information was attached to this request.';

  const contentByLang: Record<ChatLanguage, string> = {
    English: `${prefix}Synthetic preview for: “${shortPrompt}${prompt.length > 90 ? '…' : ''}”\n\n${scopeNote} Once connected to FastAPI, Gemini and ChromaDB RAG will replace this mock reply while passing through the Financial Safety Firewall.`,
    Tamil: `${prefix}மாதிரி பதில் (“${shortPrompt}${prompt.length > 90 ? '…' : ''}”):\n\nஇது இடைமுகப் பரிசோதனைக்கான மாதிரி பதில் மட்டுமே (உண்மையான AI மொழிபெயர்ப்பு அல்ல). FastAPI backend இணைக்கப்பட்ட பிறகு Gemini மற்றும் RAG பதில்கள் வழங்கப்படும்.`,
    Hindi: `${prefix}सिंथेटिक पूर्वावलोकन (“${shortPrompt}${prompt.length > 90 ? '…' : ''}”):\n\nयह केवल इंटरफ़ेस परीक्षण के लिए एक मॉक उत्तर है (वास्तविक AI अनुवाद नहीं)। FastAPI बैकएंड जुड़ने के बाद Gemini और RAG उत्तर दिखाई देंगे।`,
  };

  return {
    id: makeMessageId('msg'),
    role: 'assistant',
    content: contentByLang[language],
    language,
    mode,
    timestampIso: new Date().toISOString(),
    timestampLabel: nowTimeLabel(),
    isSyntheticMock: true,
    clientContextId: mode === 'client' ? client?.id : undefined,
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
      verdictSummary: 'Preview template passed synthetic formatting and scope checks.',
      checksPerformed: [
        {
          name: 'Scope & disclaimer check',
          outcome: 'passed',
          note: 'Clearly marks response as synthetic demonstration output.',
        },
        {
          name: mode === 'client' ? 'Client isolation check' : 'General-mode isolation check',
          outcome: 'passed',
          note:
            mode === 'client' && client
              ? `Scoped strictly to ${client.name} (${client.id.toUpperCase()}).`
              : 'No client information included in general mode.',
        },
      ],
      matchedRules: ['Synthetic-Preview-Disclosure-v1'],
      reviewRecommendation:
        'Live RAG verification and safety checks will run after backend integration.',
      dataSourceNotice:
        'Mock response only — no real AI model, translation, or safety firewall executed.',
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
    await wait(580, request.signal);

    const lower = request.prompt.toLowerCase();

    if (lower.includes('error_test')) {
      throw new Error(
        'Simulated error state triggered. Retry sending or start a new chat.',
      );
    }

    // Strict isolation: ignore any stray client context when in General mode
    const safeClient = request.mode === 'client' ? request.clientContext : null;

    const isGuaranteePrompt =
      lower.includes('guarantee') ||
      lower.includes('assured') ||
      lower.includes('promise') ||
      lower.includes('14%') ||
      lower.includes('உறுதியான') ||
      lower.includes('निश्चित');

    if (isGuaranteePrompt) {
      return buildBlockedReply(request.mode, request.language, safeClient);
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
      return buildRenewalReply(request.mode, request.language, safeClient);
    }

    return buildGeneralReply(
      request.prompt,
      request.mode,
      request.language,
      safeClient,
    );
  },
};
