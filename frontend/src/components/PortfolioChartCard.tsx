import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  InteractionActivityPoint,
  PortfolioAllocationItem,
} from '../types/domain';
import { formatINRCompact } from '../utils/formatters';

interface PortfolioChartCardProps {
  allocations: PortfolioAllocationItem[];
  interactionTrend: InteractionActivityPoint[];
  totalPortfolioInr: number;
}

type ChartView = 'allocation' | 'activity';

interface TooltipPayloadEntry {
  name?: string;
  value?: number;
  payload?: {
    label?: string;
    sharePercent?: number;
    valueInr?: number;
    month?: string;
    clientQueries?: number;
    safetyReviews?: number;
  };
}

function AllocationTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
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

function ActivityTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;

  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__label">{label} 2026 (Synthetic)</p>
      <div className="chart-tooltip__row tabular-nums">
        <span>Client Queries</span>
        <strong>{row?.clientQueries ?? 0}</strong>
      </div>
      <div className="chart-tooltip__row tabular-nums">
        <span>Safety Reviews</span>
        <strong>{row?.safetyReviews ?? 0}</strong>
      </div>
    </div>
  );
}

export function PortfolioChartCard({
  allocations,
  interactionTrend,
  totalPortfolioInr,
}: PortfolioChartCardProps) {
  const [view, setView] = useState<ChartView>('allocation');

  return (
    <section className="card" aria-labelledby="portfolio-chart-heading">
      <div className="card__header">
        <div>
          <h2 id="portfolio-chart-heading" className="card__title">
            {view === 'allocation' ? 'Portfolio Allocation' : 'Interaction Activity'}
          </h2>
          <p className="card__subtitle">
            {view === 'allocation'
              ? 'Asset mix across synthetic client profiles'
              : 'Monthly simulated queries and safety review volume'}
          </p>
        </div>

        <div className="segmented-control" role="tablist" aria-label="Chart view toggle">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'allocation'}
            className={`segmented-control__btn ${
              view === 'allocation' ? 'segmented-control__btn--active' : ''
            }`}
            onClick={() => setView('allocation')}
          >
            Allocation
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'activity'}
            className={`segmented-control__btn ${
              view === 'activity' ? 'segmented-control__btn--active' : ''
            }`}
            onClick={() => setView('activity')}
          >
            Activity
          </button>
        </div>
      </div>

      <div className="card__body">
        {view === 'allocation' ? (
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
                    innerRadius={64}
                    outerRadius={92}
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {allocations.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<AllocationTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="chart-donut-center">
                <span className="chart-donut-center__label">Total (Demo)</span>
                <span className="chart-donut-center__value tabular-nums">
                  {formatINRCompact(totalPortfolioInr)}
                </span>
              </div>
            </div>

            <div className="allocation-legend">
              {allocations.map((item) => (
                <div key={item.id} className="allocation-row">
                  <div className="allocation-row__top">
                    <span className="allocation-row__name">
                      <span
                        className="allocation-row__dot"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>
                    <span className="allocation-row__figures tabular-nums">
                      <span className="allocation-row__amount">
                        {formatINRCompact(item.valueInr)}
                      </span>
                      <span className="allocation-row__pct">{item.sharePercent}%</span>
                    </span>
                  </div>
                  <div className="allocation-row__track" aria-hidden="true">
                    <div
                      className="allocation-row__fill"
                      style={{
                        width: `${item.sharePercent}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="chart-canvas-wrap chart-canvas-wrap--wide">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
              <AreaChart
                data={interactionTrend}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="finAssistTealFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <Tooltip content={<ActivityTooltip />} />
                <Area
                  type="monotone"
                  dataKey="clientQueries"
                  name="Client Queries"
                  stroke="#0D9488"
                  strokeWidth={2.2}
                  fill="url(#finAssistTealFill)"
                  activeDot={{ r: 5, fill: '#0D9488', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="safetyReviews"
                  name="Safety Reviews"
                  stroke="#14234B"
                  strokeWidth={1.8}
                  fill="transparent"
                  strokeDasharray="4 3"
                  activeDot={{ r: 4, fill: '#14234B', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="chart-footnote">
          <span>Source: Synthetic demonstration dataset (Phase 1 frontend).</span>
          {view === 'activity' && (
            <span className="tabular-nums">Teal solid: Queries · Navy dashed: Safety checks</span>
          )}
        </div>
      </div>
    </section>
  );
}
