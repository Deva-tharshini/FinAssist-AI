import type { ReactNode } from 'react';
import type { PriorityLevel, SafetyStatus } from '../types/domain';
import { AlertTriangle, CheckCircle2, ShieldBan } from 'lucide-react';

interface StatusBadgeProps {
  variant: SafetyStatus | PriorityLevel | 'neutral';
  label: string;
  showIcon?: boolean;
}

const ICON_MAP: Partial<Record<StatusBadgeProps['variant'], ReactNode>> = {
  verified: <CheckCircle2 size={12} strokeWidth={2} aria-hidden="true" />,
  needs_review: <AlertTriangle size={12} strokeWidth={2} aria-hidden="true" />,
  blocked: <ShieldBan size={12} strokeWidth={2} aria-hidden="true" />,
};

export function StatusBadge({ variant, label, showIcon = false }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${variant}`}>
      {showIcon && ICON_MAP[variant]}
      <span>{label}</span>
    </span>
  );
}
