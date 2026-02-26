import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';

import {
  Cycle,
  Prediction,
  Symptom,
  UserProfile,
  isFlowLevel,
  isMoodType,
  isNotificationPreferences,
  isPhysicalSymptomType,
  isPredictionConfidence,
  isSymptomSeverityMap,
  isUserSettings,
} from '../models';
import { CycleService } from './cycle.service';
import { DatabaseService } from './database.service';
import { PredictionService } from './prediction.service';
import { ProfileService } from './profile.service';
import { StorageService } from './storage.service';
import { SymptomService } from './symptom.service';
import { UserContextService } from './user-context.service';

type StoredUserProfile = Omit<UserProfile, 'lastBackup'> & { lastBackup?: string };

type StoredCycle = Omit<Cycle, 'startDate' | 'endDate' | 'createdAt' | 'updatedAt'> & {
  startDate: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
};

type StoredSymptom = Omit<Symptom, 'date' | 'createdAt'> & {
  date: string;
  createdAt: string;
};

type StoredPrediction = Omit<Prediction, 'predictedStartDate' | 'predictedEndDate' | 'fertileWindowStart' | 'fertileWindowEnd' | 'createdAt'> & {
  predictedStartDate: string;
  predictedEndDate: string;
  fertileWindowStart?: string;
  fertileWindowEnd?: string;
  createdAt: string;
};

type BackupPayloadV1 = {
  version: 1;
  exportedAt: string;
  userId: string;
  profile: StoredUserProfile;
  cycles: StoredCycle[];
  symptoms: StoredSymptom[];
  prediction: StoredPrediction | null;
};

@Injectable({
  providedIn: 'root',
})
export class BackupService {
  constructor(
    private readonly userContextService: UserContextService,
    private readonly profileService: ProfileService,
    private readonly cycleService: CycleService,
    private readonly symptomService: SymptomService,
    private readonly predictionService: PredictionService,
    private readonly storageService: StorageService,
    private readonly databaseService: DatabaseService,
  ) {}

  async exportBackupText(): Promise<string> {
    const userId = await this.userContextService.getUserId();

    const profile = await this.profileService.getOrCreateProfile();
    const updatedProfile: UserProfile = {
      ...profile,
      lastBackup: new Date(),
    };
    await this.profileService.upsertProfile(updatedProfile);

    const cycles = await this.cycleService.listCycles();
    const symptomLists = await Promise.all(cycles.map(c => this.symptomService.listByCycleId(c.id)));
    const symptoms = symptomLists.reduce((acc, cur) => acc.concat(cur), [] as Symptom[]);

    const prediction = await this.predictionService.getLatestPrediction();

    const payload: BackupPayloadV1 = {
      version: 1,
      exportedAt: new Date().toISOString(),
      userId,
      profile: profileToStored({ ...updatedProfile, id: userId }),
      cycles: cycles.map(cycleToStored),
      symptoms: symptoms.map(symptomToStored),
      prediction: prediction ? predictionToStored(prediction) : null,
    };

    return JSON.stringify(payload);
  }

  async restoreFromText(text: string): Promise<void> {
    const payload = parseBackupPayload(text);
    const userId = payload.userId;

    const platform = Capacitor.getPlatform();

    if (platform === 'web') {
      await this.storageService.clear();
      this.storageService.reset();
      await this.storageService.init();
    } else {
      await this.databaseService.init();
      await this.databaseService.clearAllData();
    }

    await this.userContextService.setUserId(userId);

    const profile = storedToProfile(payload.profile, userId);
    await this.profileService.upsertProfile(profile);

    if (platform === 'web') {
      await this.restoreWeb(payload);
      return;
    }

    await this.restoreNative(payload);
  }

  private async restoreWeb(payload: BackupPayloadV1): Promise<void> {
    const userId = payload.userId;

    await this.storageService.init();

    await this.storageService.set(`userProfile:${userId}`, payload.profile);
    await this.storageService.set(`cycles:${userId}`, payload.cycles);

    const byCycleId = groupSymptomsByCycleId(payload.symptoms);
    for (const [cycleId, symptoms] of Object.entries(byCycleId)) {
      await this.storageService.set(`symptoms:${userId}:${cycleId}`, symptoms);
    }

    if (payload.prediction) {
      await this.storageService.setSecure(`prediction:${userId}:latest`, payload.prediction);
    }
  }

  private async restoreNative(payload: BackupPayloadV1): Promise<void> {
    await this.databaseService.init();

    for (const sc of payload.cycles) {
      await this.databaseService.upsertCycle(storedToCycle(sc));
    }

    for (const ss of payload.symptoms) {
      await this.databaseService.upsertSymptom(storedToSymptom(ss));
    }

    if (payload.prediction) {
      await this.databaseService.upsertPrediction(storedToPrediction(payload.prediction));
    }
  }
}

function parseBackupPayload(text: string): BackupPayloadV1 {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('Invalid backup: not valid JSON');
  }

  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid backup: not an object');
  }

  const v = raw as Record<string, unknown>;
  if (v['version'] !== 1) {
    throw new Error('Invalid backup: unsupported version');
  }

  const userId = typeof v['userId'] === 'string' ? v['userId'] : '';
  if (!userId) {
    throw new Error('Invalid backup: missing userId');
  }

  const exportedAt = typeof v['exportedAt'] === 'string' ? v['exportedAt'] : '';
  if (exportedAt && !isValidIsoDateString(exportedAt)) {
    throw new Error('Invalid backup: invalid exportedAt');
  }

  const profile = v['profile'];
  const cycles = v['cycles'];
  const symptoms = v['symptoms'];
  const prediction = v['prediction'];

  const parsedProfile = parseStoredUserProfile(profile);
  const parsedCycles = parseStoredCycles(cycles);
  const parsedSymptoms = parseStoredSymptoms(symptoms);
  const parsedPrediction = parseStoredPrediction(prediction);

  return {
    version: 1,
    exportedAt: exportedAt || new Date().toISOString(),
    userId,
    profile: parsedProfile,
    cycles: parsedCycles,
    symptoms: parsedSymptoms,
    prediction: parsedPrediction,
  };
}

function parseStoredUserProfile(value: unknown): StoredUserProfile {
  const v = asRecord(value, 'profile');

  const id = requireString(v['id'], 'profile.id');
  const age = v['age'];
  if (!(age === undefined || age === null || (typeof age === 'number' && Number.isFinite(age)))) {
    throw new Error('Invalid backup: profile.age');
  }

  const avgCycleLength = requireNumber(v['avgCycleLength'], 'profile.avgCycleLength');
  const avgPeriodDuration = requireNumber(v['avgPeriodDuration'], 'profile.avgPeriodDuration');

  const onboardingCompleted = requireBoolean(v['onboardingCompleted'], 'profile.onboardingCompleted');

  const notificationPreferences = v['notificationPreferences'];
  if (!isNotificationPreferences(notificationPreferences)) {
    throw new Error('Invalid backup: profile.notificationPreferences');
  }

  const settings = v['settings'];
  if (!isUserSettings(settings)) {
    throw new Error('Invalid backup: profile.settings');
  }

  const lastBackup = v['lastBackup'];
  if (!(lastBackup === undefined || (typeof lastBackup === 'string' && isValidIsoDateString(lastBackup)))) {
    throw new Error('Invalid backup: profile.lastBackup');
  }

  return {
    id,
    age: age === undefined || age === null ? undefined : Number(age),
    avgCycleLength,
    avgPeriodDuration,
    notificationPreferences,
    settings,
    onboardingCompleted,
    lastBackup: typeof lastBackup === 'string' ? lastBackup : undefined,
  };
}

function parseStoredCycles(value: unknown): StoredCycle[] {
  if (!Array.isArray(value)) {
    throw new Error('Invalid backup: cycles must be an array');
  }

  return value.map((row, idx) => parseStoredCycle(row, idx));
}

function parseStoredCycle(value: unknown, idx: number): StoredCycle {
  const v = asRecord(value, `cycles[${idx}]`);

  const id = requireString(v['id'], `cycles[${idx}].id`);
  const startDate = requireIso(v['startDate'], `cycles[${idx}].startDate`);

  const endDateRaw = v['endDate'];
  const endDate = endDateRaw === undefined || endDateRaw === null ? undefined : requireIso(endDateRaw, `cycles[${idx}].endDate`);

  const flowLevelRaw = v['flowLevel'];
  if (!isFlowLevel(flowLevelRaw)) {
    throw new Error(`Invalid backup: cycles[${idx}].flowLevel`);
  }

  const cycleLengthRaw = v['cycleLength'];
  if (!(cycleLengthRaw === undefined || cycleLengthRaw === null || (typeof cycleLengthRaw === 'number' && Number.isFinite(cycleLengthRaw)))) {
    throw new Error(`Invalid backup: cycles[${idx}].cycleLength`);
  }

  const isIrregular = requireBoolean(v['isIrregular'], `cycles[${idx}].isIrregular`);

  const notes = v['notes'];
  if (!(notes === undefined || notes === null || typeof notes === 'string')) {
    throw new Error(`Invalid backup: cycles[${idx}].notes`);
  }

  const createdAt = requireIso(v['createdAt'], `cycles[${idx}].createdAt`);
  const updatedAt = requireIso(v['updatedAt'], `cycles[${idx}].updatedAt`);

  return {
    id,
    startDate,
    endDate,
    flowLevel: flowLevelRaw,
    cycleLength: cycleLengthRaw === undefined || cycleLengthRaw === null ? undefined : Number(cycleLengthRaw),
    isIrregular,
    notes: notes === undefined || notes === null ? undefined : String(notes),
    createdAt,
    updatedAt,
  };
}

function parseStoredSymptoms(value: unknown): StoredSymptom[] {
  if (!Array.isArray(value)) {
    throw new Error('Invalid backup: symptoms must be an array');
  }

  return value.map((row, idx) => parseStoredSymptom(row, idx));
}

function parseStoredSymptom(value: unknown, idx: number): StoredSymptom {
  const v = asRecord(value, `symptoms[${idx}]`);

  const id = requireString(v['id'], `symptoms[${idx}].id`);
  const cycleId = requireString(v['cycleId'], `symptoms[${idx}].cycleId`);
  const date = requireIso(v['date'], `symptoms[${idx}].date`);
  const createdAt = requireIso(v['createdAt'], `symptoms[${idx}].createdAt`);

  const flowLevelRaw = v['flowLevel'];
  const flowLevel =
    flowLevelRaw === undefined || flowLevelRaw === null
      ? undefined
      : (isFlowLevel(flowLevelRaw) ? flowLevelRaw : (() => {
          throw new Error(`Invalid backup: symptoms[${idx}].flowLevel`);
        })());

  const physicalRaw = v['physical'];
  if (!Array.isArray(physicalRaw) || !physicalRaw.every(isPhysicalSymptomType)) {
    throw new Error(`Invalid backup: symptoms[${idx}].physical`);
  }

  const emotionalRaw = v['emotional'];
  if (!Array.isArray(emotionalRaw) || !emotionalRaw.every(isMoodType)) {
    throw new Error(`Invalid backup: symptoms[${idx}].emotional`);
  }

  const severity = v['severity'];
  if (!isSymptomSeverityMap(severity)) {
    throw new Error(`Invalid backup: symptoms[${idx}].severity`);
  }

  const notes = v['notes'];
  if (!(notes === undefined || notes === null || typeof notes === 'string')) {
    throw new Error(`Invalid backup: symptoms[${idx}].notes`);
  }

  return {
    id,
    cycleId,
    date,
    flowLevel,
    physical: physicalRaw,
    emotional: emotionalRaw,
    severity,
    notes: notes === undefined || notes === null ? undefined : String(notes),
    createdAt,
  };
}

function parseStoredPrediction(value: unknown): StoredPrediction | null {
  if (value === null || value === undefined) return null;
  const v = asRecord(value, 'prediction');

  const id = requireString(v['id'], 'prediction.id');
  const predictedStartDate = requireIso(v['predictedStartDate'], 'prediction.predictedStartDate');
  const predictedEndDate = requireIso(v['predictedEndDate'], 'prediction.predictedEndDate');

  const confidence = v['confidence'];
  if (!isPredictionConfidence(confidence)) {
    throw new Error('Invalid backup: prediction.confidence');
  }

  const fertileWindowStartRaw = v['fertileWindowStart'];
  const fertileWindowStart = fertileWindowStartRaw === undefined || fertileWindowStartRaw === null ? undefined : requireIso(fertileWindowStartRaw, 'prediction.fertileWindowStart');

  const fertileWindowEndRaw = v['fertileWindowEnd'];
  const fertileWindowEnd = fertileWindowEndRaw === undefined || fertileWindowEndRaw === null ? undefined : requireIso(fertileWindowEndRaw, 'prediction.fertileWindowEnd');

  const basedOnCyclesRaw = v['basedOnCycles'];
  if (!Array.isArray(basedOnCyclesRaw) || !basedOnCyclesRaw.every(x => typeof x === 'string')) {
    throw new Error('Invalid backup: prediction.basedOnCycles');
  }

  const createdAt = requireIso(v['createdAt'], 'prediction.createdAt');

  return {
    id,
    predictedStartDate,
    predictedEndDate,
    confidence,
    fertileWindowStart,
    fertileWindowEnd,
    basedOnCycles: basedOnCyclesRaw,
    createdAt,
  };
}

function asRecord(value: unknown, path: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Invalid backup: ${path} must be an object`);
  }
  return value as Record<string, unknown>;
}

function requireString(value: unknown, path: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Invalid backup: ${path}`);
  }
  return value;
}

function requireNumber(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Invalid backup: ${path}`);
  }
  return value;
}

function requireBoolean(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') {
    throw new Error(`Invalid backup: ${path}`);
  }
  return value;
}

function requireIso(value: unknown, path: string): string {
  if (typeof value !== 'string' || !isValidIsoDateString(value)) {
    throw new Error(`Invalid backup: ${path}`);
  }
  return value;
}

function isValidIsoDateString(value: string): boolean {
  const d = new Date(value);
  return !Number.isNaN(d.getTime());
}

function profileToStored(profile: UserProfile): StoredUserProfile {
  const { lastBackup, ...rest } = profile;
  return {
    ...rest,
    ...(lastBackup ? { lastBackup: lastBackup.toISOString() } : {}),
  };
}

function storedToProfile(profile: StoredUserProfile, userId: string): UserProfile {
  const lastBackup = typeof profile.lastBackup === 'string' ? new Date(profile.lastBackup) : undefined;

  const notificationPreferences = (profile as unknown as UserProfile).notificationPreferences;
  if (notificationPreferences && !notificationPreferences.symptomReminderTime) {
    notificationPreferences.symptomReminderTime = '20:00';
  }

  return {
    ...(profile as Omit<UserProfile, 'lastBackup'>),
    id: userId,
    lastBackup: lastBackup && !Number.isNaN(lastBackup.getTime()) ? lastBackup : undefined,
  };
}

function cycleToStored(cycle: Cycle): StoredCycle {
  const { startDate, endDate, createdAt, updatedAt, ...rest } = cycle;
  return {
    ...rest,
    startDate: startDate.toISOString(),
    ...(endDate ? { endDate: endDate.toISOString() } : {}),
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
}

function storedToCycle(stored: StoredCycle): Cycle {
  return {
    ...stored,
    startDate: new Date(stored.startDate),
    endDate: stored.endDate ? new Date(stored.endDate) : undefined,
    createdAt: new Date(stored.createdAt),
    updatedAt: new Date(stored.updatedAt),
  };
}

function symptomToStored(symptom: Symptom): StoredSymptom {
  const { date, createdAt, ...rest } = symptom;
  return {
    ...rest,
    date: date.toISOString(),
    createdAt: createdAt.toISOString(),
  };
}

function storedToSymptom(stored: StoredSymptom): Symptom {
  return {
    ...stored,
    date: new Date(stored.date),
    createdAt: new Date(stored.createdAt),
  };
}

function predictionToStored(prediction: Prediction): StoredPrediction {
  const {
    predictedStartDate,
    predictedEndDate,
    fertileWindowStart,
    fertileWindowEnd,
    createdAt,
    ...rest
  } = prediction;

  return {
    ...rest,
    predictedStartDate: predictedStartDate.toISOString(),
    predictedEndDate: predictedEndDate.toISOString(),
    ...(fertileWindowStart ? { fertileWindowStart: fertileWindowStart.toISOString() } : {}),
    ...(fertileWindowEnd ? { fertileWindowEnd: fertileWindowEnd.toISOString() } : {}),
    createdAt: createdAt.toISOString(),
  };
}

function storedToPrediction(stored: StoredPrediction): Prediction {
  return {
    ...stored,
    predictedStartDate: new Date(stored.predictedStartDate),
    predictedEndDate: new Date(stored.predictedEndDate),
    fertileWindowStart: stored.fertileWindowStart ? new Date(stored.fertileWindowStart) : undefined,
    fertileWindowEnd: stored.fertileWindowEnd ? new Date(stored.fertileWindowEnd) : undefined,
    createdAt: new Date(stored.createdAt),
  };
}

function groupSymptomsByCycleId(symptoms: StoredSymptom[]): Record<string, StoredSymptom[]> {
  const out: Record<string, StoredSymptom[]> = {};

  for (const s of symptoms) {
    const cycleId = String((s as Record<string, unknown>)['cycleId'] ?? '');
    if (!cycleId) continue;
    if (!out[cycleId]) out[cycleId] = [];
    out[cycleId].push(s);
  }

  for (const [cycleId, list] of Object.entries(out)) {
    list.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    out[cycleId] = list;
  }

  return out;
}
