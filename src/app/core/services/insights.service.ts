import { Injectable } from '@angular/core';
import { differenceInCalendarDays } from 'date-fns';

import { Cycle, Symptom } from '../models';
import { CycleService } from './cycle.service';
import { SymptomService } from './symptom.service';

export type CycleRegularity = 'regular' | 'irregular' | 'unknown';

export interface InsightsOverview {
  totalCycles: number;
  avgCycleLengthDays: number | null;
  avgPeriodDurationDays: number | null;
  regularity: CycleRegularity;
  lastPeriodStartDate: Date | null;
  longestCycleLengthDays: number | null;
  shortestCycleLengthDays: number | null;
}

export interface CycleTrendPoint {
  label: string;
  cycleLengthDays: number;
  periodDurationDays: number | null;
}

export interface SymptomCount {
  label: string;
  count: number;
}

export interface InsightsSnapshot {
  overview: InsightsOverview;
  cycleTrend: CycleTrendPoint[];
  topSymptoms: SymptomCount[];
}

@Injectable({
  providedIn: 'root',
})
export class InsightsService {
  constructor(
    private readonly cycleService: CycleService,
    private readonly symptomService: SymptomService,
  ) {}

  async getSnapshot(): Promise<InsightsSnapshot> {
    const cycles = await this.cycleService.listCycles();
    const sorted = [...cycles].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    const overview = computeOverview(sorted);
    const cycleTrend = computeCycleTrend(sorted);
    const topSymptoms = await computeTopSymptoms(this.symptomService, sorted, 6);

    return {
      overview,
      cycleTrend,
      topSymptoms,
    };
  }
}

function computeOverview(cycles: Cycle[]): InsightsOverview {
  const completed = cycles.filter(c => !!c.endDate);

  const cycleLengths = cycles
    .map(c => c.cycleLength)
    .filter((x): x is number => typeof x === 'number' && Number.isFinite(x) && x > 0);

  const periodDurations = completed
    .map(c => {
      if (!c.endDate) return null;
      const start = startOfDayLocal(c.startDate);
      const end = startOfDayLocal(c.endDate);
      const days = differenceInCalendarDays(end, start) + 1;
      return days > 0 && days < 30 ? days : null;
    })
    .filter((x): x is number => typeof x === 'number' && Number.isFinite(x) && x > 0);

  const avgCycleLengthDays = cycleLengths.length ? mean(cycleLengths) : null;
  const avgPeriodDurationDays = periodDurations.length ? mean(periodDurations) : null;

  const longestCycleLengthDays = cycleLengths.length ? Math.max(...cycleLengths) : null;
  const shortestCycleLengthDays = cycleLengths.length ? Math.min(...cycleLengths) : null;

  const regularity = computeRegularity(cycleLengths);

  const last = [...cycles].sort((a, b) => b.startDate.getTime() - a.startDate.getTime())[0] ?? null;

  return {
    totalCycles: cycles.length,
    avgCycleLengthDays: avgCycleLengthDays ? Math.round(avgCycleLengthDays) : null,
    avgPeriodDurationDays: avgPeriodDurationDays ? Math.round(avgPeriodDurationDays) : null,
    regularity,
    lastPeriodStartDate: last ? last.startDate : null,
    longestCycleLengthDays,
    shortestCycleLengthDays,
  };
}

function computeCycleTrend(cycles: Cycle[]): CycleTrendPoint[] {
  const last12 = [...cycles].sort((a, b) => a.startDate.getTime() - b.startDate.getTime()).slice(-12);

  return last12
    .map(c => {
      const label = formatLabel(c.startDate);
      const cycleLengthDays = typeof c.cycleLength === 'number' && c.cycleLength > 0 ? c.cycleLength : null;

      const periodDurationDays = c.endDate
        ? Math.max(1, differenceInCalendarDays(startOfDayLocal(c.endDate), startOfDayLocal(c.startDate)) + 1)
        : null;

      return cycleLengthDays
        ? {
            label,
            cycleLengthDays,
            periodDurationDays,
          }
        : null;
    })
    .filter((x): x is CycleTrendPoint => x !== null);
}

async function computeTopSymptoms(symptomService: SymptomService, cycles: Cycle[], limit: number): Promise<SymptomCount[]> {
  const lastCycles = [...cycles].sort((a, b) => b.startDate.getTime() - a.startDate.getTime()).slice(0, 12);

  const symptomLists = await Promise.all(lastCycles.map(c => symptomService.listByCycleId(c.id)));
  const allSymptoms: Symptom[] = symptomLists.reduce((acc, cur) => acc.concat(cur), [] as Symptom[]);

  const counts = new Map<string, number>();

  for (const s of allSymptoms) {
    for (const p of s.physical) {
      const key = String(p);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    for (const m of s.emotional) {
      const key = String(m);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function computeRegularity(cycleLengths: number[]): CycleRegularity {
  if (cycleLengths.length < 3) return 'unknown';

  const m = mean(cycleLengths);
  const variance = mean(cycleLengths.map(x => (x - m) ** 2));
  const stdev = Math.sqrt(variance);

  return stdev <= 4 ? 'regular' : 'irregular';
}

function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
}

function startOfDayLocal(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatLabel(date: Date): string {
  return date.toLocaleDateString(undefined, { month: 'short', day: '2-digit' });
}
