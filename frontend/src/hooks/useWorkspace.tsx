import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { DEMO_AGENT } from '../data/mockWorkspace';
import type { WorkspacePreferences } from '../types/assistant';
import type { AgentProfile } from '../types/domain';

/*
 * Stores only non-sensitive demo profile fields and UI preferences locally.
 * No authentication tokens, secrets, API keys, or client financial records
 * are ever stored in localStorage.
 */

const PREFS_STORAGE_KEY = 'finassist_demo_preferences_v1';
const PROFILE_STORAGE_KEY = 'finassist_demo_profile_v1';

const DEFAULT_PREFERENCES: WorkspacePreferences = {
  appLanguage: 'English',
  voiceLanguage: 'Tamil',
  autoPlayVoice: false,
  notifySafetyAlerts: true,
  notifyRenewalReminders: true,
  notifyFollowUpSummaries: true,
};

function computeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'FA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function loadPreferences(): WorkspacePreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<WorkspacePreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function loadProfile(): AgentProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEMO_AGENT;
    const parsed = JSON.parse(raw) as Partial<AgentProfile>;
    const name = parsed.name?.trim() || DEMO_AGENT.name;
    return {
      ...DEMO_AGENT,
      name,
      initials: computeInitials(name),
      role: parsed.role?.trim() || DEMO_AGENT.role,
      organizationName:
        parsed.organizationName?.trim() || DEMO_AGENT.organizationName,
      registrationDetails:
        parsed.registrationDetails?.trim() || DEMO_AGENT.registrationDetails,
      areasOfService:
        Array.isArray(parsed.areasOfService) && parsed.areasOfService.length > 0
          ? parsed.areasOfService
          : DEMO_AGENT.areasOfService,
      branch: parsed.branch?.trim() || DEMO_AGENT.branch,
      preferredCommunicationLanguage:
        parsed.preferredCommunicationLanguage ||
        DEMO_AGENT.preferredCommunicationLanguage,
      supportedLanguages:
        Array.isArray(parsed.supportedLanguages) && parsed.supportedLanguages.length > 0
          ? parsed.supportedLanguages
          : DEMO_AGENT.supportedLanguages,
      isDemoUser: true,
    };
  } catch {
    return DEMO_AGENT;
  }
}

interface WorkspaceContextValue {
  agent: AgentProfile;
  preferences: WorkspacePreferences;
  updateProfile: (
    updates: Pick<
      AgentProfile,
      | 'name'
      | 'role'
      | 'organizationName'
      | 'registrationDetails'
      | 'areasOfService'
      | 'branch'
      | 'preferredCommunicationLanguage'
      | 'supportedLanguages'
    >,
  ) => void;
  updatePreferences: (updates: Partial<WorkspacePreferences>) => void;
  resetPreferences: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [agent, setAgent] = useState<AgentProfile>(() => loadProfile());
  const [preferences, setPreferences] = useState<WorkspacePreferences>(() =>
    loadPreferences(),
  );

  useEffect(() => {
    try {
      const safeProfile = {
        name: agent.name,
        role: agent.role,
        organizationName: agent.organizationName,
        registrationDetails: agent.registrationDetails,
        areasOfService: agent.areasOfService,
        branch: agent.branch,
        preferredCommunicationLanguage: agent.preferredCommunicationLanguage,
        supportedLanguages: agent.supportedLanguages,
      };
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(safeProfile));
    } catch {
      // Ignore storage quota/access issues
    }
  }, [agent]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota/access issues
    }
  }, [preferences]);

  const updateProfile = useCallback(
    (
      updates: Pick<
        AgentProfile,
        | 'name'
        | 'role'
        | 'organizationName'
        | 'registrationDetails'
        | 'areasOfService'
        | 'branch'
        | 'preferredCommunicationLanguage'
        | 'supportedLanguages'
      >,
    ) => {
      const cleanName = updates.name.trim() || DEMO_AGENT.name;
      setAgent((prev) => ({
        ...prev,
        name: cleanName,
        initials: computeInitials(cleanName),
        role: updates.role.trim() || DEMO_AGENT.role,
        organizationName:
          updates.organizationName.trim() || DEMO_AGENT.organizationName,
        registrationDetails:
          updates.registrationDetails.trim() || DEMO_AGENT.registrationDetails,
        areasOfService:
          updates.areasOfService.length > 0
            ? updates.areasOfService
            : DEMO_AGENT.areasOfService,
        branch: updates.branch.trim() || DEMO_AGENT.branch,
        preferredCommunicationLanguage:
          updates.preferredCommunicationLanguage ||
          DEMO_AGENT.preferredCommunicationLanguage,
        supportedLanguages:
          updates.supportedLanguages.length > 0
            ? updates.supportedLanguages
            : DEMO_AGENT.supportedLanguages,
      }));
    },
    [],
  );

  const updatePreferences = useCallback((updates: Partial<WorkspacePreferences>) => {
    setPreferences((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
  }, []);

  const value = useMemo(
    () => ({
      agent,
      preferences,
      updateProfile,
      updatePreferences,
      resetPreferences,
    }),
    [agent, preferences, updateProfile, updatePreferences, resetPreferences],
  );

  return (
    <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider.');
  }
  return ctx;
}
