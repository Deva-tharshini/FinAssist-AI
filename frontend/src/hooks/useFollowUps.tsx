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
import { mockFollowUpService } from '../services/followUpService';
import { evaluateTaskPriority } from '../services/taskPriorityService';
import type { AsyncStatus, SupportedLanguage } from '../types/domain';
import type {
  FollowUpFormInput,
  FollowUpTask,
  TaskActivityEvent,
} from '../types/followUps';

/*
 * Shared in-memory Follow-up Management state.
 * Synchronizes Dashboard, Client Management, and Follow-up Management
 * from ONE source of truth. Never written to localStorage.
 */

interface FollowUpsContextValue {
  tasks: FollowUpTask[];
  status: AsyncStatus;
  error: string | null;
  getTaskById: (id: string | undefined) => FollowUpTask | undefined;
  getTasksForClient: (clientId: string) => FollowUpTask[];
  addTask: (
    input: FollowUpFormInput,
    preferredLanguage: SupportedLanguage,
  ) => FollowUpTask;
  updateTask: (
    id: string,
    input: FollowUpFormInput,
    preferredLanguage: SupportedLanguage,
  ) => FollowUpTask | null;
  completeTask: (id: string, completionNotes: string) => void;
  reopenTask: (id: string) => void;
  deleteTask: (id: string) => void;
  reloadTasks: () => void;
}

const FollowUpsContext = createContext<FollowUpsContextValue | null>(null);

function makeTimestamp(): { iso: string; label: string } {
  const now = new Date();
  return {
    iso: now.toISOString(),
    label: now.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

export function FollowUpsProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<FollowUpTask[]>([]);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const idCounterRef = useRef(10);

  const nextId = (prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${idCounterRef.current}`;
  };

  useEffect(() => {
    const controller = new AbortController();

    mockFollowUpService
      .listTasks({ delayMs: 120, signal: controller.signal })
      .then((records) => {
        if (controller.signal.aborted) return;
        setTasks(records);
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
            : 'Unable to load synthetic follow-up tasks.',
        );
      });

    return () => controller.abort();
  }, [reloadToken]);

  const reloadTasks = useCallback(() => {
    setStatus('loading');
    setError(null);
    setReloadToken((n) => n + 1);
  }, []);

  const getTaskById = useCallback(
    (id: string | undefined) => {
      if (!id) return undefined;
      return tasks.find((task) => task.id === id);
    },
    [tasks],
  );

  const getTasksForClient = useCallback(
    (clientId: string) => tasks.filter((task) => task.clientId === clientId),
    [tasks],
  );

  const addTask = useCallback(
    (
      input: FollowUpFormInput,
      preferredLanguage: SupportedLanguage,
    ): FollowUpTask => {
      const ts = makeTimestamp();
      const computed = evaluateTaskPriority({
        dueDateIso: input.dueDateIso,
        isCritical: input.isCritical,
        criticalReason: input.isCritical ? input.criticalReason : '',
        isCompleted: false,
      });

      const event: TaskActivityEvent = {
        id: nextId('ev'),
        action: 'created',
        timestampIso: ts.iso,
        timestampLabel: ts.label,
        note: input.isCritical
          ? `Marked critical: ${input.criticalReason.trim()}`
          : 'Created in in-memory demo session.',
      };

      const newTask: FollowUpTask = {
        id: nextId('fu'),
        title: input.title.trim(),
        description: input.description.trim(),
        clientId: input.clientId,
        productId: input.productId,
        category: input.category,
        dueDateIso: input.dueDateIso || null,
        status: 'pending',
        isCritical: input.isCritical,
        criticalReason: input.isCritical ? input.criticalReason.trim() : '',
        calculatedPriority: computed.priority,
        communicationPreference: input.communicationPreference,
        preferredLanguage,
        createdAtIso: ts.iso,
        updatedAtIso: ts.iso,
        completedAtIso: null,
        completionNotes: '',
        activityHistory: [event],
      };

      setTasks((prev) => [newTask, ...prev]);
      setStatus('success');
      return newTask;
    },
    [],
  );

  const updateTask = useCallback(
    (
      id: string,
      input: FollowUpFormInput,
      preferredLanguage: SupportedLanguage,
    ): FollowUpTask | null => {
      const ts = makeTimestamp();
      const computed = evaluateTaskPriority({
        dueDateIso: input.dueDateIso,
        isCritical: input.isCritical,
        criticalReason: input.isCritical ? input.criticalReason : '',
        isCompleted: false,
      });

      let updated: FollowUpTask | null = null;
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          const event: TaskActivityEvent = {
            id: nextId('ev'),
            action: 'updated',
            timestampIso: ts.iso,
            timestampLabel: ts.label,
            note: 'Task details or due date updated.',
          };
          updated = {
            ...task,
            title: input.title.trim(),
            description: input.description.trim(),
            clientId: input.clientId,
            productId: input.productId,
            category: input.category,
            dueDateIso: input.dueDateIso || null,
            isCritical: input.isCritical,
            criticalReason: input.isCritical ? input.criticalReason.trim() : '',
            calculatedPriority: computed.priority,
            communicationPreference: input.communicationPreference,
            preferredLanguage,
            updatedAtIso: ts.iso,
            activityHistory: [event, ...task.activityHistory],
          };
          return updated;
        }),
      );
      return updated;
    },
    [],
  );

  const completeTask = useCallback((id: string, completionNotes: string) => {
    const ts = makeTimestamp();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const cleanNote = completionNotes.trim();
        const event: TaskActivityEvent = {
          id: nextId('ev'),
          action: 'completed',
          timestampIso: ts.iso,
          timestampLabel: ts.label,
          note: cleanNote || 'Marked completed in demo workspace.',
        };
        return {
          ...task,
          status: 'completed',
          updatedAtIso: ts.iso,
          completedAtIso: ts.iso,
          completionNotes: cleanNote,
          activityHistory: [event, ...task.activityHistory],
        };
      }),
    );
  }, []);

  const reopenTask = useCallback((id: string) => {
    const ts = makeTimestamp();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const event: TaskActivityEvent = {
          id: nextId('ev'),
          action: 'reopened',
          timestampIso: ts.iso,
          timestampLabel: ts.label,
          note: 'Task reopened for follow-up.',
        };
        return {
          ...task,
          status: 'pending',
          updatedAtIso: ts.iso,
          completedAtIso: null,
          activityHistory: [event, ...task.activityHistory],
        };
      }),
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      tasks,
      status,
      error,
      getTaskById,
      getTasksForClient,
      addTask,
      updateTask,
      completeTask,
      reopenTask,
      deleteTask,
      reloadTasks,
    }),
    [
      tasks,
      status,
      error,
      getTaskById,
      getTasksForClient,
      addTask,
      updateTask,
      completeTask,
      reopenTask,
      deleteTask,
      reloadTasks,
    ],
  );

  return (
    <FollowUpsContext.Provider value={value}>{children}</FollowUpsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFollowUps() {
  const ctx = useContext(FollowUpsContext);
  if (!ctx) {
    throw new Error('useFollowUps must be used inside FollowUpsProvider.');
  }
  return ctx;
}
