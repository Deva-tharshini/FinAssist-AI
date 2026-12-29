/*
 * Backend-agnostic Follow-up Management interfaces.
 * Designed so the in-memory mock service can later be replaced with FastAPI
 * endpoints without inventing final API contracts.
 */

import type { PriorityLevel, SupportedLanguage } from './domain';

export type FollowUpTaskCategory =
  | 'insurance_renewal'
  | 'portfolio_review'
  | 'goal_review'
  | 'pending_documentation'
  | 'risk_assessment_review'
  | 'client_communication'
  | 'product_info_follow_up'
  | 'coverage_review'
  | 'other';

export const FOLLOW_UP_CATEGORY_LABELS: Record<FollowUpTaskCategory, string> = {
  insurance_renewal: 'Insurance renewal',
  portfolio_review: 'Portfolio review',
  goal_review: 'Financial goal review',
  pending_documentation: 'Pending documentation',
  risk_assessment_review: 'Risk assessment review',
  client_communication: 'Client communication',
  product_info_follow_up: 'Product information follow-up',
  coverage_review: 'Coverage review',
  other: 'Other',
};

export type CommunicationPreference =
  | 'Phone Call'
  | 'In-Person Meeting'
  | 'Email Draft'
  | 'Messaging Draft';

export type FollowUpTaskStatus = 'pending' | 'completed';

export interface TaskActivityEvent {
  id: string;
  action: 'created' | 'updated' | 'completed' | 'reopened';
  timestampIso: string;
  timestampLabel: string;
  note?: string;
}

export interface FollowUpTask {
  id: string;
  title: string;
  description: string;
  clientId: string;
  productId: string | null;
  category: FollowUpTaskCategory;
  /** Optional local ISO calendar date (YYYY-MM-DD). Missing yields Unscheduled unless critical. */
  dueDateIso: string | null;
  status: FollowUpTaskStatus;
  isCritical: boolean;
  criticalReason: string;
  /** Informational baseline priority; displayed priority is always computed dynamically. */
  calculatedPriority: PriorityLevel;
  communicationPreference: CommunicationPreference;
  preferredLanguage: SupportedLanguage;
  createdAtIso: string;
  updatedAtIso: string;
  completedAtIso: string | null;
  completionNotes: string;
  activityHistory: TaskActivityEvent[];
}

export interface FollowUpFormInput {
  title: string;
  description: string;
  clientId: string;
  productId: string | null;
  category: FollowUpTaskCategory;
  dueDateIso: string | null;
  communicationPreference: CommunicationPreference;
  isCritical: boolean;
  criticalReason: string;
}

export interface FollowUpService {
  listTasks: (options?: {
    delayMs?: number;
    simulateEmpty?: boolean;
    simulateError?: boolean;
    signal?: AbortSignal;
  }) => Promise<FollowUpTask[]>;
}
