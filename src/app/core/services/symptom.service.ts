import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';

import {
  FlowLevel,
  MoodType,
  PhysicalSymptomType,
  Symptom,
  SymptomSeverityMap,
  isSymptom,
  isFlowLevel,
  isMoodType,
  isPhysicalSymptomType,
  isSymptomSeverityMap,
} from '../models';
import { DatabaseService } from './database.service';
import { StorageService } from './storage.service';
import { UserContextService } from './user-context.service';

type StoredSymptom = Omit<Symptom, 'date' | 'createdAt'> & {
  date: string;
  createdAt: string;
};

@Injectable({
  providedIn: 'root',
})
export class SymptomService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly storageService: StorageService,
    private readonly userContextService: UserContextService,
  ) {}

  async listByCycleId(cycleId: string): Promise<Symptom[]> {
    if (Capacitor.getPlatform() === 'web') {
      const userId = await this.userContextService.getUserId();
      await this.storageService.init();
      const raw = await this.storageService.get<StoredSymptom[]>(storageKey(userId, cycleId));
      const rows = Array.isArray(raw) ? raw : [];
      return rows.map(storedToSymptom).filter((s): s is Symptom => s !== null);
    }

    await this.databaseService.init();
    return this.databaseService.listSymptomsByCycleId(cycleId);
  }

  async createSymptom(input: {
    cycleId: string;
    date: Date;
    flowLevel?: FlowLevel;
    physical: PhysicalSymptomType[];
    emotional: MoodType[];
    severity?: SymptomSeverityMap;
    notes?: string;
  }): Promise<Symptom> {
    const now = new Date();
    const symptom: Symptom = {
      id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : randomId(),
      cycleId: input.cycleId,
      date: normalizeToLocalMidnight(input.date),
      flowLevel: isFlowLevel(input.flowLevel) ? input.flowLevel : undefined,
      physical: [...input.physical].filter(isPhysicalSymptomType),
      emotional: [...input.emotional].filter(isMoodType),
      severity: input.severity ?? {},
      notes: input.notes?.trim().length ? input.notes.trim() : undefined,
      createdAt: now,
    };

    await this.upsertSymptom(symptom);
    return symptom;
  }

  async upsertSymptom(symptom: Symptom): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      const userId = await this.userContextService.getUserId();
      await this.storageService.init();

      const raw = (await this.storageService.get<StoredSymptom[]>(storageKey(userId, symptom.cycleId))) ?? [];
      const list = Array.isArray(raw) ? [...raw] : [];

      const stored = symptomToStored(symptom);
      const idx = list.findIndex(s => s.id === symptom.id);
      if (idx >= 0) {
        list[idx] = stored;
      } else {
        list.push(stored);
      }

      list.sort((a, b) => a.date.localeCompare(b.date));
      await this.storageService.set(storageKey(userId, symptom.cycleId), list);
      return;
    }

    await this.databaseService.init();
    await this.databaseService.upsertSymptom(symptom);
  }

  async deleteSymptom(cycleId: string, symptomId: string): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      const userId = await this.userContextService.getUserId();
      await this.storageService.init();
      const raw = (await this.storageService.get<StoredSymptom[]>(storageKey(userId, cycleId))) ?? [];
      const next = Array.isArray(raw) ? raw.filter(s => s.id !== symptomId) : [];
      await this.storageService.set(storageKey(userId, cycleId), next);
      return;
    }

    await this.databaseService.init();
    await this.databaseService.deleteSymptom(symptomId);
  }

  async deleteSymptomsForCycle(cycleId: string): Promise<void> {
    if (Capacitor.getPlatform() !== 'web') return;
    const userId = await this.userContextService.getUserId();
    await this.storageService.init();
    await this.storageService.remove(storageKey(userId, cycleId));
  }
}

function storageKey(userId: string, cycleId: string): string {
  return `symptoms:${userId}:${cycleId}`;
}

function symptomToStored(symptom: Symptom): StoredSymptom {
  return {
    ...symptom,
    date: symptom.date.toISOString(),
    createdAt: symptom.createdAt.toISOString(),
  };
}

function storedToSymptom(value: unknown): Symptom | null {
  if (!value || typeof value !== 'object') return null;

  const v = value as Record<string, unknown>;

  const physical = Array.isArray(v['physical']) ? (v['physical'] as unknown[]) : [];
  const emotional = Array.isArray(v['emotional']) ? (v['emotional'] as unknown[]) : [];
  const severity = isSymptomSeverityMap(v['severity']) ? (v['severity'] as SymptomSeverityMap) : {};

  const candidate = {
    ...v,
    physical,
    emotional,
    severity,
    date: typeof v['date'] === 'string' ? new Date(v['date']) : v['date'],
    createdAt: typeof v['createdAt'] === 'string' ? new Date(v['createdAt']) : v['createdAt'],
  };

  return isSymptom(candidate) ? (candidate as Symptom) : null;
}

function normalizeToLocalMidnight(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function randomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}
