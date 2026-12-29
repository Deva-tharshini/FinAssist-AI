import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import {
  buildSafetyRecordFromAssessment,
  mockSafetyService,
} from '../services/safetyService';
import type { AssistantMessage } from '../types/assistant';
import type { AsyncStatus } from '../types/domain';
import type {
  ImmutableClientSnapshot,
  ImmutableProductSnapshot,
  SafetyAssessmentRecord,
  SafetySourceModule,
} from '../types/safety';

/*
 * Shared read-only in-memory Safety Assessment & Decision Passport history.
 * - Single source of truth for Safety Center, Dashboard, and passport history.
 * - Intentionally NOT stored in localStorage.
 * - No edit or delete actions exposed to ordinary agent controls.
 */

interface RecordAssessmentInput {
  sourceModule: SafetySourceModule;
  sourceRefId: string;
  originalInput: string;
  assessedSnapshot: string;
  assessedTargetLabel: 'Generated mock response' | 'Submitted follow-up draft';
  message: AssistantMessage;
  clientSnapshot: ImmutableClientSnapshot | null;
  productSnapshot: ImmutableProductSnapshot | null;
}

interface SafetyRecordsContextValue {
  records: SafetyAssessmentRecord[];
  status: AsyncStatus;
  error: string | null;
  recordAssessment: (input: RecordAssessmentInput) => SafetyAssessmentRecord | null;
  getRecordByPassportId: (passportId: string | undefined) => SafetyAssessmentRecord | undefined;
  reloadRecords: () => void;
}

const SafetyRecordsContext = createContext<SafetyRecordsContextValue | null>(null);

export function SafetyRecordsProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<SafetyAssessmentRecord[]>([]);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const counterRef = useRef(1);

  useEffect(() => {
    const controller = new AbortController();

    mockSafetyService
      .listSeedRecords({ delayMs: 120, signal: controller.signal })
      .then((seed) => {
        if (controller.signal.aborted) return;
        setRecords(seed);
        setStatus(seed.length === 0 ? 'empty' : 'success');
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setStatus('error');
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load synthetic safety records.',
        );
      });

    return () => controller.abort();
  }, [reloadToken]);

  const reloadRecords = useCallback(() => {
    setStatus('loading');
    setError(null);
    setReloadToken((n) => n + 1);
  }, []);

  const recordAssessment = useCallback(
    (input: RecordAssessmentInput): SafetyAssessmentRecord | null => {
      const seq = counterRef.current;
      counterRef.current += 1;

      const id = `safe-session-${seq}`;
      const passportId = `DP-2026-${String(seq).padStart(3, '0')}`;

      const built = buildSafetyRecordFromAssessment({
        id,
        passportId,
        ...input,
      });

      if (!built) return null;

      setRecords((prev) => [built, ...prev]);
      setStatus('success');
      return built;
    },
    [],
  );

  const getRecordByPassportId = useCallback(
    (passportId: string | undefined) => {
      if (!passportId) return undefined;
      return records.find((r) => r.passportId === passportId);
    },
    [records],
  );

  const value = useMemo(
    () => ({
      records,
      status,
      error,
      recordAssessment,
      getRecordByPassportId,
      reloadRecords,
    }),
    [records, status, error, recordAssessment, getRecordByPassportId, reloadRecords],
  );

  return (
    <SafetyRecordsContext.Provider value={value}>
      {children}
    </SafetyRecordsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSafetyRecords() {
  const ctx = useContext(SafetyRecordsContext);
  if (!ctx) {
    throw new Error('useSafetyRecords must be used inside SafetyRecordsProvider.');
  }
  return ctx;
}
