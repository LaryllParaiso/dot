import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';

import { NotificationPreferences, UserProfile, UserSettings, isUserProfile } from '../models';
import { DatabaseService } from './database.service';
import { StorageService } from './storage.service';
import { UserContextService } from './user-context.service';

type StoredUserProfile = Omit<UserProfile, 'lastBackup'> & {
  lastBackup?: string;
};

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly storageService: StorageService,
    private readonly userContextService: UserContextService,
  ) {}

  async getProfile(): Promise<UserProfile | null> {
    const userId = await this.userContextService.getUserId();

    if (Capacitor.getPlatform() === 'web') {
      await this.storageService.init();
      const raw = await this.storageService.get<StoredUserProfile>(storageKey(userId));
      return storedToProfile(raw);
    }

    await this.databaseService.init();
    return this.databaseService.getUserProfile(userId);
  }

  async getOrCreateProfile(): Promise<UserProfile> {
    const userId = await this.userContextService.getUserId();
    const existing = await this.getProfile();
    if (existing) return existing;

    const profile: UserProfile = {
      id: userId,
      age: undefined,
      avgCycleLength: 28,
      avgPeriodDuration: 5,
      notificationPreferences: defaultNotificationPreferences(),
      settings: defaultUserSettings(),
      onboardingCompleted: false,
      lastBackup: undefined,
    };

    await this.upsertProfile(profile);
    return profile;
  }

  async upsertProfile(profile: UserProfile): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      await this.storageService.init();
      await this.storageService.set(storageKey(profile.id), profileToStored(profile));
      return;
    }

    await this.databaseService.init();
    await this.databaseService.upsertUserProfile(profile);
  }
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

function storageKey(userId: string): string {
  return `userProfile:${userId}`;
}

function profileToStored(profile: UserProfile): StoredUserProfile {
  return {
    ...profile,
    lastBackup: profile.lastBackup ? profile.lastBackup.toISOString() : undefined,
  };
}

function storedToProfile(value: unknown): UserProfile | null {
  if (!value || typeof value !== 'object') return null;

  const v = value as Record<string, unknown>;
  const lastBackup = typeof v['lastBackup'] === 'string' ? new Date(v['lastBackup']) : undefined;

  const candidate = {
    ...v,
    lastBackup,
  };

  if (!isUserProfile(candidate)) return null;
  const profile = candidate as UserProfile;

  if (!profile.notificationPreferences.symptomReminderTime) {
    profile.notificationPreferences.symptomReminderTime = '20:00';
  }

  return profile;
}
