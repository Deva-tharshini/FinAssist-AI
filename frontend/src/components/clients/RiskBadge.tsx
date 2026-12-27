import type { RiskProfile } from '../../types/clients';

interface RiskBadgeProps {
  profile: RiskProfile;
}

const VARIANT_MAP: Record<RiskProfile, string> = {
  Conservative: 'risk-badge--conservative',
  Moderate: 'risk-badge--moderate',
  Aggressive: 'risk-badge--aggressive',
  'Not assessed': 'risk-badge--unassessed',
};

export function RiskBadge({ profile }: RiskBadgeProps) {
  return <span className={`risk-badge ${VARIANT_MAP[profile]}`}>{profile}</span>;
}
