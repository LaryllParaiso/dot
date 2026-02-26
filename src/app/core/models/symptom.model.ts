/**
 * Symptom entry tied to a cycle and date.
 */
import { FlowLevel, isFlowLevel } from './cycle.model';

export interface Symptom {
  id: string;
  cycleId: string;
  date: Date;
  flowLevel?: FlowLevel;
  physical: PhysicalSymptomType[];
  emotional: MoodType[];
  severity: SymptomSeverityMap;
  notes?: string;
  createdAt: Date;
}

/**
 * Physical symptoms supported by the app.
 */
export type PhysicalSymptomType =
  | 'cramps'
  | 'headache'
  | 'fatigue'
  | 'bloating'
  | 'acne'
  | 'breast_tenderness'
  | 'back_pain';

export enum PhysicalSymptom {
  Cramps = 'cramps',
  Headache = 'headache',
  Fatigue = 'fatigue',
  Bloating = 'bloating',
  Acne = 'acne',
  BreastTenderness = 'breast_tenderness',
  BackPain = 'back_pain',
}

/**
 * Mood types supported by the app.
 */
export type MoodType = 'happy' | 'sad' | 'anxious' | 'moody' | 'energetic' | 'irritable';

export enum Mood {
  Happy = 'happy',
  Sad = 'sad',
  Anxious = 'anxious',
  Moody = 'moody',
  Energetic = 'energetic',
  Irritable = 'irritable',
}

export type SymptomKey = PhysicalSymptomType | MoodType;

/**
 * Severity map for selected symptoms/moods (1-5).
 */
export type SymptomSeverityMap = Partial<Record<SymptomKey, number>>;

const PHYSICAL_SYMPTOMS: ReadonlyArray<PhysicalSymptomType> = [
  ...(Object.values(PhysicalSymptom) as PhysicalSymptomType[]),
];

const MOODS: ReadonlyArray<MoodType> = [...(Object.values(Mood) as MoodType[])];

export function isPhysicalSymptomType(value: unknown): value is PhysicalSymptomType {
  return typeof value === 'string' && (PHYSICAL_SYMPTOMS as ReadonlyArray<string>).includes(value);
}

export function isMoodType(value: unknown): value is MoodType {
  return typeof value === 'string' && (MOODS as ReadonlyArray<string>).includes(value);
}

export function isSeverity(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 1 && value <= 5;
}

export function isSymptomSeverityMap(value: unknown): value is SymptomSeverityMap {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;

  for (const [key, raw] of Object.entries(v)) {
    const isKey = isPhysicalSymptomType(key) || isMoodType(key);
    if (!isKey) return false;
    if (!isSeverity(raw)) return false;
  }

  return true;
}

export function isSymptom(value: unknown): value is Symptom {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;

  const physical = v['physical'];
  const emotional = v['emotional'];

  if (!Array.isArray(physical) || !physical.every(isPhysicalSymptomType)) return false;
  if (!Array.isArray(emotional) || !emotional.every(isMoodType)) return false;

  return (
    typeof v['id'] === 'string' &&
    typeof v['cycleId'] === 'string' &&
    v['date'] instanceof Date &&
    (v['flowLevel'] === undefined || isFlowLevel(v['flowLevel'])) &&
    isSymptomSeverityMap(v['severity']) &&
    (v['notes'] === undefined || typeof v['notes'] === 'string') &&
    v['createdAt'] instanceof Date
  );
}

export function clampSeverity(value: number, fallback = 1): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(5, Math.max(1, Math.round(value)));
}
