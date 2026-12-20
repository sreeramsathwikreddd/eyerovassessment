import type { EquipmentStatus } from '../types/equipment';

const labels: Record<EquipmentStatus, string> = {
  available: 'Available', deployed: 'Deployed', maintenance: 'Maintenance', retired: 'Retired',
};
export function StatusBadge({ status }: { status: EquipmentStatus }) {
  return <span className={`status status-${status}`}><i />{labels[status]}</span>;
}
