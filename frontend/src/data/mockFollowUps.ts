import type { FollowUpTask } from '../types/followUps';

/*
 * Single shared synthetic Follow-up task dataset reusing existing client IDs
 * (cl-101..cl-108) and product IDs (prod-mf-*, prod-life-*, prod-hlth-*).
 *
 * Strictly synthetic demonstration data — never stored in localStorage.
 */

function localIsoOffsetDays(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const INITIAL_FOLLOW_UP_TASKS: FollowUpTask[] = [
  {
    id: 'fu-01',
    title: 'Term life policy renewal review',
    description:
      'Review policy schedule, grace-period window, nominee details, and any rider exclusions before the upcoming renewal date.',
    clientId: 'cl-101',
    productId: 'prod-life-01',
    category: 'insurance_renewal',
    dueDateIso: localIsoOffsetDays(0), // Due today -> High
    status: 'pending',
    isCritical: true,
    criticalReason: 'Critical coverage issue: renewal window closing',
    calculatedPriority: 'high',
    communicationPreference: 'Phone Call',
    preferredLanguage: 'Tamil',
    createdAtIso: '2026-12-18T09:00:00.000Z',
    updatedAtIso: '2026-12-27T11:30:00.000Z',
    completedAtIso: null,
    completionNotes: '',
    activityHistory: [
      {
        id: 'ev-01-1',
        action: 'created',
        timestampIso: '2026-12-18T09:00:00.000Z',
        timestampLabel: '18 Dec 2026, 09:00 AM',
        note: 'Synthetic renewal reminder created.',
      },
    ],
  },
  {
    id: 'fu-02',
    title: 'Quarterly mutual fund allocation check-in',
    description:
      'Discuss portfolio drift versus long-term retirement horizon and review market-linked volatility expectations.',
    clientId: 'cl-102',
    productId: 'prod-mf-01',
    category: 'portfolio_review',
    dueDateIso: localIsoOffsetDays(2), // Due in 2 days -> High
    status: 'pending',
    isCritical: false,
    criticalReason: '',
    calculatedPriority: 'high',
    communicationPreference: 'In-Person Meeting',
    preferredLanguage: 'Hindi',
    createdAtIso: '2026-12-19T10:15:00.000Z',
    updatedAtIso: '2026-12-26T15:00:00.000Z',
    completedAtIso: null,
    completionNotes: '',
    activityHistory: [
      {
        id: 'ev-02-1',
        action: 'created',
        timestampIso: '2026-12-19T10:15:00.000Z',
        timestampLabel: '19 Dec 2026, 10:15 AM',
        note: 'Scheduled quarterly review check-in.',
      },
    ],
  },
  {
    id: 'fu-03',
    title: 'Health floater sum-insured comparison',
    description:
      'Compare base hospitalization cover, sub-limits, waiting periods, and exclusions with the client before renewal.',
    clientId: 'cl-103',
    productId: 'prod-hlth-01',
    category: 'coverage_review',
    dueDateIso: localIsoOffsetDays(5), // Due in 5 days -> Medium
    status: 'pending',
    isCritical: false,
    criticalReason: '',
    calculatedPriority: 'medium',
    communicationPreference: 'Messaging Draft',
    preferredLanguage: 'Tamil',
    createdAtIso: '2026-12-20T08:40:00.000Z',
    updatedAtIso: '2026-12-24T12:10:00.000Z',
    completedAtIso: null,
    completionNotes: '',
    activityHistory: [
      {
        id: 'ev-03-1',
        action: 'created',
        timestampIso: '2026-12-20T08:40:00.000Z',
        timestampLabel: '20 Dec 2026, 08:40 AM',
      },
    ],
  },
  {
    id: 'fu-04',
    title: 'Confirm updated nominee declaration details',
    description:
      'Collect client confirmation for nominee documentation checklist before updating records outside this demo.',
    clientId: 'cl-104',
    productId: null,
    category: 'pending_documentation',
    dueDateIso: localIsoOffsetDays(-2), // Overdue by 2 days -> High
    status: 'pending',
    isCritical: false,
    criticalReason: '',
    calculatedPriority: 'high',
    communicationPreference: 'Email Draft',
    preferredLanguage: 'English',
    createdAtIso: '2026-12-10T11:00:00.000Z',
    updatedAtIso: '2026-12-22T14:00:00.000Z',
    completedAtIso: null,
    completionNotes: '',
    activityHistory: [
      {
        id: 'ev-04-1',
        action: 'created',
        timestampIso: '2026-12-10T11:00:00.000Z',
        timestampLabel: '10 Dec 2026, 11:00 AM',
      },
    ],
  },
  {
    id: 'fu-05',
    title: 'Clarify retirement corpus horizon assumptions',
    description:
      'Review target retirement year and liquidity constraints before updating goal estimates.',
    clientId: 'cl-105',
    productId: 'prod-ret-01',
    category: 'goal_review',
    dueDateIso: null, // Unscheduled
    status: 'pending',
    isCritical: false,
    criticalReason: '',
    calculatedPriority: 'unscheduled',
    communicationPreference: 'Phone Call',
    preferredLanguage: 'English',
    createdAtIso: '2026-12-12T16:30:00.000Z',
    updatedAtIso: '2026-12-12T16:30:00.000Z',
    completedAtIso: null,
    completionNotes: '',
    activityHistory: [
      {
        id: 'ev-05-1',
        action: 'created',
        timestampIso: '2026-12-12T16:30:00.000Z',
        timestampLabel: '12 Dec 2026, 04:30 PM',
      },
    ],
  },
  {
    id: 'fu-06',
    title: 'Annual health cover summary shared',
    description:
      'Completed walkthrough of renewal terms, deductibles, and exclusions.',
    clientId: 'cl-108',
    productId: 'prod-hlth-02',
    category: 'insurance_renewal',
    dueDateIso: localIsoOffsetDays(-9),
    status: 'completed',
    isCritical: false,
    criticalReason: '',
    calculatedPriority: 'low',
    communicationPreference: 'Phone Call',
    preferredLanguage: 'Telugu',
    createdAtIso: '2026-12-01T10:00:00.000Z',
    updatedAtIso: '2026-12-20T17:20:00.000Z',
    completedAtIso: '2026-12-20T17:20:00.000Z',
    completionNotes: 'Shared synthetic summary checklist during demo review call.',
    activityHistory: [
      {
        id: 'ev-06-1',
        action: 'created',
        timestampIso: '2026-12-01T10:00:00.000Z',
        timestampLabel: '1 Dec 2026, 10:00 AM',
      },
      {
        id: 'ev-06-2',
        action: 'completed',
        timestampIso: '2026-12-20T17:20:00.000Z',
        timestampLabel: '20 Dec 2026, 05:20 PM',
        note: 'Shared synthetic summary checklist during demo review call.',
      },
    ],
  },
  {
    id: 'fu-07',
    title: 'Complete initial risk assessment questionnaire',
    description:
      'Client risk profile is currently Not assessed. Complete capacity and tolerance questionnaire before evaluating market-linked products.',
    clientId: 'cl-106',
    productId: null,
    category: 'risk_assessment_review',
    dueDateIso: localIsoOffsetDays(10), // Due in 10 days -> Low
    status: 'pending',
    isCritical: false,
    criticalReason: '',
    calculatedPriority: 'low',
    communicationPreference: 'In-Person Meeting',
    preferredLanguage: 'English',
    createdAtIso: '2026-12-21T09:30:00.000Z',
    updatedAtIso: '2026-12-21T09:30:00.000Z',
    completedAtIso: null,
    completionNotes: '',
    activityHistory: [
      {
        id: 'ev-07-1',
        action: 'created',
        timestampIso: '2026-12-21T09:30:00.000Z',
        timestampLabel: '21 Dec 2026, 09:30 AM',
      },
    ],
  },
  {
    id: 'fu-08',
    title: 'Share ELSS 3-year lock-in explainer',
    description:
      'Follow up on client tax-saving question by clarifying separate SIP installment lock-in dates and tax-regime dependence.',
    clientId: 'cl-107',
    productId: 'prod-mf-02',
    category: 'product_info_follow_up',
    dueDateIso: localIsoOffsetDays(6), // Due in 6 days -> Medium
    status: 'pending',
    isCritical: false,
    criticalReason: '',
    calculatedPriority: 'medium',
    communicationPreference: 'Email Draft',
    preferredLanguage: 'English',
    createdAtIso: '2026-12-23T14:15:00.000Z',
    updatedAtIso: '2026-12-23T14:15:00.000Z',
    completedAtIso: null,
    completionNotes: '',
    activityHistory: [
      {
        id: 'ev-08-1',
        action: 'created',
        timestampIso: '2026-12-23T14:15:00.000Z',
        timestampLabel: '23 Dec 2026, 02:15 PM',
      },
    ],
  },
];
