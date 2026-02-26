import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { addDays, differenceInCalendarDays } from 'date-fns';

import { Prediction, PredictionConfidence, Cycle } from '../models';
import { CycleService } from './cycle.service';
import { DatabaseService } from './database.service';
import { ProfileService } from './profile.service';
import { StorageService } from './storage.service';
import { UserContextService } from './user-context.service';

type StoredPrediction = Omit<Prediction, 'predictedStartDate' | 'predictedEndDate' | 'fertileWindowStart' | 'fertileWindowEnd' | 'createdAt'> & {
  predictedStartDate: string;
  predictedEndDate: string;
  fertileWindowStart?: string;
  fertileWindowEnd?: string;
  createdAt: string;
};

@Injectable({
  providedIn: 'root',
})
export class PredictionService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly storageService: StorageService,
    private readonly userContextService: UserContextService,
    private readonly profileService: ProfileService,
    private readonly cycleService: CycleService,
  ) {}

  async getLatestPrediction(): Promise<Prediction | null> {
    if (Capacitor.getPlatform() === 'web') {
      const userId = await this.userContextService.getUserId();
      await this.storageService.init();
      const raw = await this.storageService.getSecure<StoredPrediction>(storageKey(userId));
      return storedToPrediction(raw);
    }

    await this.databaseService.init();
    return this.databaseService.getLatestPrediction();
  }

  async recomputeAndSave(): Promise<Prediction | null> {
    const prediction = await this.computeLatestPrediction();
    if (!prediction) return null;

    await this.upsertPrediction(prediction);
    return prediction;
  }

  async computeLatestPrediction(): Promise<Prediction | null> {
    const cycles = await this.cycleService.listCycles();
    if (!cycles.length) return null;

    const profile = await this.profileService.getOrCreateProfile();

    const sorted = [...cycles].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    const last = sorted[sorted.length - 1];

    const observedCycleLengths = computeObservedCycleLengths(sorted);
    const cycleLen = observedCycleLengths.length ? Math.round(mean(observedCycleLengths)) : Math.floor(profile.avgCycleLength);

    const observedPeriodDurations = computeObservedPeriodDurations(sorted);
    const periodDur = observedPeriodDurations.length
      ? Math.max(1, Math.round(mean(observedPeriodDurations)))
      : Math.max(1, Math.floor(profile.avgPeriodDuration));

    const confidence = computeConfidence(observedCycleLengths, sorted.length);

    const predictedStartDate = startOfDayLocal(addDays(startOfDayLocal(last.startDate), cycleLen));
    const predictedEndDate = startOfDayLocal(addDays(predictedStartDate, Math.max(0, periodDur - 1)));

    const includeFertile = profile.settings.showFertileWindow;
    const fertileWindowStart = includeFertile
      ? startOfDayLocal(addDays(predictedStartDate, -(14 + 5)))
      : undefined;
    const fertileWindowEnd = includeFertile ? startOfDayLocal(addDays(predictedStartDate, -(14 - 1))) : undefined;

    const basedOnCycles = buildBasedOnCycleIds(sorted);

    const prediction: Prediction = {
      id: 'latest',
      predictedStartDate,
      predictedEndDate,
      confidence,
      fertileWindowStart,
      fertileWindowEnd,
      basedOnCycles,
      createdAt: new Date(),
    };

    return prediction;
  }

  private async upsertPrediction(prediction: Prediction): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      const userId = await this.userContextService.getUserId();
      await this.storageService.init();
      await this.storageService.setSecure(storageKey(userId), predictionToStored(prediction));
      return;
    }

    await this.databaseService.init();
    await this.databaseService.upsertPrediction(prediction);
  }
}

function storageKey(userId: string): string {
  return `prediction:${userId}:latest`;
}

function predictionToStored(prediction: Prediction): StoredPrediction {
  return {
    ...prediction,
    predictedStartDate: prediction.predictedStartDate.toISOString(),
    predictedEndDate: prediction.predictedEndDate.toISOString(),
    fertileWindowStart: prediction.fertileWindowStart ? prediction.fertileWindowStart.toISOString() : undefined,
    fertileWindowEnd: prediction.fertileWindowEnd ? prediction.fertileWindowEnd.toISOString() : undefined,
    createdAt: prediction.createdAt.toISOString(),
  };
}

function storedToPrediction(value: unknown): Prediction | null {
  if (!value || typeof value !== 'object') return null;

  const v = value as Record<string, unknown>;

  const predictedStartDate = typeof v['predictedStartDate'] === 'string' ? new Date(v['predictedStartDate']) : null;
  const predictedEndDate = typeof v['predictedEndDate'] === 'string' ? new Date(v['predictedEndDate']) : null;
  const fertileWindowStart = typeof v['fertileWindowStart'] === 'string' ? new Date(v['fertileWindowStart']) : undefined;
  const fertileWindowEnd = typeof v['fertileWindowEnd'] === 'string' ? new Date(v['fertileWindowEnd']) : undefined;
  const createdAt = typeof v['createdAt'] === 'string' ? new Date(v['createdAt']) : null;

  if (!predictedStartDate || Number.isNaN(predictedStartDate.getTime())) return null;
  if (!predictedEndDate || Number.isNaN(predictedEndDate.getTime())) return null;
  if (!createdAt || Number.isNaN(createdAt.getTime())) return null;

  const basedOnCycles = Array.isArray(v['basedOnCycles']) ? (v['basedOnCycles'] as unknown[]).filter(x => typeof x === 'string') : [];

  const confidence = (v['confidence'] === 'high' || v['confidence'] === 'medium' || v['confidence'] === 'low')
    ? (v['confidence'] as PredictionConfidence)
    : 'low';

  return {
    id: typeof v['id'] === 'string' ? v['id'] : 'latest',
    predictedStartDate,
    predictedEndDate,
    confidence,
    fertileWindowStart: fertileWindowStart && !Number.isNaN(fertileWindowStart.getTime()) ? fertileWindowStart : undefined,
    fertileWindowEnd: fertileWindowEnd && !Number.isNaN(fertileWindowEnd.getTime()) ? fertileWindowEnd : undefined,
    basedOnCycles,
    createdAt,
  };
}

function computeObservedCycleLengths(sorted: Cycle[]): number[] {
  const lengths: number[] = [];

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = startOfDayLocal(sorted[i].startDate);
    const b = startOfDayLocal(sorted[i + 1].startDate);
    const diff = differenceInCalendarDays(b, a);
    if (diff > 0 && diff < 90) lengths.push(diff);
  }

  return lengths;
}

function computeObservedPeriodDurations(sorted: Cycle[]): number[] {
  const durations: number[] = [];

  for (const c of sorted) {
    if (!c.endDate) continue;
    const start = startOfDayLocal(c.startDate);
    const end = startOfDayLocal(c.endDate);
    const days = differenceInCalendarDays(end, start) + 1;
    if (days > 0 && days < 30) durations.push(days);
  }

  return durations;
}

function buildBasedOnCycleIds(sorted: Cycle[]): string[] {
  const recent = [...sorted].sort((a, b) => b.startDate.getTime() - a.startDate.getTime()).slice(0, 6);
  return recent.map(c => c.id);
}

function computeConfidence(observedCycleLengths: number[], cycleCount: number): PredictionConfidence {
  if (cycleCount < 2) return 'low';
  if (observedCycleLengths.length < 2) return 'medium';

  const m = mean(observedCycleLengths);
  const variance = mean(observedCycleLengths.map(x => (x - m) ** 2));
  const stdev = Math.sqrt(variance);

  if (stdev <= 2 && observedCycleLengths.length >= 3) return 'high';
  if (stdev <= 4) return 'medium';
  return 'low';
}

function mean(values: number[]): number {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function startOfDayLocal(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}
