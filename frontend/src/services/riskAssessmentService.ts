import type {
  AssessedRiskLevel,
  RiskAssessmentResult,
  RiskQuestionnaireAnswers,
} from '../types/clients';

/*
 * Transparent, deterministic demonstration risk assessment service.
 * Separates Financial Risk Capacity from Behavioral Risk Tolerance.
 * Final classification is strictly capped at Risk Capacity so an aggressive
 * mindset cannot override low financial ability to absorb loss.
 *
 * NOTE: Prototype demonstration rules only — NOT a validated regulatory
 * suitability assessment. Replace with backend-approved engine in production.
 */

export interface RiskQuestionOption {
  value: 1 | 2 | 3;
  label: string;
  detail: string;
}

export interface RiskQuestionDef {
  key: keyof RiskQuestionnaireAnswers;
  group: 'capacity' | 'tolerance';
  prompt: string;
  options: RiskQuestionOption[];
}

export const RISK_QUESTIONNAIRE: RiskQuestionDef[] = [
  {
    key: 'investmentHorizon',
    group: 'capacity',
    prompt: '1. Primary investment horizon',
    options: [
      { value: 1, label: 'Under 3 years', detail: 'Limited time to recover from market drawdowns.' },
      { value: 2, label: '3 to 7 years', detail: 'Moderate runway across a partial market cycle.' },
      { value: 3, label: 'More than 7 years', detail: 'Extended horizon to absorb short-term volatility.' },
    ],
  },
  {
    key: 'incomeStability',
    group: 'capacity',
    prompt: '2. Income stability',
    options: [
      { value: 1, label: 'Variable / uncertain', detail: 'Irregular cash flows or recent career transition.' },
      { value: 2, label: 'Moderately stable', detail: 'Predictable base with cyclical variable pay.' },
      { value: 3, label: 'Highly stable', detail: 'Consistent salaried or diversified cash flows.' },
    ],
  },
  {
    key: 'financialObligations',
    group: 'capacity',
    prompt: '3. Existing financial obligations (EMIs, dependents)',
    options: [
      { value: 1, label: 'High commitments', detail: 'Fixed obligations take >45% of net income.' },
      { value: 2, label: 'Moderate commitments', detail: 'Fixed obligations take 25%–45% of net income.' },
      { value: 3, label: 'Low commitments', detail: 'Fixed obligations take <25% of net income.' },
    ],
  },
  {
    key: 'emergencySavings',
    group: 'capacity',
    prompt: '4. Emergency savings reserve',
    options: [
      { value: 1, label: 'Under 3 months', detail: 'Minimal cash cushion for unexpected expenses.' },
      { value: 2, label: '3 to 6 months', detail: 'Standard household liquidity buffer in place.' },
      { value: 3, label: 'More than 6 months', detail: 'Strong liquid reserve independent of investments.' },
    ],
  },
  {
    key: 'liquidityRequirements',
    group: 'capacity',
    prompt: '5. Near-term liquidity needs (next 24 months)',
    options: [
      { value: 1, label: 'High need', detail: 'Major planned payout likely within 2 years.' },
      { value: 2, label: 'Moderate need', detail: 'Partial withdrawal possible within 2 years.' },
      { value: 3, label: 'Low / no need', detail: 'Capital can remain invested without near-term draw.' },
    ],
  },
  {
    key: 'investmentExperience',
    group: 'tolerance',
    prompt: '6. Investment experience with market-linked products',
    options: [
      { value: 1, label: 'Limited / beginner', detail: 'Mostly FDs, PPF, or savings accounts so far.' },
      { value: 2, label: 'Intermediate', detail: 'Some experience with mutual funds or hybrid products.' },
      { value: 3, label: 'Experienced', detail: 'Invested through full market ups and downs.' },
    ],
  },
  {
    key: 'riskTolerance',
    group: 'tolerance',
    prompt: '7. Stated comfort with return fluctuations',
    options: [
      { value: 1, label: 'Prefer stability', detail: 'Prioritize capital protection over higher growth.' },
      { value: 2, label: 'Balanced comfort', detail: 'Accept moderate swings for steady long-term growth.' },
      { value: 3, label: 'Growth-oriented', detail: 'Comfortable with wide swings for long-term upside.' },
    ],
  },
  {
    key: 'lossWithstandAbility',
    group: 'tolerance',
    prompt: '8. Reaction to a temporary 20% portfolio decline',
    options: [
      { value: 1, label: 'Exit to protect capital', detail: 'Would feel uncomfortable holding through a drop.' },
      { value: 2, label: 'Pause and reassess', detail: 'Might hold existing units but pause new inflows.' },
      { value: 3, label: 'Stay invested / rebalance', detail: 'Would remain disciplined to the long-term plan.' },
    ],
  },
];

const LEVEL_RANK: Record<AssessedRiskLevel, number> = {
  Conservative: 1,
  Moderate: 2,
  Aggressive: 3,
};

/** Capacity max score is 15 (5 questions × 3). Min is 5. */
export function classifyCapacity(score: number): AssessedRiskLevel {
  if (score <= 8) return 'Conservative';
  if (score <= 12) return 'Moderate';
  return 'Aggressive';
}

/** Tolerance max score is 9 (3 questions × 3). Min is 3. */
export function classifyTolerance(score: number): AssessedRiskLevel {
  if (score <= 4) return 'Conservative';
  if (score <= 7) return 'Moderate';
  return 'Aggressive';
}

export function calculateRiskAssessment(
  answers: RiskQuestionnaireAnswers,
  referenceDate: Date = new Date(),
): RiskAssessmentResult {
  const capacityScore =
    answers.investmentHorizon +
    answers.incomeStability +
    answers.financialObligations +
    answers.emergencySavings +
    answers.liquidityRequirements;

  const toleranceScore =
    answers.investmentExperience +
    answers.riskTolerance +
    answers.lossWithstandAbility;

  const riskCapacity = classifyCapacity(capacityScore);
  const riskTolerance = classifyTolerance(toleranceScore);

  const wasCappedByCapacity = LEVEL_RANK[riskTolerance] > LEVEL_RANK[riskCapacity];
  const classification: AssessedRiskLevel = wasCappedByCapacity
    ? riskCapacity
    : riskTolerance;

  const explanation = wasCappedByCapacity
    ? `Risk tolerance scored ${riskTolerance} (${toleranceScore}/9), but financial risk capacity scored ${riskCapacity} (${capacityScore}/15). Final classification is capped at ${classification} so portfolio risk does not exceed assessed financial capacity.`
    : riskCapacity === riskTolerance
      ? `Both financial risk capacity (${capacityScore}/15) and risk tolerance (${toleranceScore}/9) align at ${classification}.`
      : `Financial risk capacity allows up to ${riskCapacity} (${capacityScore}/15), while stated risk tolerance is ${riskTolerance} (${toleranceScore}/9). Final classification follows the lower comfort level: ${classification}.`;

  return {
    classification,
    riskCapacity,
    riskTolerance,
    capacityScore,
    capacityMaxScore: 15,
    toleranceScore,
    toleranceMaxScore: 9,
    wasCappedByCapacity,
    explanation,
    assessedDateIso: referenceDate.toISOString().slice(0, 10),
    assessedDateLabel: referenceDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    answers: { ...answers },
    isPrototypeAssessment: true,
  };
}
