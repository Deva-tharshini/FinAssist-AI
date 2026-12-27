import { INITIAL_CLIENTS } from '../data/mockClients';
import type { ClientRecord, ClientService } from '../types/clients';

/*
 * In-memory mock Client Management service.
 * Designed with async signatures so implementations can later be replaced
 * with FastAPI REST calls without modifying UI components.
 *
 * No final backend API endpoints or credentials are configured in this phase.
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

function cloneClient(client: ClientRecord): ClientRecord {
  return {
    ...client,
    goalSummaryNotes: [...client.goalSummaryNotes],
    investments: client.investments.map((inv) => ({ ...inv })),
    insurancePolicies: client.insurancePolicies.map((pol) => ({ ...pol })),
    goals: client.goals.map((goal) => ({ ...goal })),
  };
}

export const mockClientService: ClientService = {
  async listClients(options = {}): Promise<ClientRecord[]> {
    const {
      delayMs = 180,
      simulateEmpty = false,
      simulateError = false,
      signal,
    } = options;

    await wait(delayMs, signal);

    if (simulateError) {
      throw new Error('Unable to load synthetic client records right now.');
    }

    if (simulateEmpty) {
      return [];
    }

    return INITIAL_CLIENTS.map(cloneClient);
  },
};
