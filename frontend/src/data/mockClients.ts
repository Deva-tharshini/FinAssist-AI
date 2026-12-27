import { calculateRiskAssessment } from '../services/riskAssessmentService';
import type {
  ClientAllocationSlice,
  ClientRecord,
  InvestmentCategory,
} from '../types/clients';

/*
 * Seeded prototype risk assessments generated deterministically from the
 * 8-question model so every assessed profile carries transparent reasoning.
 */
const SEED_DATE = new Date('2026-12-15');

const SEED_ASSESSMENTS = {
  'cl-101': calculateRiskAssessment(
    {
      investmentHorizon: 3,
      incomeStability: 3,
      financialObligations: 2,
      emergencySavings: 2,
      liquidityRequirements: 2,
      investmentExperience: 2,
      riskTolerance: 2,
      lossWithstandAbility: 2,
    },
    SEED_DATE,
  ),
  'cl-102': calculateRiskAssessment(
    {
      investmentHorizon: 3,
      incomeStability: 3,
      financialObligations: 3,
      emergencySavings: 2,
      liquidityRequirements: 3,
      investmentExperience: 3,
      riskTolerance: 3,
      lossWithstandAbility: 3,
    },
    SEED_DATE,
  ),
  'cl-103': calculateRiskAssessment(
    {
      investmentHorizon: 2,
      incomeStability: 3,
      financialObligations: 2,
      emergencySavings: 2,
      liquidityRequirements: 1,
      investmentExperience: 1,
      riskTolerance: 1,
      lossWithstandAbility: 1,
    },
    SEED_DATE,
  ),
  'cl-104': calculateRiskAssessment(
    {
      investmentHorizon: 3,
      incomeStability: 3,
      financialObligations: 3,
      emergencySavings: 2,
      liquidityRequirements: 3,
      investmentExperience: 2,
      riskTolerance: 3,
      lossWithstandAbility: 3,
    },
    SEED_DATE,
  ),
  'cl-105': calculateRiskAssessment(
    {
      investmentHorizon: 3,
      incomeStability: 3,
      financialObligations: 2,
      emergencySavings: 2,
      liquidityRequirements: 2,
      investmentExperience: 2,
      riskTolerance: 2,
      lossWithstandAbility: 2,
    },
    SEED_DATE,
  ),
  'cl-107': calculateRiskAssessment(
    {
      investmentHorizon: 3,
      incomeStability: 2,
      financialObligations: 2,
      emergencySavings: 2,
      liquidityRequirements: 2,
      investmentExperience: 2,
      riskTolerance: 2,
      lossWithstandAbility: 2,
    },
    SEED_DATE,
  ),
  'cl-108': calculateRiskAssessment(
    {
      investmentHorizon: 2,
      incomeStability: 2,
      financialObligations: 1,
      emergencySavings: 1,
      liquidityRequirements: 2,
      investmentExperience: 2,
      riskTolerance: 2,
      lossWithstandAbility: 2,
    },
    SEED_DATE,
  ),
};

/*
 * Single shared synthetic client dataset for FinAssist AI.
 * Used consistently across Dashboard metrics, Client Directory,
 * Client Details, and AI Assistant context selection.
 *
 * Strictly synthetic demonstration data — do not persist to localStorage.
 */

export const CATEGORY_COLORS: Record<InvestmentCategory, string> = {
  'Equity Mutual Funds': '#2855D9',
  'Debt & Fixed Income': '#0D9488',
  'Retirement & NPS': '#14234B',
  'Protection & Endowment': '#F4A340',
  'Liquid Reserve': '#94A3B8',
};

export const INITIAL_CLIENTS: ClientRecord[] = [
  {
    id: 'cl-101',
    name: 'Ananya Iyer',
    initials: 'AI',
    age: 34,
    occupation: 'Software Architect',
    annualIncomeInr: 2400000,
    preferredLanguage: 'Tamil',
    riskProfile: 'Moderate',
    riskAssessment: SEED_ASSESSMENTS['cl-101'],
    investmentHorizon: 'Long term (7+ yrs)',
    nextReviewDateIso: '2026-12-28',
    nextReviewLabel: '28 Dec 2026',
    keyTopic: 'Term life renewal',
    activeThisMonth: true,
    goalSummaryNotes: ['Child education corpus', 'Emergency buffer'],
    investments: [
      {
        id: 'inv-101-1',
        name: 'Index Large Cap Fund',
        type: 'Equity Mutual Funds',
        investedAmountInr: 1850000,
        currentValueInr: 2420000,
      },
      {
        id: 'inv-101-2',
        name: 'Corporate Bond Debt Fund',
        type: 'Debt & Fixed Income',
        investedAmountInr: 1100000,
        currentValueInr: 1280000,
      },
      {
        id: 'inv-101-3',
        name: 'NPS Tier I',
        type: 'Retirement & NPS',
        investedAmountInr: 680000,
        currentValueInr: 820000,
      },
      {
        id: 'inv-101-4',
        name: 'Overnight Liquid Reserve',
        type: 'Liquid Reserve',
        investedAmountInr: 450000,
        currentValueInr: 480000,
      },
    ],
    insurancePolicies: [
      {
        id: 'pol-101-1',
        policyType: 'Term Life Insurance',
        insurerLabel: 'Synthetic Life Shield Plan',
        coverageAmountInr: 15000000,
        annualPremiumInr: 24500,
        renewalDateIso: '2026-12-28',
        renewalDateLabel: '28 Dec 2026',
      },
      {
        id: 'pol-101-2',
        policyType: 'Family Health Floater',
        insurerLabel: 'Synthetic Care Plus Plan',
        coverageAmountInr: 1500000,
        annualPremiumInr: 29800,
        renewalDateIso: '2027-04-15',
        renewalDateLabel: '15 Apr 2027',
      },
    ],
    goals: [
      {
        id: 'goal-101-1',
        name: 'Child Higher Education',
        targetAmountInr: 4000000,
        currentAmountInr: 1850000,
        targetDateIso: '2035-06-01',
        targetDateLabel: 'Jun 2035',
      },
      {
        id: 'goal-101-2',
        name: 'Emergency Reserve (9 months)',
        targetAmountInr: 900000,
        currentAmountInr: 720000,
        targetDateIso: '2027-08-01',
        targetDateLabel: 'Aug 2027',
      },
    ],
  },
  {
    id: 'cl-102',
    name: 'Vikram Deshmukh',
    initials: 'VD',
    age: 41,
    occupation: 'Manufacturing Operations Lead',
    annualIncomeInr: 3200000,
    preferredLanguage: 'Hindi',
    riskProfile: 'Aggressive',
    riskAssessment: SEED_ASSESSMENTS['cl-102'],
    investmentHorizon: 'Long term (7+ yrs)',
    nextReviewDateIso: '2026-12-29',
    nextReviewLabel: '29 Dec 2026',
    keyTopic: 'Portfolio rebalancing',
    activeThisMonth: true,
    goalSummaryNotes: ['Retirement independence', 'Property down payment'],
    investments: [
      {
        id: 'inv-102-1',
        name: 'Flexi Cap Equity Fund',
        type: 'Equity Mutual Funds',
        investedAmountInr: 3900000,
        currentValueInr: 4950000,
      },
      {
        id: 'inv-102-2',
        name: 'Short Duration Debt Fund',
        type: 'Debt & Fixed Income',
        investedAmountInr: 1400000,
        currentValueInr: 1620000,
      },
      {
        id: 'inv-102-3',
        name: 'NPS Tier I',
        type: 'Retirement & NPS',
        investedAmountInr: 1120000,
        currentValueInr: 1380000,
      },
      {
        id: 'inv-102-4',
        name: 'Endowment Savings Policy',
        type: 'Protection & Endowment',
        investedAmountInr: 750000,
        currentValueInr: 900000,
      },
    ],
    insurancePolicies: [
      {
        id: 'pol-102-1',
        policyType: 'Term Life Insurance',
        insurerLabel: 'Synthetic Secure Term Plan',
        coverageAmountInr: 20000000,
        annualPremiumInr: 38200,
        renewalDateIso: '2027-03-18',
        renewalDateLabel: '18 Mar 2027',
      },
    ],
    goals: [
      {
        id: 'goal-102-1',
        name: 'Retirement Corpus (Age 58)',
        targetAmountInr: 35000000,
        currentAmountInr: 8850000,
        targetDateIso: '2043-12-01',
        targetDateLabel: 'Dec 2043',
      },
      {
        id: 'goal-102-2',
        name: 'Home Upgrade Down Payment',
        targetAmountInr: 3500000,
        currentAmountInr: 2100000,
        targetDateIso: '2028-11-01',
        targetDateLabel: 'Nov 2028',
      },
    ],
  },
  {
    id: 'cl-103',
    name: 'Meenakshi Sundaram',
    initials: 'MS',
    age: 52,
    occupation: 'College Professor',
    annualIncomeInr: 1850000,
    preferredLanguage: 'Tamil',
    riskProfile: 'Conservative',
    riskAssessment: SEED_ASSESSMENTS['cl-103'],
    investmentHorizon: 'Medium term (3–7 yrs)',
    nextReviewDateIso: '2026-12-30',
    nextReviewLabel: '30 Dec 2026',
    keyTopic: 'Health insurance waiting period',
    activeThisMonth: true,
    goalSummaryNotes: ['Medical contingency', 'Steady retirement income'],
    investments: [
      {
        id: 'inv-103-1',
        name: 'Fixed Deposits & PPF Ladder',
        type: 'Debt & Fixed Income',
        investedAmountInr: 2800000,
        currentValueInr: 3450000,
      },
      {
        id: 'inv-103-2',
        name: 'Senior Focused Hybrid Fund',
        type: 'Equity Mutual Funds',
        investedAmountInr: 950000,
        currentValueInr: 1180000,
      },
      {
        id: 'inv-103-3',
        name: 'Guaranteed Endowment Plan',
        type: 'Protection & Endowment',
        investedAmountInr: 980000,
        currentValueInr: 1120000,
      },
      {
        id: 'inv-103-4',
        name: 'Emergency Liquid Fund',
        type: 'Liquid Reserve',
        investedAmountInr: 500000,
        currentValueInr: 550000,
      },
    ],
    insurancePolicies: [
      {
        id: 'pol-103-1',
        policyType: 'Health Floater Plan',
        insurerLabel: 'Synthetic Family Shield Health',
        coverageAmountInr: 1000000,
        annualPremiumInr: 41500,
        renewalDateIso: '2026-12-30',
        renewalDateLabel: '30 Dec 2026',
      },
    ],
    goals: [
      {
        id: 'goal-103-1',
        name: 'Medical Contingency Buffer',
        targetAmountInr: 1500000,
        currentAmountInr: 1080000,
        targetDateIso: '2027-12-01',
        targetDateLabel: 'Dec 2027',
      },
      {
        id: 'goal-103-2',
        name: 'Post-Retirement Income Fund',
        targetAmountInr: 12000000,
        currentAmountInr: 5220000,
        targetDateIso: '2034-06-01',
        targetDateLabel: 'Jun 2034',
      },
    ],
  },
  {
    id: 'cl-104',
    name: 'Rohan Kulkarni',
    initials: 'RK',
    age: 29,
    occupation: 'Product Manager',
    annualIncomeInr: 2100000,
    preferredLanguage: 'English',
    riskProfile: 'Aggressive',
    riskAssessment: SEED_ASSESSMENTS['cl-104'],
    investmentHorizon: 'Long term (7+ yrs)',
    nextReviewDateIso: '2027-01-02',
    nextReviewLabel: '2 Jan 2027',
    keyTopic: 'Nominee declaration update',
    activeThisMonth: true,
    goalSummaryNotes: ['Home purchase corpus', 'Wealth compounding'],
    investments: [
      {
        id: 'inv-104-1',
        name: 'Mid Cap Growth Fund',
        type: 'Equity Mutual Funds',
        investedAmountInr: 1500000,
        currentValueInr: 2050000,
      },
      {
        id: 'inv-104-2',
        name: 'ELSS Tax Saver Fund',
        type: 'Equity Mutual Funds',
        investedAmountInr: 620000,
        currentValueInr: 810000,
      },
      {
        id: 'inv-104-3',
        name: 'Liquid Savings Fund',
        type: 'Liquid Reserve',
        investedAmountInr: 360000,
        currentValueInr: 390000,
      },
    ],
    insurancePolicies: [
      {
        id: 'pol-104-1',
        policyType: 'Term Life Insurance',
        insurerLabel: 'Synthetic Essential Term',
        coverageAmountInr: 10000000,
        annualPremiumInr: 15600,
        renewalDateIso: '2027-06-22',
        renewalDateLabel: '22 Jun 2027',
      },
    ],
    goals: [
      {
        id: 'goal-104-1',
        name: 'Apartment Down Payment',
        targetAmountInr: 3000000,
        currentAmountInr: 1450000,
        targetDateIso: '2029-05-01',
        targetDateLabel: 'May 2029',
      },
    ],
  },
  {
    id: 'cl-105',
    name: 'Lakshmi Narayanan',
    initials: 'LN',
    age: 47,
    occupation: 'Chartered Accountant',
    annualIncomeInr: 3800000,
    preferredLanguage: 'English',
    riskProfile: 'Moderate',
    riskAssessment: SEED_ASSESSMENTS['cl-105'],
    investmentHorizon: 'Long term (7+ yrs)',
    nextReviewDateIso: '2027-01-04',
    nextReviewLabel: '4 Jan 2027',
    keyTopic: 'Retirement horizon review',
    activeThisMonth: true,
    goalSummaryNotes: ['Retirement corpus', 'International tuition reserve'],
    investments: [
      {
        id: 'inv-105-1',
        name: 'Balanced Advantage Fund',
        type: 'Equity Mutual Funds',
        investedAmountInr: 3400000,
        currentValueInr: 4250000,
      },
      {
        id: 'inv-105-2',
        name: 'Gilt & Treasury Debt Fund',
        type: 'Debt & Fixed Income',
        investedAmountInr: 2300000,
        currentValueInr: 2680000,
      },
      {
        id: 'inv-105-3',
        name: 'NPS Tier I & II',
        type: 'Retirement & NPS',
        investedAmountInr: 2450000,
        currentValueInr: 3020000,
      },
      {
        id: 'inv-105-4',
        name: 'Whole Life Protection Plan',
        type: 'Protection & Endowment',
        investedAmountInr: 1200000,
        currentValueInr: 1450000,
      },
    ],
    insurancePolicies: [
      {
        id: 'pol-105-1',
        policyType: 'Term Life Insurance',
        insurerLabel: 'Synthetic Premier Life Cover',
        coverageAmountInr: 25000000,
        annualPremiumInr: 52000,
        renewalDateIso: '2027-02-14',
        renewalDateLabel: '14 Feb 2027',
      },
      {
        id: 'pol-105-2',
        policyType: 'Super Top-Up Health Plan',
        insurerLabel: 'Synthetic Health Guard',
        coverageAmountInr: 2500000,
        annualPremiumInr: 18400,
        renewalDateIso: '2027-01-12',
        renewalDateLabel: '12 Jan 2027',
      },
    ],
    goals: [
      {
        id: 'goal-105-1',
        name: 'Retirement Independence',
        targetAmountInr: 45000000,
        currentAmountInr: 11400000,
        targetDateIso: '2039-03-01',
        targetDateLabel: 'Mar 2039',
      },
    ],
  },
  {
    id: 'cl-106',
    name: 'Karthik Subramanian',
    initials: 'KS',
    age: 38,
    occupation: 'Civil Contractor',
    annualIncomeInr: 2600000,
    preferredLanguage: 'English',
    riskProfile: 'Not assessed',
    investmentHorizon: 'Medium term (3–7 yrs)',
    nextReviewDateIso: '2027-01-08',
    nextReviewLabel: '8 Jan 2027',
    keyTopic: 'Return-expectation alignment',
    activeThisMonth: false,
    goalSummaryNotes: ['Working capital cushion', 'Debt-free home'],
    investments: [
      {
        id: 'inv-106-1',
        name: 'Large & Mid Cap Fund',
        type: 'Equity Mutual Funds',
        investedAmountInr: 1100000,
        currentValueInr: 1420000,
      },
      {
        id: 'inv-106-2',
        name: 'Banking & PSU Debt Fund',
        type: 'Debt & Fixed Income',
        investedAmountInr: 1450000,
        currentValueInr: 1680000,
      },
      {
        id: 'inv-106-3',
        name: 'Liquid Working Reserve',
        type: 'Liquid Reserve',
        investedAmountInr: 720000,
        currentValueInr: 780000,
      },
    ],
    insurancePolicies: [
      {
        id: 'pol-106-1',
        policyType: 'Term Life Insurance',
        insurerLabel: 'Synthetic Family Term',
        coverageAmountInr: 15000000,
        annualPremiumInr: 28900,
        renewalDateIso: '2027-05-05',
        renewalDateLabel: '5 May 2027',
      },
    ],
    goals: [
      {
        id: 'goal-106-1',
        name: 'Business Liquidity Reserve',
        targetAmountInr: 2000000,
        currentAmountInr: 1180000,
        targetDateIso: '2027-12-01',
        targetDateLabel: 'Dec 2027',
      },
    ],
  },
  {
    id: 'cl-107',
    name: 'Priya Nair',
    initials: 'PN',
    age: 31,
    occupation: 'Biotech Research Analyst',
    annualIncomeInr: 1650000,
    preferredLanguage: 'English',
    riskProfile: 'Moderate',
    riskAssessment: SEED_ASSESSMENTS['cl-107'],
    investmentHorizon: 'Long term (7+ yrs)',
    nextReviewDateIso: '2027-01-11',
    nextReviewLabel: '11 Jan 2027',
    keyTopic: 'ELSS 3-year lock-in',
    activeThisMonth: true,
    goalSummaryNotes: ['Section 80C tax planning', 'Emergency corpus'],
    investments: [
      {
        id: 'inv-107-1',
        name: 'ELSS Tax Saver Fund',
        type: 'Equity Mutual Funds',
        investedAmountInr: 720000,
        currentValueInr: 960000,
      },
      {
        id: 'inv-107-2',
        name: 'PPF Long-Term Account',
        type: 'Debt & Fixed Income',
        investedAmountInr: 580000,
        currentValueInr: 690000,
      },
      {
        id: 'inv-107-3',
        name: 'NPS Tier I',
        type: 'Retirement & NPS',
        investedAmountInr: 410000,
        currentValueInr: 490000,
      },
      {
        id: 'inv-107-4',
        name: 'Money Market Reserve',
        type: 'Liquid Reserve',
        investedAmountInr: 240000,
        currentValueInr: 260000,
      },
    ],
    insurancePolicies: [
      {
        id: 'pol-107-1',
        policyType: 'Individual Health Insurance',
        insurerLabel: 'Synthetic Care Shield',
        coverageAmountInr: 1000000,
        annualPremiumInr: 14200,
        renewalDateIso: '2027-07-19',
        renewalDateLabel: '19 Jul 2027',
      },
    ],
    goals: [
      {
        id: 'goal-107-1',
        name: 'Emergency Fund (6 months)',
        targetAmountInr: 600000,
        currentAmountInr: 420000,
        targetDateIso: '2027-09-01',
        targetDateLabel: 'Sep 2027',
      },
      {
        id: 'goal-107-2',
        name: 'Long-Term Wealth Goal',
        targetAmountInr: 15000000,
        currentAmountInr: 1980000,
        targetDateIso: '2045-01-01',
        targetDateLabel: 'Jan 2045',
      },
    ],
  },
  {
    id: 'cl-108',
    name: 'Sandeep Reddy',
    initials: 'SR',
    age: 36,
    occupation: 'Supply Chain Manager',
    annualIncomeInr: 2250000,
    preferredLanguage: 'Telugu',
    riskProfile: 'Conservative',
    riskAssessment: SEED_ASSESSMENTS['cl-108'],
    investmentHorizon: 'Medium term (3–7 yrs)',
    nextReviewDateIso: '2027-01-16',
    nextReviewLabel: '16 Jan 2027',
    keyTopic: 'Family health cover check-in',
    activeThisMonth: false,
    goalSummaryNotes: ['Parents health protection', 'Short-term car replacement'],
    investments: [
      {
        id: 'inv-108-1',
        name: 'Arbitrage & Ultra-Short Debt',
        type: 'Debt & Fixed Income',
        investedAmountInr: 1200000,
        currentValueInr: 1380000,
      },
      {
        id: 'inv-108-2',
        name: 'Guaranteed Return Endowment',
        type: 'Protection & Endowment',
        investedAmountInr: 860000,
        currentValueInr: 970000,
      },
      {
        id: 'inv-108-3',
        name: 'Conservative Hybrid Fund',
        type: 'Equity Mutual Funds',
        investedAmountInr: 540000,
        currentValueInr: 630000,
      },
      {
        id: 'inv-108-4',
        name: 'Liquid Contingency Reserve',
        type: 'Liquid Reserve',
        investedAmountInr: 390000,
        currentValueInr: 420000,
      },
    ],
    insurancePolicies: [
      {
        id: 'pol-108-1',
        policyType: 'Family Health Floater',
        insurerLabel: 'Synthetic Health Assist',
        coverageAmountInr: 1500000,
        annualPremiumInr: 33400,
        renewalDateIso: '2027-01-20',
        renewalDateLabel: '20 Jan 2027',
      },
      {
        id: 'pol-108-2',
        policyType: 'Parents Senior Health Cover',
        insurerLabel: 'Synthetic Senior Care Plan',
        coverageAmountInr: 500000,
        annualPremiumInr: 46800,
        renewalDateIso: '2027-09-10',
        renewalDateLabel: '10 Sep 2027',
      },
    ],
    goals: [
      {
        id: 'goal-108-1',
        name: 'Vehicle Upgrade Fund',
        targetAmountInr: 1200000,
        currentAmountInr: 680000,
        targetDateIso: '2028-04-01',
        targetDateLabel: 'Apr 2028',
      },
    ],
  },
];

export function computeClientInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getClientPortfolioValue(client: ClientRecord): number {
  return client.investments.reduce((sum, item) => sum + item.currentValueInr, 0);
}

export function getClientInvestedValue(client: ClientRecord): number {
  return client.investments.reduce((sum, item) => sum + item.investedAmountInr, 0);
}

export function getClientAllocationBreakdown(
  client: ClientRecord,
): ClientAllocationSlice[] {
  const total = getClientPortfolioValue(client);
  if (total <= 0) return [];

  const totalsByCategory = new Map<InvestmentCategory, number>();
  for (const inv of client.investments) {
    totalsByCategory.set(
      inv.type,
      (totalsByCategory.get(inv.type) ?? 0) + inv.currentValueInr,
    );
  }

  return Array.from(totalsByCategory.entries())
    .map(([label, valueInr]) => ({
      label,
      valueInr,
      sharePercent: Math.round((valueInr / total) * 100),
      color: CATEGORY_COLORS[label],
    }))
    .sort((a, b) => b.valueInr - a.valueInr);
}

export function getTotalPortfolioAcrossClients(clients: ClientRecord[]): number {
  return clients.reduce((sum, client) => sum + getClientPortfolioValue(client), 0);
}

export function countUpcomingRenewalsAcrossClients(
  clients: ClientRecord[],
  withinDays = 30,
  referenceDate = new Date('2026-12-27'),
): number {
  const cutoffMs = referenceDate.getTime() + withinDays * 24 * 60 * 60 * 1000;
  let count = 0;

  for (const client of clients) {
    for (const policy of client.insurancePolicies) {
      const renewalMs = new Date(policy.renewalDateIso).getTime();
      if (!Number.isNaN(renewalMs) && renewalMs >= referenceDate.getTime() && renewalMs <= cutoffMs) {
        count += 1;
      }
    }
  }

  return count;
}
