import { INITIAL_FOLLOW_UP_TASKS } from '../data/mockFollowUps';
import { buildProductContextSnapshot } from '../data/mockPartners';
import { mockAssistantService } from './assistantService';
import type {
  AssistantMessage,
  ChatLanguage,
  ClientChatContextSnapshot,
} from '../types/assistant';
import type { ClientRecord } from '../types/clients';
import type {
  FollowUpService,
  FollowUpTask,
} from '../types/followUps';
import { FOLLOW_UP_CATEGORY_LABELS } from '../types/followUps';
import { formatShortCalendarDate } from './taskPriorityService';

/*
 * Mock Follow-up Management service + draft message generator.
 * Reuses mockAssistantService for safety checks so there is ZERO duplicate
 * AI engine or safety firewall logic.
 *
 * NOTE: Drafts are strictly deterministic demonstration templates requiring
 * agent review. No WhatsApp/SMS/email sending occurs.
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

function cloneTask(task: FollowUpTask): FollowUpTask {
  return {
    ...task,
    activityHistory: task.activityHistory.map((ev) => ({ ...ev })),
  };
}

export const mockFollowUpService: FollowUpService = {
  async listTasks(options = {}): Promise<FollowUpTask[]> {
    const {
      delayMs = 140,
      simulateEmpty = false,
      simulateError = false,
      signal,
    } = options;

    await wait(delayMs, signal);

    if (simulateError) {
      throw new Error('Unable to load synthetic follow-up tasks.');
    }

    if (simulateEmpty) {
      return [];
    }

    return INITIAL_FOLLOW_UP_TASKS.map(cloneTask);
  },
};

/**
 * Generates a conservative, clear, non-promissory mock follow-up draft
 * without guaranteed returns, fake urgency, or unnecessary sensitive details.
 */
export function buildFollowUpDraft(params: {
  task: FollowUpTask;
  client: ClientRecord;
  language: ChatLanguage;
  variant?: number;
}): string {
  const { task, client, language, variant = 0 } = params;
  const product = task.productId
    ? buildProductContextSnapshot(task.productId)
    : null;
  const categoryLabel = FOLLOW_UP_CATEGORY_LABELS[task.category];
  const dueText = task.dueDateIso
    ? formatShortCalendarDate(task.dueDateIso)
    : 'a convenient time';

  const firstName = client.name.split(' ')[0] || client.name;
  const productLineEn = product ? ` regarding ${product.name}` : '';
  const productDisclosureEn = product?.mutualFundDetails
    ? ' Note that mutual fund returns are market-linked and not guaranteed; we will review key risks and terms together.'
    : product?.insuranceDetails
      ? ' We will go through coverage terms, waiting periods, and exclusions from official policy documentation.'
      : '';

  if (language === 'Tamil') {
    const opener =
      variant % 2 === 1
        ? `வணக்கம் ${firstName},`
        : `அன்புள்ள ${firstName},`;
    const productTa = product ? ` (${product.name})` : '';
    return `${opener}\n\n${categoryLabel}${productTa} குறித்து ஒரு சுருக்கமான சரிபார்ப்பு சந்திப்பை நினைவூட்டுகிறேன்: ${task.title}. ${dueText}க்குள் பேசுவதற்கு உங்களுக்கு வசதியான நேரத்தைத் தெரிவிக்கவும்.\n\n(மாதிரி டெம்ப்ளேட் வரைவு — அனுப்புவதற்கு முன் முகவர் சரிபார்ப்பு அவசியம்.)`;
  }

  if (language === 'Hindi') {
    const opener =
      variant % 2 === 1
        ? `नमस्ते ${firstName} जी,`
        : `प्रिय ${firstName} जी,`;
    const productHi = product ? ` (${product.name})` : '';
    return `${opener}\n\n${categoryLabel}${productHi} से जुड़ी आगामी समीक्षा के संबंध में यह एक विनम्र अनुस्मारक है: ${task.title}. कृपया ${dueText} तक चर्चा के लिए अपनी सुविधा का समय साझा करें।\n\n(मॉक टेम्पलेट ड्राफ्ट — भेजने से पहले एजेंट की समीक्षा आवश्यक है।)`;
  }

  const opener =
    variant % 2 === 1 ? `Hello ${firstName},` : `Hi ${firstName},`;
  return `${opener}\n\nThis is a friendly follow-up for our ${categoryLabel.toLowerCase()} discussion${productLineEn}: ${task.title}.\n\nCould we connect around ${dueText}?${productDisclosureEn}\n\nPlease let me know a convenient time.\n\n(Synthetic draft — agent review required before sharing externally.)`;
}

/**
 * Reuses the existing mockAssistantService safety firewall & Decision Passport
 * engine so follow-up drafts share ONE set of safety rules.
 */
export async function checkFollowUpDraftSafety(params: {
  draftText: string;
  task: FollowUpTask;
  client: ClientRecord;
  language: ChatLanguage;
}): Promise<AssistantMessage> {
  const { draftText, task, client, language } = params;

  const clientSnapshot: ClientChatContextSnapshot = {
    id: client.id,
    name: client.name,
    riskProfile: client.riskProfile,
    investmentHorizon: client.investmentHorizon,
    preferredLanguage: client.preferredLanguage,
    goals: client.goals.map((g) => g.name),
    keyTopic: task.title,
  };

  const productSnapshot = task.productId
    ? buildProductContextSnapshot(task.productId)
    : null;

  return mockAssistantService.sendMessage({
    conversationId: `followup-draft-${task.id}`,
    mode: 'client',
    prompt: draftText,
    language,
    clientContext: clientSnapshot,
    productContext: productSnapshot,
  });
}
