/*
 * Domain interfaces prepared for future FastAPI REST integration.
 * Keep shapes generic and backend-agnostic until final API contracts are agreed.
 */

export type SafetyStatus = 'verified' | 'needs_review' | 'blocked';

export type PriorityLevel = 'high' | 'medium' | 'low';

export type SupportedLanguage = 'English' | 'Tamil' | 'Hindi' | 'Telugu' | 'Kannada';

export type FollowUpCategory =
  | 'insurance_renewal'
  | 'portfolio_review'
  | 'kyc_document'
  | 'client_query'
  | 'goal_check_in';

export type ActivityCategory =
  | 'query_answered'
  | 'document_uploaded'
  | 'renewal_flagged'
  | 'follow_up_completed'
  | 'safety_check';

export interface AgentProfile {
  id: string;
  name: string;
  initials: string;
  role: string;
  branch: string;
  email: string;
  supportedLanguages: SupportedLanguage[];
  isDemoUser: boolean;
}

export interface PortfolioAllocationItem {
  id: string;
  label: string;
  valueInr: number;
  sharePercent: number;
  clientCount: number;
  color: string;
}

export interface InteractionActivityPoint {
  month: string;
  clientQueries: number;
  safetyReviews: number;
}

export interface FollowUpItem {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  category: FollowUpCategory;
  dueDateIso: string;
  dueLabel: string;
  priority: PriorityLevel;
  preferredLanguage: SupportedLanguage;
  isInsuranceRenewal?: boolean;
}

export interface ClientActivityItem {
  id: string;
  clientId: string;
  clientName: string;
  summary: string;
  category: ActivityCategory;
  timestampLabel: string;
  language: SupportedLanguage;
  safetyStatus?: SafetyStatus;
}

export interface SafetyPreviewItem {
  id: string;
  title: string;
  clientName: string;
  status: SafetyStatus;
  reason: string;
  timestampLabel: string;
}

export interface SafetySummary {
  verifiedCount: number;
  needsReviewCount: number;
  blockedCount: number;
  recentEvents: SafetyPreviewItem[];
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestampLabel: string;
  category: 'safety' | 'renewal' | 'follow_up' | 'system';
  isRead: boolean;
  targetRoute: string;
}

export interface DashboardMetrics {
  totalPortfolioInr: number;
  portfolioPeriodNote: string;
  totalClients: number;
  activeClientsThisMonth: number;
  pendingFollowUps: number;
  upcomingInsuranceRenewals: number;
  safetyAlertsCount: number;
}

export interface DashboardOverview {
  isSynthetic: true;
  lastRefreshedIso: string;
  agent: AgentProfile;
  metrics: DashboardMetrics;
  allocations: PortfolioAllocationItem[];
  interactionTrend: InteractionActivityPoint[];
  upcomingFollowUps: FollowUpItem[];
  recentActivity: ClientActivityItem[];
  safetySummary: SafetySummary;
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export interface AsyncDataState<T> {
  status: AsyncStatus;
  data: T | null;
  error: string | null;
}

export interface ModulePlaceholderSpec {
  route: string;
  title: string;
  subtitle: string;
  plannedPhase: string;
  summary: string;
  plannedCapabilities: Array<{
    title: string;
    description: string;
  }>;
  backendDependencyNote: string;
}
