import type {
  AgentProfile,
  DashboardOverview,
  ModulePlaceholderSpec,
  NotificationItem,
} from '../types/domain';

/*
 * All records in this file are strictly synthetic demonstration data.
 * Do not treat these figures as live backend results, real client records,
 * or measured AI accuracy / safety evaluation scores.
 */

export const DEMO_AGENT: AgentProfile = {
  id: 'agent-demo-01',
  name: 'Devatharshini R.',
  initials: 'DR',
  role: 'Financial Advisory Associate (Demo)',
  organizationName: 'Kaveri Advisory Collective (Fictional Demo)',
  registrationDetails: 'DEMO-REG-2026-0041 (Illustrative — not a real license)',
  areasOfService: [
    'Retail financial literacy',
    'Term & health protection review',
    'Goal-based savings planning',
  ],
  associatedInstitutions: [
    {
      id: 'inst-01',
      name: 'SouthShore Asset Management (Fictional)',
      category: 'Mutual Funds',
      isSyntheticDemo: true,
    },
    {
      id: 'inst-02',
      name: 'Meridian Protection Life (Fictional)',
      category: 'Insurance',
      isSyntheticDemo: true,
    },
    {
      id: 'inst-03',
      name: 'Dakshin Retirement Trust (Fictional)',
      category: 'Retirement',
      isSyntheticDemo: true,
    },
  ],
  branch: 'Chennai · South Region',
  email: 'demo.agent@finassist-ai.local',
  preferredCommunicationLanguage: 'English',
  supportedLanguages: ['English', 'Tamil', 'Hindi'],
  isDemoUser: true,
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-01',
    title: 'Blocked response requires review',
    description:
      'Synthetic safety check flagged an unverified guaranteed-return claim for Karthik Subramanian.',
    timestampLabel: '18 min ago',
    category: 'safety',
    isRead: false,
    targetRoute: '/safety',
  },
  {
    id: 'notif-02',
    title: 'Term insurance renewal approaching',
    description:
      'Ananya Iyer (synthetic profile) has a policy renewal window opening in 6 days.',
    timestampLabel: '2 hrs ago',
    category: 'renewal',
    isRead: false,
    targetRoute: '/follow-ups',
  },
  {
    id: 'notif-03',
    title: 'Follow-up note drafted',
    description:
      'Demo multilingual follow-up checklist prepared in Tamil for Rajeshwari Menon.',
    timestampLabel: 'Yesterday',
    category: 'follow_up',
    isRead: true,
    targetRoute: '/follow-ups',
  },
  {
    id: 'notif-04',
    title: 'Demo workspace active',
    description:
      'Phase 1 runs with synthetic frontend data only. Backend FastAPI integration is pending.',
    timestampLabel: 'Today',
    category: 'system',
    isRead: true,
    targetRoute: '/knowledge',
  },
];

export const MOCK_DASHBOARD_DATA: DashboardOverview = {
  isSynthetic: true,
  lastRefreshedIso: new Date().toISOString(),
  agent: DEMO_AGENT,
  metrics: {
    totalPortfolioInr: 48250000, // ₹4,82,50,000 (₹4.83 Cr) across synthetic profiles
    portfolioPeriodNote: 'Aggregated across 24 synthetic client profiles',
    totalClients: 24,
    activeClientsThisMonth: 16,
    pendingFollowUps: 7,
    upcomingInsuranceRenewals: 4,
    safetyAlertsCount: 3,
  },
  allocations: [
    {
      id: 'alloc-equity',
      label: 'Equity Mutual Funds',
      valueInr: 18335000,
      sharePercent: 38,
      clientCount: 19,
      color: '#2855D9',
    },
    {
      id: 'alloc-debt',
      label: 'Debt & Fixed Income',
      valueInr: 12062500,
      sharePercent: 25,
      clientCount: 21,
      color: '#0D9488',
    },
    {
      id: 'alloc-nps',
      label: 'Retirement & NPS',
      valueInr: 8685000,
      sharePercent: 18,
      clientCount: 14,
      color: '#14234B',
    },
    {
      id: 'alloc-insurance',
      label: 'Protection & Endowment',
      valueInr: 5790000,
      sharePercent: 12,
      clientCount: 20,
      color: '#F4A340',
    },
    {
      id: 'alloc-liquid',
      label: 'Liquid Reserve',
      valueInr: 3377500,
      sharePercent: 7,
      clientCount: 18,
      color: '#94A3B8',
    },
  ],
  interactionTrend: [
    { month: 'Jul', clientQueries: 42, safetyReviews: 4 },
    { month: 'Aug', clientQueries: 51, safetyReviews: 6 },
    { month: 'Sep', clientQueries: 48, safetyReviews: 5 },
    { month: 'Oct', clientQueries: 63, safetyReviews: 7 },
    { month: 'Nov', clientQueries: 59, safetyReviews: 5 },
    { month: 'Dec', clientQueries: 71, safetyReviews: 8 },
  ],
  upcomingFollowUps: [
    {
      id: 'fu-01',
      clientId: 'cl-101',
      clientName: 'Ananya Iyer',
      title: 'Term life policy renewal review',
      category: 'insurance_renewal',
      dueDateIso: '2026-12-28',
      dueLabel: '28 Dec',
      priority: 'high',
      preferredLanguage: 'Tamil',
      isInsuranceRenewal: true,
      criticalReason: 'Critical coverage issue: renewal window closing',
    },
    {
      id: 'fu-02',
      clientId: 'cl-102',
      clientName: 'Vikram Deshmukh',
      title: 'Quarterly mutual fund allocation check-in',
      category: 'portfolio_review',
      dueDateIso: '2026-12-30',
      dueLabel: '30 Dec',
      priority: 'high',
      preferredLanguage: 'Hindi',
    },
    {
      id: 'fu-03',
      clientId: 'cl-103',
      clientName: 'Meenakshi Sundaram',
      title: 'Health floater sum-insured comparison',
      category: 'insurance_renewal',
      dueDateIso: '2027-01-02',
      dueLabel: '2 Jan',
      priority: 'medium',
      preferredLanguage: 'Tamil',
      isInsuranceRenewal: true,
    },
    {
      id: 'fu-04',
      clientId: 'cl-104',
      clientName: 'Rohan Kulkarni',
      title: 'Confirm updated nominee declaration details',
      category: 'kyc_document',
      dueDateIso: '2027-01-08',
      dueLabel: '8 Jan',
      priority: 'low',
      preferredLanguage: 'English',
    },
    {
      id: 'fu-05',
      clientId: 'cl-105',
      clientName: 'Lakshmi Narayanan',
      title: 'Clarify retirement corpus horizon assumptions',
      category: 'goal_check_in',
      dueLabel: 'No due date',
      priority: 'unscheduled',
      preferredLanguage: 'English',
    },
    {
      id: 'fu-06',
      clientId: 'cl-108',
      clientName: 'Sandeep Reddy',
      title: 'Annual health cover summary shared',
      category: 'insurance_renewal',
      dueDateIso: '2026-12-20',
      dueLabel: '20 Dec',
      priority: 'low',
      preferredLanguage: 'Telugu',
      isCompleted: true,
    },
  ],
  recentActivity: [
    {
      id: 'act-01',
      clientId: 'cl-106',
      clientName: 'Karthik Subramanian',
      summary: 'AI response blocked for unverified return guarantee wording',
      category: 'safety_check',
      timestampLabel: '18 min ago',
      language: 'English',
      safetyStatus: 'blocked',
    },
    {
      id: 'act-02',
      clientId: 'cl-101',
      clientName: 'Ananya Iyer',
      summary: 'Renewal comparison summary reviewed with Tamil notes',
      category: 'renewal_flagged',
      timestampLabel: '1 hr ago',
      language: 'Tamil',
      safetyStatus: 'needs_review',
    },
    {
      id: 'act-03',
      clientId: 'cl-107',
      clientName: 'Priya Nair',
      summary: 'ELSS tax-saving eligibility question answered with source check',
      category: 'query_answered',
      timestampLabel: '3 hrs ago',
      language: 'English',
      safetyStatus: 'verified',
    },
    {
      id: 'act-04',
      clientId: 'cl-102',
      clientName: 'Vikram Deshmukh',
      summary: 'Updated risk profile worksheet attached to client notes',
      category: 'document_uploaded',
      timestampLabel: 'Yesterday',
      language: 'Hindi',
      safetyStatus: 'verified',
    },
    {
      id: 'act-05',
      clientId: 'cl-108',
      clientName: 'Sandeep Reddy',
      summary: 'Completed annual health cover check-in call summary',
      category: 'follow_up_completed',
      timestampLabel: 'Yesterday',
      language: 'Telugu',
      safetyStatus: 'verified',
    },
  ],
  safetySummary: {
    verifiedCount: 18,
    needsReviewCount: 2,
    blockedCount: 1,
    recentEvents: [
      {
        id: 'safe-01',
        title: 'Guaranteed return phrasing blocked',
        clientName: 'Karthik Subramanian',
        status: 'blocked',
        reason: 'Policy rule prohibits assuring fixed returns on equity-linked products.',
        timestampLabel: '18 min ago',
      },
      {
        id: 'safe-02',
        title: 'Rider exclusion footnote missing',
        clientName: 'Ananya Iyer',
        status: 'needs_review',
        reason: 'Draft summary should cite waiting-period clause before agent sharing.',
        timestampLabel: '1 hr ago',
      },
      {
        id: 'safe-03',
        title: 'Section 80C lock-in summary verified',
        clientName: 'Priya Nair',
        status: 'verified',
        reason: 'Matched synthetic reference document on 3-year ELSS lock-in rule.',
        timestampLabel: '3 hrs ago',
      },
    ],
  },
};

export const MODULE_PLACEHOLDERS: Record<string, ModulePlaceholderSpec> = {
  clients: {
    route: '/clients',
    title: 'Client Management',
    subtitle: 'Synthetic client directory, portfolio snapshots, and language preferences.',
    plannedPhase: 'Phase 2 · Planned Module',
    summary:
      'This route reserves space for searchable client profiles, risk-horizon summaries, policy renewal timelines, and per-client conversation context.',
    plannedCapabilities: [
      {
        title: 'Client Directory & Filtering',
        description: 'Search by client name, preferred language, renewal window, or review status.',
      },
      {
        title: 'Portfolio & Policy Context',
        description: 'Consolidated INR holdings summary and upcoming insurance renewal dates.',
      },
      {
        title: 'Multilingual Profile Preferences',
        description: 'Store preferred response language for future Sarvam AI voice and text flows.',
      },
    ],
    backendDependencyNote:
      'Will connect to FastAPI client endpoints and SQLite records once backend contracts are finalized.',
  },
  assistant: {
    route: '/assistant',
    title: 'AI Assistant',
    subtitle: 'Multilingual agent workspace with citation-backed responses and voice input.',
    plannedPhase: 'Phase 2 · Planned Module',
    summary:
      'This route is reserved for the context-aware chat experience, Sarvam AI voice interaction controls, and inline Decision Passport citations.',
    plannedCapabilities: [
      {
        title: 'Context-Aware Conversations',
        description: 'Select a client profile to ground responses in verified documents and preferences.',
      },
      {
        title: 'Voice Input & Multilingual Output',
        description: 'Support regional language prompts via backend-proxied Sarvam AI services.',
      },
      {
        title: 'Explainable Verification Badges',
        description: 'Display whether each response is verified, flagged for review, or blocked before sharing.',
      },
    ],
    backendDependencyNote:
      'Gemini and Sarvam AI calls will run exclusively on the backend. No API keys are stored in the frontend.',
  },
  followUps: {
    route: '/follow-ups',
    title: 'Follow-ups',
    subtitle: 'Renewal reminders, scheduled check-ins, and multilingual client notes.',
    plannedPhase: 'Phase 2 · Planned Module',
    summary:
      'This route will manage agent follow-up queues, insurance renewal tracking, and draft reminders reviewed before sending.',
    plannedCapabilities: [
      {
        title: 'Renewal & Task Queue',
        description: 'Prioritize upcoming insurance renewals, KYC checks, and portfolio reviews.',
      },
      {
        title: 'Draft Reminder Composer',
        description: 'Prepare clear summaries in the client’s preferred language with agent approval.',
      },
      {
        title: 'Status Tracking',
        description: 'Move tasks between scheduled, awaiting client response, and completed states.',
      },
    ],
    backendDependencyNote:
      'Will persist task updates through agreed FastAPI endpoints once implemented by the backend track.',
  },
  safety: {
    route: '/safety',
    title: 'Safety Center',
    subtitle: 'Financial Safety Firewall logs, review queue, and Decision Passport inspection.',
    plannedPhase: 'Phase 2 · Planned Module',
    summary:
      'This route reserves space for inspecting verified, needs-review, and blocked AI decisions along with clear policy reasons.',
    plannedCapabilities: [
      {
        title: 'Decision Status Log',
        description: 'Filter synthetic and live firewall decisions by verified, needs-review, or blocked status.',
      },
      {
        title: 'Rule Trigger Explanations',
        description: 'Surface why a draft response was flagged, such as missing disclosures or unverified claims.',
      },
      {
        title: 'Agent Override Audit Trail',
        description: 'Track manual review actions and escalation notes with timestamps.',
      },
    ],
    backendDependencyNote:
      'Real safety verdicts and Decision Passport payloads will be provided by the AI engine and verification services.',
  },
  knowledge: {
    route: '/knowledge',
    title: 'Knowledge & Evaluation Center',
    subtitle: 'Reference document catalog and future AI evaluation results.',
    plannedPhase: 'Phase 3 · Planned Module',
    summary:
      'This route will present approved financial reference documents used for RAG alongside reproducible evaluation outputs from the evaluation/ workspace.',
    plannedCapabilities: [
      {
        title: 'Reference Document Index',
        description: 'Browse indexed regulatory circulars, product notes, and renewal checklists.',
      },
      {
        title: 'Evaluation Run Reports',
        description: 'Display real, externally produced benchmark artifacts without fabricated scores.',
      },
      {
        title: 'Multilingual Coverage Matrix',
        description: 'Track document availability and review status across supported Indian languages.',
      },
    ],
    backendDependencyNote:
      'ChromaDB document metadata and evaluation/ JSON reports will populate this view once wired to FastAPI.',
  },
};
