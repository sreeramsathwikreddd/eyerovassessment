export const EQUIPMENT_STATUSES = ['available', 'deployed', 'maintenance', 'retired'] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export interface Equipment {
  id: string;
  name: string;
  type: string;
  status: EquipmentStatus;
  created_at: string;
  updated_at: string;
}

export interface EquipmentInput {
  name: string;
  type: string;
  status: EquipmentStatus;
}

export interface Operator {
  id: string;
  email: string;
}

export interface LoginResponse {
  token: string;
  operator: Operator;
}

export type EquipmentEvent =
  | { event: 'equipment:created' | 'equipment:updated'; equipment: Equipment }
  | { event: 'equipment:deleted'; id: string }
  | { event: 'equipment:snapshot'; equipment: Equipment[] };
