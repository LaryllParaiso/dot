/**
 * A menstrual cycle record.
 */
export interface Cycle {
  id: string;
  startDate: Date;
  endDate?: Date;
  flowLevel: FlowLevel;
  cycleLength?: number;
  isIrregular: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Self-reported flow intensity.
 */
export type FlowLevel = 'light' | 'medium' | 'heavy';

export enum FlowLevelValue {
  Light = 'light',
  Medium = 'medium',
  Heavy = 'heavy',
}

export function isFlowLevel(value: unknown): value is FlowLevel {
  return (
    value === FlowLevelValue.Light ||
    value === FlowLevelValue.Medium ||
    value === FlowLevelValue.Heavy
  );
}

export function isCycle(value: unknown): value is Cycle {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;

  return (
    typeof v['id'] === 'string' &&
    v['startDate'] instanceof Date &&
    (v['endDate'] === undefined || v['endDate'] instanceof Date) &&
    isFlowLevel(v['flowLevel']) &&
    (v['cycleLength'] === undefined || typeof v['cycleLength'] === 'number') &&
    typeof v['isIrregular'] === 'boolean' &&
    (v['notes'] === undefined || typeof v['notes'] === 'string') &&
    v['createdAt'] instanceof Date &&
    v['updatedAt'] instanceof Date
  );
}

export function isValidCycleDates(cycle: Pick<Cycle, 'startDate' | 'endDate'>): boolean {
  if (!(cycle.startDate instanceof Date)) return false;
  if (!cycle.endDate) return true;
  return cycle.endDate.getTime() >= cycle.startDate.getTime();
}

export function normalizeFlowLevel(value: string): FlowLevel {
  if (value === 'light' || value === 'medium' || value === 'heavy') return value;
  return 'medium';
}

export function clampPositiveInt(value: number, fallback = 0): number {
  if (!Number.isFinite(value)) return fallback;
  const v = Math.floor(value);
  return v < 0 ? fallback : v;
}
