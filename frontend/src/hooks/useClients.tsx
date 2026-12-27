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
import { computeClientInitials } from '../data/mockClients';
import { mockClientService } from '../services/clientService';
import type {
  ClientFormInput,
  ClientGoal,
  ClientRecord,
  GoalFormInput,
  RiskAssessmentResult,
} from '../types/clients';
import type { AsyncStatus } from '../types/domain';
import { formatGoalTargetDate } from '../utils/goalCalculations';

/*
 * Shared in-memory Client Management state.
 * Intentionally NOT persisted to localStorage so synthetic financial records
 * are never written to browser storage.
 */

interface ClientsContextValue {
  clients: ClientRecord[];
  status: AsyncStatus;
  error: string | null;
  getClientById: (id: string | undefined) => ClientRecord | undefined;
  addClient: (input: ClientFormInput) => ClientRecord;
  updateClient: (id: string, input: ClientFormInput) => ClientRecord | null;
  saveRiskAssessment: (id: string, assessment: RiskAssessmentResult) => void;
  addClientGoal: (clientId: string, input: GoalFormInput) => ClientGoal;
  updateClientGoal: (
    clientId: string,
    goalId: string,
    input: GoalFormInput,
  ) => void;
  reloadClients: () => void;
}

const ClientsContext = createContext<ClientsContextValue | null>(null);

function parseGoalNotes(rawText: string): string[] {
  return rawText
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6);
}

function buildNextReviewIso(): { iso: string; label: string } {
  const target = new Date('2027-01-25');
  return {
    iso: target.toISOString().slice(0, 10),
    label: target.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
  };
}

export function ClientsProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const idCounterRef = useRef(109);

  useEffect(() => {
    const controller = new AbortController();

    mockClientService
      .listClients({ delayMs: 160, signal: controller.signal })
      .then((records) => {
        if (controller.signal.aborted) return;
        setClients(records);
        setStatus(records.length === 0 ? 'empty' : 'success');
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setStatus('error');
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load synthetic client records.',
        );
      });

    return () => controller.abort();
  }, [reloadToken]);

  const reloadClients = useCallback(() => {
    setStatus('loading');
    setError(null);
    setReloadToken((n) => n + 1);
  }, []);

  const getClientById = useCallback(
    (id: string | undefined) => {
      if (!id) return undefined;
      return clients.find((client) => client.id === id);
    },
    [clients],
  );

  const addClient = useCallback((input: ClientFormInput): ClientRecord => {
    const numericId = idCounterRef.current;
    idCounterRef.current += 1;

    const cleanName = input.name.trim();
    const goalNotes = parseGoalNotes(input.financialGoalsText);
    const review = buildNextReviewIso();

    const newClient: ClientRecord = {
      id: `cl-${numericId}`,
      name: cleanName,
      initials: computeClientInitials(cleanName),
      age: input.age,
      occupation: input.occupation.trim(),
      annualIncomeInr: input.annualIncomeInr,
      preferredLanguage: input.preferredLanguage,
      riskProfile: input.riskProfile,
      investmentHorizon: input.investmentHorizon,
      nextReviewDateIso: review.iso,
      nextReviewLabel: review.label,
      keyTopic: goalNotes[0] ?? 'Initial portfolio onboarding',
      activeThisMonth: true,
      goalSummaryNotes: goalNotes,
      investments: [],
      insurancePolicies: [],
      goals: goalNotes.map((goalName, index) => ({
        id: `goal-${numericId}-${index + 1}`,
        name: goalName,
        targetAmountInr: 1000000,
        currentAmountInr: 0,
        targetDateIso: '2030-12-01',
        targetDateLabel: 'Dec 2030',
      })),
    };

    setClients((prev) => [newClient, ...prev]);
    setStatus('success');
    return newClient;
  }, []);

  const updateClient = useCallback(
    (id: string, input: ClientFormInput): ClientRecord | null => {
      const cleanName = input.name.trim();
      const goalNotes = parseGoalNotes(input.financialGoalsText);
      let updatedRecord: ClientRecord | null = null;

      setClients((prev) =>
        prev.map((client) => {
          if (client.id !== id) return client;
          updatedRecord = {
            ...client,
            name: cleanName,
            initials: computeClientInitials(cleanName),
            age: input.age,
            occupation: input.occupation.trim(),
            annualIncomeInr: input.annualIncomeInr,
            preferredLanguage: input.preferredLanguage,
            riskProfile: input.riskProfile,
            investmentHorizon: input.investmentHorizon,
            goalSummaryNotes: goalNotes,
            keyTopic: goalNotes[0] ?? client.keyTopic,
          };
          return updatedRecord;
        }),
      );

      return updatedRecord;
    },
    [],
  );

  const saveRiskAssessment = useCallback(
    (id: string, assessment: RiskAssessmentResult) => {
      setClients((prev) =>
        prev.map((client) =>
          client.id === id
            ? {
                ...client,
                riskProfile: assessment.classification,
                riskAssessment: assessment,
              }
            : client,
        ),
      );
    },
    [],
  );

  const addClientGoal = useCallback(
    (clientId: string, input: GoalFormInput): ClientGoal => {
      const nextNum = idCounterRef.current;
      idCounterRef.current += 1;

      const newGoal: ClientGoal = {
        id: `goal-${clientId}-${nextNum}`,
        name: input.name.trim(),
        targetAmountInr: input.targetAmountInr,
        currentAmountInr: input.currentAmountInr,
        targetDateIso: input.targetDateIso,
        targetDateLabel: formatGoalTargetDate(input.targetDateIso),
      };

      setClients((prev) =>
        prev.map((client) =>
          client.id === clientId
            ? {
                ...client,
                goals: [...client.goals, newGoal],
                goalSummaryNotes: client.goalSummaryNotes.includes(newGoal.name)
                  ? client.goalSummaryNotes
                  : [...client.goalSummaryNotes, newGoal.name],
              }
            : client,
        ),
      );

      return newGoal;
    },
    [],
  );

  const updateClientGoal = useCallback(
    (clientId: string, goalId: string, input: GoalFormInput) => {
      setClients((prev) =>
        prev.map((client) =>
          client.id === clientId
            ? {
                ...client,
                goals: client.goals.map((goal) =>
                  goal.id === goalId
                    ? {
                        ...goal,
                        name: input.name.trim(),
                        targetAmountInr: input.targetAmountInr,
                        currentAmountInr: input.currentAmountInr,
                        targetDateIso: input.targetDateIso,
                        targetDateLabel: formatGoalTargetDate(input.targetDateIso),
                      }
                    : goal,
                ),
              }
            : client,
        ),
      );
    },
    [],
  );

  const value = useMemo(
    () => ({
      clients,
      status,
      error,
      getClientById,
      addClient,
      updateClient,
      saveRiskAssessment,
      addClientGoal,
      updateClientGoal,
      reloadClients,
    }),
    [
      clients,
      status,
      error,
      getClientById,
      addClient,
      updateClient,
      saveRiskAssessment,
      addClientGoal,
      updateClientGoal,
      reloadClients,
    ],
  );

  return (
    <ClientsContext.Provider value={value}>{children}</ClientsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useClients() {
  const ctx = useContext(ClientsContext);
  if (!ctx) {
    throw new Error('useClients must be used inside ClientsProvider.');
  }
  return ctx;
}
