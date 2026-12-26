import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type MetricTone = 'royal' | 'teal' | 'navy' | 'amber' | 'danger';

interface MetricCardProps {
  label: string;
  value: number | string;
  hint: string;
  icon: ReactNode;
  tone: MetricTone;
  to: string;
}

export function MetricCard({ label, value, hint, icon, tone, to }: MetricCardProps) {
  return (
    <Link to={to} className="metric-card" aria-label={`${label}: ${value}. ${hint}`}>
      <div className="metric-card__top">
        <span className="metric-card__label">{label}</span>
        <span className={`icon-box icon-box--sm icon-box--${tone}`} aria-hidden="true">
          {icon}
        </span>
      </div>
      <div>
        <p className="metric-card__value tabular-nums">{value}</p>
        <p className="metric-card__hint">{hint}</p>
      </div>
    </Link>
  );
}
