import {
  SHARED_PARTNER_INSTITUTIONS,
  SHARED_PRODUCTS,
} from '../data/mockPartners';
import type {
  FinancialProduct,
  PartnerInstitution,
  PartnersService,
} from '../types/partners';

/*
 * Async mock service for Partners & Products.
 * Structured so future FastAPI endpoints can replace this implementation
 * cleanly without modifying UI components or inventing final API contracts.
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

export const mockPartnersService: PartnersService = {
  async listInstitutions({ delayMs = 120, signal } = {}): Promise<PartnerInstitution[]> {
    await wait(delayMs, signal);
    return SHARED_PARTNER_INSTITUTIONS.map((inst) => ({
      ...inst,
      serviceCategories: [...inst.serviceCategories],
    }));
  },

  async listProducts({ delayMs = 120, signal } = {}): Promise<FinancialProduct[]> {
    await wait(delayMs, signal);
    return SHARED_PRODUCTS.map((prod) => ({
      ...prod,
      keyBenefits: [...prod.keyBenefits],
      importantRisks: [...prod.importantRisks],
      eligibilityConditions: [...prod.eligibilityConditions],
      restrictions: [...prod.restrictions],
      referenceDocuments: prod.referenceDocuments.map((doc) => ({ ...doc })),
    }));
  },
};
