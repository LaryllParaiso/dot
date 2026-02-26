import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection,
} from '@capacitor-community/sqlite';

import {
  CalendarStartDay,
  Cycle,
  FlowLevel,
  MoodType,
  NotificationPreferences,
  PhysicalSymptomType,
  Prediction,
  PredictionConfidence,
  Symptom,
  SymptomKey,
  SymptomSeverityMap,
  ThemePreference,
  UserProfile,
  UserSettings,
  isFlowLevel,
  isMoodType,
  isPhysicalSymptomType,
  isSeverity,
} from '../models';

type SqlValue = string | number | null;

@Injectable({
  providedIn: 'root',
})
export class DatabaseService {
  private readonly dbName = 'dot';
  private readonly schemaVersion = 4;

  private readonly sqlite = new SQLiteConnection(CapacitorSQLite);
  private db: SQLiteDBConnection | null = null;
  private initPromise: Promise<void> | null = null;

  init(): Promise<void> {
    if (this.initPromise) return this.initPromise;
    this.initPromise = this.initInternal();
    return this.initPromise;
  }

  async close(): Promise<void> {
    if (!this.db) return;

    const dbName = this.dbName;
    await this.db.close();
    await this.sqlite.closeConnection(dbName, false);
    this.db = null;
    this.initPromise = null;
  }

  private async initInternal(): Promise<void> {
    try {
      if (Capacitor.getPlatform() === 'web') {
        return;
      }

      const db = await this.getOrCreateConnection();
      await db.open();
      await db.execute('PRAGMA foreign_keys = ON;');
      await this.migrate(db);

      this.db = db;
    } catch (err) {
      console.error('Database init failed', err);
      throw err;
    }
  }

  private async getOrCreateConnection(): Promise<SQLiteDBConnection> {
    const isConn = await this.sqlite.isConnection(this.dbName, false);
    if (isConn.result) {
      return this.sqlite.retrieveConnection(this.dbName, false);
    }

    return this.sqlite.createConnection(
      this.dbName,
      false,
      'no-encryption',
      this.schemaVersion,
      false,
    );
  }

  private async migrate(db: SQLiteDBConnection): Promise<void> {
    const currentVersion = await this.getUserVersion(db);

    if (currentVersion < 1) {
      await this.createSchemaV1(db);
      await this.setUserVersion(db, 1);
    }

    if (currentVersion < 2) {
      try {
        await db.execute('ALTER TABLE settings ADD COLUMN security_question TEXT;');
      } catch {
      }

      try {
        await db.execute('ALTER TABLE settings ADD COLUMN security_answer TEXT;');
      } catch {
      }

      await this.setUserVersion(db, 2);
    }

    if (currentVersion < 3) {
      try {
        await db.execute("ALTER TABLE settings ADD COLUMN symptom_reminder_time TEXT;");
      } catch {
      }

      try {
        await db.execute("UPDATE settings SET symptom_reminder_time = '20:00' WHERE symptom_reminder_time IS NULL;");
      } catch {
      }

      await this.setUserVersion(db, 3);
    }

    if (currentVersion < 4) {
      try {
        await db.execute('ALTER TABLE symptoms ADD COLUMN flow_level TEXT;');
      } catch {
      }

      await this.setUserVersion(db, 4);
    }
  }

  private async getUserVersion(db: SQLiteDBConnection): Promise<number> {
    const res = await db.query('PRAGMA user_version;');
    const raw = res.values?.[0]?.user_version;
    return typeof raw === 'number' ? raw : 0;
  }

  private async setUserVersion(db: SQLiteDBConnection, version: number): Promise<void> {
    await db.execute(`PRAGMA user_version = ${version};`);
  }

  private async createSchemaV1(db: SQLiteDBConnection): Promise<void> {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS user_profile (
        id TEXT PRIMARY KEY NOT NULL,
        age INTEGER,
        avg_cycle_length INTEGER NOT NULL,
        avg_period_duration INTEGER NOT NULL,
        onboarding_completed INTEGER NOT NULL,
        last_backup TEXT
      );

      CREATE TABLE IF NOT EXISTS settings (
        user_id TEXT PRIMARY KEY NOT NULL,
        pin_enabled INTEGER NOT NULL,
        pin_hash TEXT,
        biometric_enabled INTEGER NOT NULL,
        theme TEXT NOT NULL,
        show_fertile_window INTEGER NOT NULL,
        irregular_mode INTEGER NOT NULL,
        calendar_start_day INTEGER NOT NULL,
        notification_enabled INTEGER NOT NULL,
        notification_days_before INTEGER NOT NULL,
        symptom_reminder INTEGER NOT NULL,
        reminder_time TEXT NOT NULL,
        symptom_reminder_time TEXT NOT NULL DEFAULT '20:00',
        FOREIGN KEY(user_id) REFERENCES user_profile(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS cycles (
        id TEXT PRIMARY KEY NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT,
        flow_level TEXT NOT NULL,
        cycle_length INTEGER,
        is_irregular INTEGER NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_cycles_start_date ON cycles(start_date);

      CREATE TABLE IF NOT EXISTS symptoms (
        id TEXT PRIMARY KEY NOT NULL,
        cycle_id TEXT NOT NULL,
        date TEXT NOT NULL,
        flow_level TEXT,
        physical_json TEXT NOT NULL,
        emotional_json TEXT NOT NULL,
        severity_json TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY(cycle_id) REFERENCES cycles(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_symptoms_cycle_id ON symptoms(cycle_id);
      CREATE INDEX IF NOT EXISTS idx_symptoms_date ON symptoms(date);

      CREATE TABLE IF NOT EXISTS predictions (
        id TEXT PRIMARY KEY NOT NULL,
        predicted_start_date TEXT NOT NULL,
        predicted_end_date TEXT NOT NULL,
        confidence TEXT NOT NULL,
        fertile_window_start TEXT,
        fertile_window_end TEXT,
        based_on_cycles_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_predictions_created_at ON predictions(created_at);
    `);
  }

  private async getDb(): Promise<SQLiteDBConnection> {
    await this.init();
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    return this.db;
  }

  async upsertUserProfile(profile: UserProfile): Promise<void> {
    const db = await this.getDb();

    await db.run(
      `INSERT INTO user_profile (id, age, avg_cycle_length, avg_period_duration, onboarding_completed, last_backup)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         age=excluded.age,
         avg_cycle_length=excluded.avg_cycle_length,
         avg_period_duration=excluded.avg_period_duration,
         onboarding_completed=excluded.onboarding_completed,
         last_backup=excluded.last_backup`,
      [
        profile.id,
        typeof profile.age === 'number' ? Math.floor(profile.age) : null,
        Math.floor(profile.avgCycleLength),
        Math.floor(profile.avgPeriodDuration),
        boolToInt(profile.onboardingCompleted),
        toIso(profile.lastBackup),
      ],
    );

    await this.upsertSettings(profile.id, profile.settings, profile.notificationPreferences);
  }

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const db = await this.getDb();

    const profileRes = await db.query('SELECT * FROM user_profile WHERE id = ? LIMIT 1', [userId]);
    const base = profileRes.values?.[0];
    if (!base) return null;

    const settingsRes = await db.query('SELECT * FROM settings WHERE user_id = ? LIMIT 1', [userId]);
    const settingsRow = settingsRes.values?.[0];

    const notificationPreferences = settingsRow
      ? rowToNotificationPreferences(settingsRow)
      : defaultNotificationPreferences();

    const settings = settingsRow ? rowToUserSettings(settingsRow) : defaultUserSettings();

    return {
      id: String(base.id),
      age: base.age === null || base.age === undefined ? undefined : Number(base.age),
      avgCycleLength: Number(base.avg_cycle_length),
      avgPeriodDuration: Number(base.avg_period_duration),
      notificationPreferences,
      settings,
      onboardingCompleted: intToBool(base.onboarding_completed),
      lastBackup: fromIso(base.last_backup),
    };
  }

  async upsertSettings(
    userId: string,
    settings: UserSettings,
    notificationPreferences: NotificationPreferences,
  ): Promise<void> {
    const db = await this.getDb();

    await db.run(
      `INSERT INTO settings (
         user_id,
         pin_enabled,
         pin_hash,
         biometric_enabled,
         theme,
         show_fertile_window,
         irregular_mode,
         calendar_start_day,
         notification_enabled,
         notification_days_before,
         symptom_reminder,
         reminder_time,
         symptom_reminder_time,
         security_question,
         security_answer
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         pin_enabled=excluded.pin_enabled,
         pin_hash=excluded.pin_hash,
         biometric_enabled=excluded.biometric_enabled,
         theme=excluded.theme,
         show_fertile_window=excluded.show_fertile_window,
         irregular_mode=excluded.irregular_mode,
         calendar_start_day=excluded.calendar_start_day,
         notification_enabled=excluded.notification_enabled,
         notification_days_before=excluded.notification_days_before,
         symptom_reminder=excluded.symptom_reminder,
         reminder_time=excluded.reminder_time,
         symptom_reminder_time=excluded.symptom_reminder_time,
         security_question=excluded.security_question,
         security_answer=excluded.security_answer`,
      [
        userId,
        boolToInt(settings.pinEnabled),
        settings.pinHash ?? null,
        boolToInt(settings.biometricEnabled),
        settings.theme,
        boolToInt(settings.showFertileWindow),
        boolToInt(settings.irregularMode),
        settings.calendarStartDay,
        boolToInt(notificationPreferences.enabled),
        Math.floor(notificationPreferences.daysBefore),
        boolToInt(notificationPreferences.symptomReminder),
        notificationPreferences.reminderTime,
        notificationPreferences.symptomReminderTime ?? '20:00',
        settings.securityQuestion ?? null,
        settings.securityAnswer ?? null,
      ],
    );
  }

  async upsertCycle(cycle: Cycle): Promise<void> {
    const db = await this.getDb();

    await db.run(
      `INSERT INTO cycles (
         id, start_date, end_date, flow_level, cycle_length, is_irregular, notes, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         start_date=excluded.start_date,
         end_date=excluded.end_date,
         flow_level=excluded.flow_level,
         cycle_length=excluded.cycle_length,
         is_irregular=excluded.is_irregular,
         notes=excluded.notes,
         updated_at=excluded.updated_at`,
      [
        cycle.id,
        toIsoRequired(cycle.startDate),
        toIso(cycle.endDate),
        cycle.flowLevel,
        cycle.cycleLength === undefined ? null : Math.floor(cycle.cycleLength),
        boolToInt(cycle.isIrregular),
        cycle.notes ?? null,
        toIsoRequired(cycle.createdAt),
        toIsoRequired(cycle.updatedAt),
      ],
    );
  }

  async listCycles(): Promise<Cycle[]> {
    const db = await this.getDb();
    const res = await db.query('SELECT * FROM cycles ORDER BY start_date ASC');
    const rows = res.values ?? [];
    return rows.map(rowToCycle);
  }

  async deleteCycle(cycleId: string): Promise<void> {
    const db = await this.getDb();
    await db.run('DELETE FROM cycles WHERE id = ?', [cycleId]);
  }

  async upsertSymptom(symptom: Symptom): Promise<void> {
    const db = await this.getDb();

    await db.run(
      `INSERT INTO symptoms (
         id, cycle_id, date, flow_level, physical_json, emotional_json, severity_json, notes, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         cycle_id=excluded.cycle_id,
         date=excluded.date,
         flow_level=excluded.flow_level,
         physical_json=excluded.physical_json,
         emotional_json=excluded.emotional_json,
         severity_json=excluded.severity_json,
         notes=excluded.notes`,
      [
        symptom.id,
        symptom.cycleId,
        toIsoRequired(symptom.date),
        symptom.flowLevel ?? null,
        JSON.stringify(symptom.physical),
        JSON.stringify(symptom.emotional),
        JSON.stringify(symptom.severity ?? {}),
        symptom.notes ?? null,
        toIsoRequired(symptom.createdAt),
      ],
    );
  }

  async listSymptomsByCycleId(cycleId: string): Promise<Symptom[]> {
    const db = await this.getDb();
    const res = await db.query('SELECT * FROM symptoms WHERE cycle_id = ? ORDER BY date ASC', [cycleId]);
    const rows = res.values ?? [];
    return rows.map(rowToSymptom);
  }

  async deleteSymptom(symptomId: string): Promise<void> {
    const db = await this.getDb();
    await db.run('DELETE FROM symptoms WHERE id = ?', [symptomId]);
  }

  async upsertPrediction(prediction: Prediction): Promise<void> {
    const db = await this.getDb();

    await db.run(
      `INSERT INTO predictions (
         id, predicted_start_date, predicted_end_date, confidence, fertile_window_start, fertile_window_end, based_on_cycles_json, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         predicted_start_date=excluded.predicted_start_date,
         predicted_end_date=excluded.predicted_end_date,
         confidence=excluded.confidence,
         fertile_window_start=excluded.fertile_window_start,
         fertile_window_end=excluded.fertile_window_end,
         based_on_cycles_json=excluded.based_on_cycles_json`,
      [
        prediction.id,
        toIsoRequired(prediction.predictedStartDate),
        toIsoRequired(prediction.predictedEndDate),
        prediction.confidence,
        toIso(prediction.fertileWindowStart),
        toIso(prediction.fertileWindowEnd),
        JSON.stringify(prediction.basedOnCycles),
        toIsoRequired(prediction.createdAt),
      ],
    );
  }

  async getLatestPrediction(): Promise<Prediction | null> {
    const db = await this.getDb();
    const res = await db.query('SELECT * FROM predictions ORDER BY created_at DESC LIMIT 1');
    const row = res.values?.[0];
    return row ? rowToPrediction(row) : null;
  }

  async deletePrediction(predictionId: string): Promise<void> {
    const db = await this.getDb();
    await db.run('DELETE FROM predictions WHERE id = ?', [predictionId]);
  }

  async clearAllData(): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      return;
    }

    const db = await this.getDb();
    await db.run('DELETE FROM predictions');
    await db.run('DELETE FROM symptoms');
    await db.run('DELETE FROM cycles');
    await db.run('DELETE FROM settings');
    await db.run('DELETE FROM user_profile');
  }
}

function boolToInt(value: boolean): number {
  return value ? 1 : 0;
}

function intToBool(value: unknown): boolean {
  return Number(value) === 1;
}

function toIso(date: Date | undefined): string | null {
  if (!date) return null;
  return date.toISOString();
}

function toIsoRequired(date: Date): string {
  return date.toISOString();
}

function fromIso(value: unknown): Date | undefined {
  if (typeof value !== 'string' || value.length === 0) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

function rowToCycle(row: Record<string, SqlValue>): Cycle {
  return {
    id: String(row['id']),
    startDate: new Date(String(row['start_date'])),
    endDate: row['end_date'] ? new Date(String(row['end_date'])) : undefined,
    flowLevel: String(row['flow_level']) as FlowLevel,
    cycleLength: row['cycle_length'] === null ? undefined : Number(row['cycle_length']),
    isIrregular: Number(row['is_irregular']) === 1,
    notes: row['notes'] === null ? undefined : String(row['notes']),
    createdAt: new Date(String(row['created_at'])),
    updatedAt: new Date(String(row['updated_at'])),
  };
}

function rowToSymptom(row: Record<string, SqlValue>): Symptom {
  const physical = safeJsonParseArray<PhysicalSymptomType>(row['physical_json'], isPhysicalSymptomType);
  const emotional = safeJsonParseArray<MoodType>(row['emotional_json'], isMoodType);
  const severity = safeJsonParseSeverityMap(row['severity_json']);

  const flowRaw = row['flow_level'];
  const flowLevel = typeof flowRaw === 'string' && isFlowLevel(flowRaw) ? (flowRaw as FlowLevel) : undefined;

  return {
    id: String(row['id']),
    cycleId: String(row['cycle_id']),
    date: new Date(String(row['date'])),
    flowLevel,
    physical,
    emotional,
    severity,
    notes: row['notes'] === null ? undefined : String(row['notes']),
    createdAt: new Date(String(row['created_at'])),
  };
}

function rowToPrediction(row: Record<string, SqlValue>): Prediction {
  const basedOnCycles = safeJsonParseArray<string>(row['based_on_cycles_json'], isString);

  return {
    id: String(row['id']),
    predictedStartDate: new Date(String(row['predicted_start_date'])),
    predictedEndDate: new Date(String(row['predicted_end_date'])),
    confidence: String(row['confidence']) as PredictionConfidence,
    fertileWindowStart: row['fertile_window_start'] ? new Date(String(row['fertile_window_start'])) : undefined,
    fertileWindowEnd: row['fertile_window_end'] ? new Date(String(row['fertile_window_end'])) : undefined,
    basedOnCycles,
    createdAt: new Date(String(row['created_at'])),
  };
}

function rowToNotificationPreferences(row: Record<string, SqlValue>): NotificationPreferences {
  const rawSymptomTime = row['symptom_reminder_time'];
  const symptomReminderTime = typeof rawSymptomTime === 'string' && rawSymptomTime.length ? rawSymptomTime : '20:00';

  return {
    enabled: Number(row['notification_enabled']) === 1,
    daysBefore: Number(row['notification_days_before']),
    symptomReminder: Number(row['symptom_reminder']) === 1,
    reminderTime: String(row['reminder_time']),
    symptomReminderTime,
  };
}

function rowToUserSettings(row: Record<string, SqlValue>): UserSettings {
  return {
    pinEnabled: Number(row['pin_enabled']) === 1,
    pinHash: row['pin_hash'] === null ? undefined : String(row['pin_hash']),
    biometricEnabled: Number(row['biometric_enabled']) === 1,
    theme: String(row['theme']) as ThemePreference,
    showFertileWindow: Number(row['show_fertile_window']) === 1,
    irregularMode: Number(row['irregular_mode']) === 1,
    calendarStartDay: Number(row['calendar_start_day']) as CalendarStartDay,
    securityQuestion: row['security_question'] === null ? undefined : String(row['security_question']),
    securityAnswer: row['security_answer'] === null ? undefined : String(row['security_answer']),
  };
}

function defaultNotificationPreferences(): NotificationPreferences {
  return {
    enabled: true,
    daysBefore: 3,
    symptomReminder: false,
    reminderTime: '09:00',
    symptomReminderTime: '20:00',
  };
}

function defaultUserSettings(): UserSettings {
  return {
    pinEnabled: false,
    biometricEnabled: false,
    theme: 'light',
    showFertileWindow: false,
    irregularMode: false,
    calendarStartDay: 0,
    securityQuestion: undefined,
    securityAnswer: undefined,
  };
}

function safeJsonParseArray<T>(value: SqlValue, guard: (v: unknown) => v is T): T[] {
  if (typeof value !== 'string') return [];
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(guard);
  } catch {
    return [];
  }
}

function safeJsonParseObject(value: SqlValue): Record<string, unknown> {
  if (typeof value !== 'string') return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function safeJsonParseSeverityMap(value: SqlValue): SymptomSeverityMap {
  const obj = safeJsonParseObject(value);
  const out: SymptomSeverityMap = {};

  for (const [key, raw] of Object.entries(obj)) {
    if (!(isPhysicalSymptomType(key) || isMoodType(key))) continue;
    if (!isSeverity(raw)) continue;
    out[key as SymptomKey] = raw;
  }

  return out;
}

function isString(v: unknown): v is string {
  return typeof v === 'string';
}
