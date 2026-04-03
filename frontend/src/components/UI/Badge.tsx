import { DossierStatut } from '../../types';
import { STATUT_LABELS, STATUT_COLORS } from '../../lib/utils';

interface StatusBadgeProps {
  statut: DossierStatut;
}

export function StatusBadge({ statut }: StatusBadgeProps) {
  return (
    <span className={STATUT_COLORS[statut]}>
      {STATUT_LABELS[statut]}
    </span>
  );
}

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'danger' | 'warning' | 'info' | 'gray';
}

export function Badge({ children, variant = 'info' }: BadgeProps) {
  const map = { success: 'badge-success', danger: 'badge-danger', warning: 'badge-warning', info: 'badge-info', gray: 'badge-gray' };
  return <span className={map[variant]}>{children}</span>;
}
