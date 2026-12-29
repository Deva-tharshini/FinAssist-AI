import { CalendarClock, Info, Pencil, Plus, ShieldAlert, Target, Wallet } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  getClientAllocationBreakdown,
  getClientInvestedValue,
  getClientPortfolioValue,
} from '../../data/mockClients';
import type { RankedFollowUpTask } from '../../services/taskPriorityService';
import type { ClientGoal, ClientRecord } from '../../types/clients';
import { FOLLOW_UP_CATEGORY_LABELS } from '../../types/followUps';
import { formatINR, formatINRCompact } from '../../utils/formatters';
import { calculateGoalMetrics } from '../../utils/goalCalculations';
import { Button } from '../Button';
import { StatusBadge } from '../StatusBadge';
import { RiskBadge } from './RiskBadge';

interface TooltipEntry {
  payload?: {
    label?: string;
    valueInr?: number;
    sharePercent?: number;
  };
}

function AllocationTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  if (!item?.label) return null;

  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__label">{item.label}</p>
      <div className="chart-tooltip__row tabular-nums">
        <span>Value</span>
        <strong>{formatINRCompact(item.valueInr ?? 0)}</strong>
      </div>
      <div className="chart-tooltip__row tabular-nums">
        <span>Share</span>
        <strong>{item.sharePercent}%</strong>
      </div>
    </div>
  );
}

export function ClientOverviewSection({
  client,
  tasks,
  onOpenAssessment,
}: {
  client: ClientRecord;
  tasks: RankedFollowUpTask[];
  onOpenAssessment: () => void;
}) {
  const portfolioTotal = getClientPortfolioValue(client);
  const investedTotal = getClientInvestedValue(client);
  const diff = portfolioTotal - investedTotal;
  const assessment = client.riskAssessment;

  return (
    <div className="detail-section-grid">
      <section className="card detail-card" aria-labelledby="client-profile-info">
        <div className="detail-card__header">
          <h3 id="client-profile-info" className="card__title">
            Basic Information
          </h3>
        </div>
        <dl className="info-dl">
          <div className="info-dl__row">
            <dt>Client ID</dt>
            <dd className="tabular-nums">{client.id.toUpperCase()}</dd>
          </div>
          <div className="info-dl__row">
            <dt>Age</dt>
            <dd className="tabular-nums">{client.age} years</dd>
          </div>
          <div className="info-dl__row">
            <dt>Occupation</dt>
            <dd>{client.occupation}</dd>
          </div>
          <div className="info-dl__row">
            <dt>Annual Income</dt>
            <dd className="tabular-nums">{formatINR(client.annualIncomeInr)}</dd>
          </div>
          <div className="info-dl__row">
            <dt>Preferred Language</dt>
            <dd>{client.preferredLanguage}</dd>
          </div>
          <div className="info-dl__row">
            <dt>Risk Profile</dt>
            <dd>
              <RiskBadge profile={client.riskProfile} />
            </dd>
          </div>
          <div className="info-dl__row">
            <dt>Investment Horizon</dt>
            <dd>{client.investmentHorizon}</dd>
          </div>
          <div className="info-dl__row">
            <dt>Next Scheduled Review</dt>
            <dd className="tabular-nums">{client.nextReviewLabel}</dd>
          </div>
        </dl>
      </section>

      <div className="detail-col">
        <section className="card detail-card" aria-labelledby="client-summary-stats">
          <div className="detail-card__header">
            <h3 id="client-summary-stats" className="card__title">
              Portfolio Snapshot (Synthetic)
            </h3>
          </div>
          <div className="detail-kpi-strip">
            <div className="detail-kpi">
              <span className="detail-kpi__label">Total Portfolio Value</span>
              <span className="detail-kpi__value tabular-nums">
                {formatINR(portfolioTotal)}
              </span>
              <span className="detail-kpi__sub tabular-nums">
                {portfolioTotal > 0
                  ? `${diff >= 0 ? '+' : ''}${formatINRCompact(diff)} unrealized vs. invested`
                  : 'No holdings added yet'}
              </span>
            </div>
            <div className="detail-kpi">
              <span className="detail-kpi__label">Active Policies</span>
              <span className="detail-kpi__value tabular-nums">
                {client.insurancePolicies.length}
              </span>
              <span className="detail-kpi__sub">
                {client.goals.length} tracked goal{client.goals.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>
        </section>

        <section className="card detail-card" aria-labelledby="client-risk-heading">
          <div className="detail-card__header">
            <div>
              <h3 id="client-risk-heading" className="card__title">
                Risk Assessment (Prototype)
              </h3>
              <p className="card__subtitle">
                {assessment
                  ? `Assessed ${assessment.assessedDateLabel} · Capacity-capped scoring`
                  : 'Not assessed yet — run the 8-question prototype questionnaire'}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={onOpenAssessment}>
              {assessment ? 'Reassess' : 'Assess Risk Profile'}
            </Button>
          </div>

          {assessment ? (
            <div className="risk-summary-block">
              <div className="risk-summary-grid">
                <div className="risk-summary-item">
                  <span className="risk-summary-item__label">Final Result</span>
                  <RiskBadge profile={assessment.classification} />
                </div>
                <div className="risk-summary-item">
                  <span className="risk-summary-item__label">Risk Capacity</span>
                  <div className="risk-summary-item__val">
                    <RiskBadge profile={assessment.riskCapacity} />
                    <span className="tabular-nums risk-pts">
                      {assessment.capacityScore}/{assessment.capacityMaxScore}
                    </span>
                  </div>
                </div>
                <div className="risk-summary-item">
                  <span className="risk-summary-item__label">Risk Tolerance</span>
                  <div className="risk-summary-item__val">
                    <RiskBadge profile={assessment.riskTolerance} />
                    <span className="tabular-nums risk-pts">
                      {assessment.toleranceScore}/{assessment.toleranceMaxScore}
                    </span>
                  </div>
                </div>
              </div>
              <p className="risk-summary-explanation">{assessment.explanation}</p>
            </div>
          ) : (
            <p className="empty-inline-note">
              Risk profile is currently <strong>Not assessed</strong>. Classification is
              never inferred automatically from age or income alone.
            </p>
          )}
        </section>

        <section className="card detail-card" aria-labelledby="client-tasks-heading">
          <div className="detail-card__header">
            <h3 id="client-tasks-heading" className="card__title">
              Upcoming Financial Tasks
            </h3>
          </div>
          {tasks.length === 0 ? (
            <p className="empty-inline-note">
              No pending tasks linked to this client in the current demo dataset.
            </p>
          ) : (
            <ul className="item-list">
              {tasks.map((task) => (
                <li key={task.id} className="item-row">
                  <div className="item-row__main">
                    <span
                      className={`icon-box icon-box--sm ${
                        task.category === 'insurance_renewal' ||
                        task.category === 'coverage_review'
                          ? 'icon-box--amber'
                          : 'icon-box--teal'
                      }`}
                      aria-hidden="true"
                    >
                      {task.category === 'insurance_renewal' ||
                      task.category === 'coverage_review' ? (
                        <ShieldAlert size={15} strokeWidth={1.85} />
                      ) : (
                        <CalendarClock size={15} strokeWidth={1.85} />
                      )}
                    </span>
                    <div className="item-row__content">
                      <p className="item-row__title">{task.title}</p>
                      <p className="item-row__subtitle">
                        {FOLLOW_UP_CATEGORY_LABELS[task.category]} ·{' '}
                        {task.computed.reason}
                      </p>
                    </div>
                  </div>
                  <div className="item-row__aside">
                    <span className="item-row__due tabular-nums">
                      {task.computed.dueLabel}
                    </span>
                    <StatusBadge
                      variant={task.computed.priority}
                      label={task.computed.label}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export function ClientInvestmentsSection({ client }: { client: ClientRecord }) {
  const allocations = getClientAllocationBreakdown(client);
  const totalCurrent = getClientPortfolioValue(client);
  const totalInvested = getClientInvestedValue(client);

  if (client.investments.length === 0) {
    return (
      <section className="card detail-empty-card">
        <span className="icon-box icon-box--navy" aria-hidden="true">
          <Wallet size={20} strokeWidth={1.85} />
        </span>
        <h3 className="card__title">No synthetic investments recorded</h3>
        <p className="empty-inline-note">
          This newly added client profile has no investment holdings yet. Portfolio totals
          update automatically once holdings are connected from the backend.
        </p>
      </section>
    );
  }

  return (
    <div className="detail-stack">
      <section className="card detail-card" aria-labelledby="client-alloc-heading">
        <div className="detail-card__header">
          <div>
            <h3 id="client-alloc-heading" className="card__title">
              Portfolio Allocation
            </h3>
            <p className="card__subtitle">
              Synthetic distribution across asset categories (INR)
            </p>
          </div>
          <span className="tabular-nums detail-total-pill">
            Total: {formatINR(totalCurrent)}
          </span>
        </div>

        <div className="chart-layout">
          <div className="chart-canvas-wrap">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
              <PieChart>
                <Pie
                  data={allocations}
                  dataKey="valueInr"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={2}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                >
                  {allocations.map((slice) => (
                    <Cell key={slice.label} fill={slice.color} />
                  ))}
                </Pie>
                <Tooltip content={<AllocationTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="chart-donut-center">
              <span className="chart-donut-center__label">Current</span>
              <span className="chart-donut-center__value tabular-nums">
                {formatINRCompact(totalCurrent)}
              </span>
            </div>
          </div>

          <div className="allocation-legend">
            {allocations.map((slice) => (
              <div key={slice.label} className="allocation-row">
                <div className="allocation-row__top">
                  <span className="allocation-row__name">
                    <span
                      className="allocation-row__dot"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                    <span>{slice.label}</span>
                  </span>
                  <span className="allocation-row__figures tabular-nums">
                    <span className="allocation-row__amount">
                      {formatINRCompact(slice.valueInr)}
                    </span>
                    <span className="allocation-row__pct">{slice.sharePercent}%</span>
                  </span>
                </div>
                <div className="allocation-row__track" aria-hidden="true">
                  <div
                    className="allocation-row__fill"
                    style={{
                      width: `${slice.sharePercent}%`,
                      backgroundColor: slice.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card detail-card" aria-labelledby="client-holdings-heading">
        <div className="detail-card__header">
          <h3 id="client-holdings-heading" className="card__title">
            Holdings Breakdown (Synthetic)
          </h3>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Holding</th>
                <th>Investment Type</th>
                <th className="text-right">Invested Amount</th>
                <th className="text-right">Current Value</th>
                <th className="text-right">Allocation</th>
              </tr>
            </thead>
            <tbody>
              {client.investments.map((inv) => {
                const share =
                  totalCurrent > 0
                    ? Math.round((inv.currentValueInr / totalCurrent) * 100)
                    : 0;
                return (
                  <tr key={inv.id}>
                    <td className="data-table__primary">{inv.name}</td>
                    <td>{inv.type}</td>
                    <td className="text-right tabular-nums">
                      {formatINR(inv.investedAmountInr)}
                    </td>
                    <td className="text-right tabular-nums data-table__strong">
                      {formatINR(inv.currentValueInr)}
                    </td>
                    <td className="text-right tabular-nums">{share}%</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2} className="data-table__strong">
                  Total Portfolio
                </td>
                <td className="text-right tabular-nums data-table__strong">
                  {formatINR(totalInvested)}
                </td>
                <td className="text-right tabular-nums data-table__strong">
                  {formatINR(totalCurrent)}
                </td>
                <td className="text-right tabular-nums data-table__strong">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}

export function ClientInsuranceSection({ client }: { client: ClientRecord }) {
  if (client.insurancePolicies.length === 0) {
    return (
      <section className="card detail-empty-card">
        <span className="icon-box icon-box--amber" aria-hidden="true">
          <ShieldAlert size={20} strokeWidth={1.85} />
        </span>
        <h3 className="card__title">No insurance policies listed</h3>
        <p className="empty-inline-note">
          Policy records for this client are not populated in the current synthetic preview.
        </p>
      </section>
    );
  }

  return (
    <section className="card detail-card" aria-labelledby="client-insurance-heading">
      <div className="detail-card__header">
        <div>
          <h3 id="client-insurance-heading" className="card__title">
            Insurance Policies (Synthetic)
          </h3>
          <p className="card__subtitle">
            Read-only reference summary for review discussions. Policy purchases are not
            supported in FinAssist AI.
          </p>
        </div>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Policy Type</th>
              <th>Plan Reference</th>
              <th className="text-right">Coverage Amount</th>
              <th className="text-right">Annual Premium</th>
              <th className="text-right">Renewal Date</th>
            </tr>
          </thead>
          <tbody>
            {client.insurancePolicies.map((pol) => (
              <tr key={pol.id}>
                <td className="data-table__primary">{pol.policyType}</td>
                <td>{pol.insurerLabel}</td>
                <td className="text-right tabular-nums data-table__strong">
                  {formatINR(pol.coverageAmountInr)}
                </td>
                <td className="text-right tabular-nums">
                  {formatINR(pol.annualPremiumInr)}
                </td>
                <td className="text-right tabular-nums">{pol.renewalDateLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function ClientGoalsSection({
  client,
  onAddGoal,
  onEditGoal,
}: {
  client: ClientRecord;
  onAddGoal: () => void;
  onEditGoal: (goal: ClientGoal) => void;
}) {
  return (
    <section className="card detail-card" aria-labelledby="client-goals-heading">
      <div className="detail-card__header">
        <div>
          <h3 id="client-goals-heading" className="card__title">
            Financial Goals Progress (Synthetic)
          </h3>
          <p className="card__subtitle">
            Progress is calculated from allocated savings only — excludes investment
            returns, inflation, taxes, and fees.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus size={14} strokeWidth={2} aria-hidden="true" />}
          onClick={onAddGoal}
        >
          Add goal
        </Button>
      </div>

      {client.goals.length === 0 ? (
        <div className="goals-empty-inline">
          <span className="icon-box icon-box--teal" aria-hidden="true">
            <Target size={20} strokeWidth={1.85} />
          </span>
          <p className="empty-inline-note">
            No financial goals added yet. Add a goal to track allocated savings and include
            it in AI Assistant client context.
          </p>
        </div>
      ) : (
        <div className="goals-grid">
          {client.goals.map((goal) => {
            const metrics = calculateGoalMetrics(goal);

            return (
              <div key={goal.id} className="goal-card">
                <div className="goal-card__top">
                  <span className="goal-card__name">{goal.name}</span>
                  <div className="goal-card__top-right">
                    <span className="goal-card__pct tabular-nums">
                      {metrics.progressPercent}%
                    </span>
                    <button
                      type="button"
                      className="goal-edit-btn"
                      onClick={() => onEditGoal(goal)}
                      aria-label={`Edit goal ${goal.name}`}
                      title="Edit goal / update allocated savings"
                    >
                      <Pencil size={13} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div
                  className="goal-card__track"
                  role="progressbar"
                  aria-label={`${goal.name} funding progress`}
                  aria-valuenow={Math.round(metrics.progressBarPercent)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="goal-card__fill"
                    style={{ width: `${metrics.progressBarPercent}%` }}
                  />
                </div>

                <div className="goal-card__meta tabular-nums">
                  <span>
                    {formatINR(goal.currentAmountInr)} of {formatINR(goal.targetAmountInr)}
                  </span>
                  <span>Target: {goal.targetDateLabel}</span>
                </div>

                <div className="goal-card__calc tabular-nums">
                  <span>
                    Remaining:{' '}
                    <strong>{formatINR(metrics.remainingAmountInr)}</strong>
                  </span>
                  {metrics.isComplete ? (
                    <span className="goal-card__status-done">Target met</span>
                  ) : metrics.isPastTarget ? (
                    <span className="goal-card__status-warn">Target date passed</span>
                  ) : (
                    metrics.monthlySavingsRequiredInr !== null && (
                      <span>
                        Simple est.:{' '}
                        <strong>
                          {formatINR(metrics.monthlySavingsRequiredInr)}/mo
                        </strong>{' '}
                        ({metrics.monthsRemaining} mo)
                      </span>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="goal-disclaimer">
        <Info size={13} strokeWidth={1.85} aria-hidden="true" />
        <span>
          Simple monthly estimate = Remaining amount ÷ Months to target date. Excludes
          investment returns, inflation, taxes, and fees.
        </span>
      </p>
    </section>
  );
}
