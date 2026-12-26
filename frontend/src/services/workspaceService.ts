import { INITIAL_NOTIFICATIONS, MOCK_DASHBOARD_DATA } from '../data/mockWorkspace';
import type { DashboardOverview, NotificationItem } from '../types/domain';

/*
 * Mock workspace service layer.
 * Designed with async signatures so implementations can later be replaced
 * with FastAPI REST calls without modifying UI components.
 *
 * NOTE: No real backend endpoints or secrets are configured in Phase 1.
 */

export interface DashboardFetchOptions {
  /** Simulates network delay for loading-state preview (ms). */
  delayMs?: number;
  /** Forces an empty dashboard payload for testing empty-state UX. */
  simulateEmpty?: boolean;
  /** Forces a failure state for testing error recovery UX. */
  simulateError?: boolean;
  signal?: AbortSignal;
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }

    const timer = window.setTimeout(() => {
      resolve();
    }, ms);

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

export async function fetchDashboardOverview(
  options: DashboardFetchOptions = {},
): Promise<DashboardOverview | null> {
  const { delayMs = 280, simulateEmpty = false, simulateError = false, signal } = options;

  await wait(delayMs, signal);

  if (simulateError) {
    throw new Error('Unable to load synthetic workspace data in this preview.');
  }

  if (simulateEmpty) {
    return null;
  }

  return {
    ...MOCK_DASHBOARD_DATA,
    lastRefreshedIso: new Date().toISOString(),
  };
}

export async function fetchNotifications(signal?: AbortSignal): Promise<NotificationItem[]> {
  await wait(120, signal);
  return INITIAL_NOTIFICATIONS.map((item) => ({ ...item }));
}
