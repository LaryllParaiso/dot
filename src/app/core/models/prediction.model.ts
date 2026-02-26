/**
 * A computed prediction for the next period (and optionally fertile window).
 */
export interface Prediction {
  id: string;
  predictedStartDate: Date;
  predictedEndDate: Date;
  confidence: PredictionConfidence;
  fertileWindowStart?: Date;
  fertileWindowEnd?: Date;
  basedOnCycles: string[];
  createdAt: Date;
}

/**
 * Confidence indicator based on data availability and variance.
 */
export type PredictionConfidence = 'low' | 'medium' | 'high';

export enum PredictionConfidenceValue {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
}

export function isPredictionConfidence(value: unknown): value is PredictionConfidence {
  return (
    value === PredictionConfidenceValue.Low ||
    value === PredictionConfidenceValue.Medium ||
    value === PredictionConfidenceValue.High
  );
}

export function isPrediction(value: unknown): value is Prediction {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;

  const basedOnCycles = v['basedOnCycles'];
  if (!Array.isArray(basedOnCycles) || !basedOnCycles.every((x) => typeof x === 'string')) return false;

  return (
    typeof v['id'] === 'string' &&
    v['predictedStartDate'] instanceof Date &&
    v['predictedEndDate'] instanceof Date &&
    isPredictionConfidence(v['confidence']) &&
    (v['fertileWindowStart'] === undefined || v['fertileWindowStart'] instanceof Date) &&
    (v['fertileWindowEnd'] === undefined || v['fertileWindowEnd'] instanceof Date) &&
    v['createdAt'] instanceof Date
  );
}

export function isValidPredictionDates(prediction: Pick<Prediction, 'predictedStartDate' | 'predictedEndDate'>): boolean {
  return prediction.predictedEndDate.getTime() >= prediction.predictedStartDate.getTime();
}
