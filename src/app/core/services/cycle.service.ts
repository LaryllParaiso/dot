import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';

import { Cycle, FlowLevel, isCycle } from '../models';
import { DatabaseService } from './database.service';
import { ProfileService } from './profile.service';
import { StorageService } from './storage.service';
import { UserContextService } from './user-context.service';

type StoredCycle = Omit<Cycle, 'startDate' | 'endDate' | 'createdAt' | 'updatedAt'> & {
  startDate: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
};

@Injectable({
  providedIn: 'root',
})
export class CycleService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly profileService: ProfileService,
    private readonly storageService: StorageService,
    private readonly userContextService: UserContextService,
  ) {}

  async listCycles(): Promise<Cycle[]> {
    if (Capacitor.getPlatform() === 'web') {
      const userId = await this.userContextService.getUserId();
      await this.storageService.init();
      const raw = await this.storageService.get<StoredCycle[]>(storageKey(userId));
      if (!Array.isArray(raw)) return [];
      return raw.map(storedToCycle).filter((c): c is Cycle => c !== null);
    }

    await this.databaseService.init();
    return this.databaseService.listCycles();
  }

  async listRecentCycles(limit = 10): Promise<Cycle[]> {
    const all = await this.listCycles();
    const desc = [...all].sort((a, b) => b.startDate.getTime() - a.startDate.getTime());
    return desc.slice(0, limit);
  }

  async getCycleById(cycleId: string): Promise<Cycle | null> {
    const all = await this.listCycles();
    return all.find(c => c.id === cycleId) ?? null;
  }

  async getCycleCoveringDate(date: Date): Promise<Cycle | null> {
    const all = await this.listCycles();
    const target = normalizeToLocalMidnight(date);

    const found = [...all]
      .filter(c => {
        const start = normalizeToLocalMidnight(c.startDate);
        const end = normalizeToLocalMidnight(c.endDate ?? target);
        return start.getTime() <= target.getTime() && end.getTime() >= target.getTime();
      })
      .sort((a, b) => b.startDate.getTime() - a.startDate.getTime())[0];

    return found ?? null;
  }

  async getOngoingCycle(): Promise<Cycle | null> {
    const all = await this.listCycles();
    const today = normalizeToLocalMidnight(new Date());

    const ongoing = [...all]
      .filter(c => {
        if (c.endDate) return false;
        const start = normalizeToLocalMidnight(c.startDate);
        return start.getTime() <= today.getTime();
      })
      .sort((a, b) => b.startDate.getTime() - a.startDate.getTime())[0];

    return ongoing ?? null;
  }

  async getActiveCycle(): Promise<Cycle | null> {
    const all = await this.listCycles();
    const today = normalizeToLocalMidnight(new Date());

    const active = [...all]
      .filter(c => {
        const start = normalizeToLocalMidnight(c.startDate);
        const end = normalizeToLocalMidnight(c.endDate ?? today);
        return start.getTime() <= today.getTime() && end.getTime() >= today.getTime();
      })
      .sort((a, b) => b.startDate.getTime() - a.startDate.getTime())[0];

    return active ?? null;
  }

  async logPeriodStartWithAutoEnd(options?: {
    startDate?: Date;
    flowLevel?: FlowLevel;
    notes?: string;
    periodDurationDays?: number;
  }): Promise<Cycle> {
    const startDate = normalizeToLocalMidnight(options?.startDate ?? new Date());
    const flowLevel: FlowLevel = options?.flowLevel ?? 'medium';

    const profile = await this.profileService.getOrCreateProfile();
    const isIrregular = profile.settings.irregularMode;

    const desiredDuration = options?.periodDurationDays ?? profile.avgPeriodDuration;
    const periodDurationDays = Math.max(1, Math.floor(desiredDuration));
    const endDate = normalizeToLocalMidnight(addDaysLocal(startDate, Math.max(0, periodDurationDays - 1)));

    const cycles = await this.listCycles();
    const overlapping = cycles.filter(c => rangesOverlapLocal(startDate, endDate, c.startDate, c.endDate));

    const now = new Date();

    if (overlapping.length > 1) {
      throw new Error('This period overlaps multiple existing cycles.');
    }

    if (overlapping.length === 1) {
      const existing = overlapping[0];
      const updated: Cycle = {
        ...existing,
        startDate,
        endDate,
        flowLevel,
        notes: options?.notes ?? existing.notes,
        isIrregular,
        updatedAt: now,
      };

      await this.updateCycle(updated);
      return updated;
    }

    const cycle: Cycle = {
      id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : randomId(),
      startDate,
      endDate,
      flowLevel,
      cycleLength: undefined,
      isIrregular,
      notes: options?.notes,
      createdAt: now,
      updatedAt: now,
    };

    await this.upsertCycle(cycle);
    await this.recomputeCycleLengths();
    return cycle;
  }

  async endPeriodForDate(options?: { date?: Date; notes?: string }): Promise<Cycle> {
    const date = normalizeToLocalMidnight(options?.date ?? new Date());
    const cycles = await this.listCycles();
    const sorted = [...cycles].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    const idx = sorted
      .map(c => normalizeToLocalMidnight(c.startDate).getTime())
      .filter(t => t <= date.getTime()).length - 1;

    const target = idx >= 0 ? sorted[idx] : null;
    if (!target) {
      throw new Error('No cycle found for this date.');
    }

    const next = sorted[idx + 1] ?? null;
    if (next) {
      const nextStart = normalizeToLocalMidnight(next.startDate);
      if (date.getTime() >= nextStart.getTime()) {
        throw new Error('End date overlaps the next cycle.');
      }
    }

    if (date.getTime() < normalizeToLocalMidnight(target.startDate).getTime()) {
      throw new Error('End date cannot be before start date.');
    }

    const updated: Cycle = {
      ...target,
      endDate: date,
      notes: options?.notes ?? target.notes,
      updatedAt: new Date(),
    };

    await this.updateCycle(updated);
    return updated;
  }

  async startPeriod(options?: {
    startDate?: Date;
    flowLevel?: FlowLevel;
    notes?: string;
  }): Promise<Cycle> {
    const startDate = normalizeToLocalMidnight(options?.startDate ?? new Date());

    const ongoing = await this.getOngoingCycle();
    if (ongoing) {
      throw new Error('A cycle is already active. End it before starting a new one.');
    }

    const existingForDate = await this.getCycleCoveringDate(startDate);
    if (existingForDate) {
      throw new Error('A cycle is already active. End it before starting a new one.');
    }

    const flowLevel: FlowLevel = options?.flowLevel ?? 'medium';

    const profile = await this.profileService.getOrCreateProfile();
    const isIrregular = profile.settings.irregularMode;

    const now = new Date();

    // If there was a previous cycle, backfill its cycleLength now that we know the next start date.
    const all = await this.listCycles();
    const last = [...all].sort((a, b) => b.startDate.getTime() - a.startDate.getTime())[0];

    if (last) {
      const cycleLength = daysBetweenLocalMidnights(startDate, normalizeToLocalMidnight(last.startDate));
      if (cycleLength > 0 && last.cycleLength !== cycleLength) {
        await this.upsertCycle({ ...last, cycleLength, updatedAt: now });
      }
    }

    const cycle: Cycle = {
      id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : randomId(),
      startDate,
      endDate: undefined,
      flowLevel,
      cycleLength: undefined,
      isIrregular,
      notes: options?.notes,
      createdAt: now,
      updatedAt: now,
    };

    await this.upsertCycle(cycle);
    return cycle;
  }

  async endActiveCycle(options?: { endDate?: Date; notes?: string }): Promise<Cycle> {
    const active = await this.getOngoingCycle();
    if (!active) {
      throw new Error('No active cycle to end.');
    }

    const endDate = normalizeToLocalMidnight(options?.endDate ?? new Date());
    if (endDate.getTime() < active.startDate.getTime()) {
      throw new Error('End date cannot be before start date.');
    }

    const updated: Cycle = {
      ...active,
      endDate,
      notes: options?.notes ?? active.notes,
      updatedAt: new Date(),
    };

    await this.upsertCycle(updated);
    return updated;
  }

  async updateCycle(updated: Cycle): Promise<void> {
    await this.upsertCycle(updated);
    await this.recomputeCycleLengths();
  }

  async deleteCycle(cycleId: string): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      const userId = await this.userContextService.getUserId();
      await this.storageService.init();
      const raw = (await this.storageService.get<StoredCycle[]>(storageKey(userId))) ?? [];
      const next = Array.isArray(raw) ? raw.filter(c => c.id !== cycleId) : [];
      await this.storageService.set(storageKey(userId), next);
      await this.recomputeCycleLengths();
      return;
    }

    await this.databaseService.init();
    await this.databaseService.deleteCycle(cycleId);
    await this.recomputeCycleLengths();
  }

  private async recomputeCycleLengths(): Promise<void> {
    const cycles = await this.listCycles();
    const sorted = [...cycles].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    const now = new Date();
    const nextCycles: Cycle[] = sorted.map((c, idx) => {
      const next = sorted[idx + 1];
      const desired = next
        ? daysBetweenLocalMidnights(
            normalizeToLocalMidnight(next.startDate),
            normalizeToLocalMidnight(c.startDate),
          )
        : undefined;

      if (c.cycleLength === desired) return c;

      return {
        ...c,
        cycleLength: desired,
        updatedAt: now,
      };
    });

    if (Capacitor.getPlatform() === 'web') {
      const userId = await this.userContextService.getUserId();
      await this.storageService.init();
      await this.storageService.set(storageKey(userId), nextCycles.map(cycleToStored));
      return;
    }

    // Native: update only changed rows
    const updates: Promise<void>[] = [];
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i].cycleLength !== nextCycles[i].cycleLength) {
        updates.push(this.databaseService.upsertCycle(nextCycles[i]));
      }
    }
    await Promise.all(updates);
  }

  private async upsertCycle(cycle: Cycle): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      const userId = await this.userContextService.getUserId();
      await this.storageService.init();

      const raw = (await this.storageService.get<StoredCycle[]>(storageKey(userId))) ?? [];
      const list = Array.isArray(raw) ? [...raw] : [];

      const stored = cycleToStored(cycle);
      const idx = list.findIndex(c => c.id === cycle.id);
      if (idx >= 0) {
        list[idx] = stored;
      } else {
        list.push(stored);
      }

      await this.storageService.set(storageKey(userId), list);
      return;
    }

    await this.databaseService.init();
    await this.databaseService.upsertCycle(cycle);
  }
}

function storageKey(userId: string): string {
  return `cycles:${userId}`;
}

function cycleToStored(cycle: Cycle): StoredCycle {
  return {
    ...cycle,
    startDate: cycle.startDate.toISOString(),
    endDate: cycle.endDate ? cycle.endDate.toISOString() : undefined,
    createdAt: cycle.createdAt.toISOString(),
    updatedAt: cycle.updatedAt.toISOString(),
  };
}

function storedToCycle(value: unknown): Cycle | null {
  if (!value || typeof value !== 'object') return null;

  const v = value as Record<string, unknown>;
  const candidate = {
    ...v,
    startDate: typeof v['startDate'] === 'string' ? new Date(v['startDate']) : v['startDate'],
    endDate: typeof v['endDate'] === 'string' ? new Date(v['endDate']) : v['endDate'],
    createdAt: typeof v['createdAt'] === 'string' ? new Date(v['createdAt']) : v['createdAt'],
    updatedAt: typeof v['updatedAt'] === 'string' ? new Date(v['updatedAt']) : v['updatedAt'],
  };

  return isCycle(candidate) ? (candidate as Cycle) : null;
}

function normalizeToLocalMidnight(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysBetweenLocalMidnights(a: Date, b: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((a.getTime() - b.getTime()) / msPerDay);
}

function addDaysLocal(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function rangesOverlapLocal(aStart: Date, aEnd: Date, bStart: Date, bEnd?: Date): boolean {
  const startA = normalizeToLocalMidnight(aStart).getTime();
  const endA = normalizeToLocalMidnight(aEnd).getTime();

  const startB = normalizeToLocalMidnight(bStart).getTime();
  const endB = normalizeToLocalMidnight(bEnd ?? new Date()).getTime();

  return startA <= endB && startB <= endA;
}

function randomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}
