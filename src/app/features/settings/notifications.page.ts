import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { UserProfile } from '../../core/models';
import { NotificationService } from '../../core/services/notification.service';
import { PredictionService } from '../../core/services/prediction.service';
import { ProfileService } from '../../core/services/profile.service';

@Component({
  selector: 'app-settings-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
  standalone: false,
})
export class SettingsNotificationsPage {
  profile: UserProfile | null = null;
  isSaving = false;
  error = '';

  private autosaveTimer: ReturnType<typeof setTimeout> | null = null;
  private lastEnabled = false;
  private requestPermissionOnNextSave = false;

  constructor(
    private readonly router: Router,
    private readonly profileService: ProfileService,
    private readonly predictionService: PredictionService,
    private readonly notificationService: NotificationService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    this.profile = await this.profileService.getOrCreateProfile();
    this.lastEnabled = !!this.profile.notificationPreferences.enabled;
  }

  ionViewWillLeave(): void {
    if (this.autosaveTimer) {
      clearTimeout(this.autosaveTimer);
      this.autosaveTimer = null;
      void this.flushAutosave();
    }
  }

  back(): void {
    void this.router.navigateByUrl('/settings');
  }

  onChange(): void {
    if (!this.profile) return;

    const enabled = !!this.profile.notificationPreferences.enabled;
    if (enabled && !this.lastEnabled) {
      this.requestPermissionOnNextSave = true;
    }

    if (this.autosaveTimer) {
      clearTimeout(this.autosaveTimer);
    }

    this.autosaveTimer = setTimeout(() => {
      this.autosaveTimer = null;
      void this.flushAutosave();
    }, 400);
  }

  private async flushAutosave(): Promise<void> {
    if (!this.profile) return;

    const requestPermission = this.requestPermissionOnNextSave;
    this.requestPermissionOnNextSave = false;

    const normalized = normalizeProfile(this.profile);
    this.profile = normalized;

    this.isSaving = true;
    this.error = '';
    try {
      await this.profileService.upsertProfile(normalized);

      let prediction = await this.predictionService.getLatestPrediction();
      if (!prediction) {
        prediction = await this.predictionService.recomputeAndSave();
      }

      await this.notificationService.syncWith(normalized, prediction, requestPermission);
      this.lastEnabled = !!normalized.notificationPreferences.enabled;
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
      this.requestPermissionOnNextSave = this.requestPermissionOnNextSave || requestPermission;
    } finally {
      this.isSaving = false;
    }
  }
}

function normalizeProfile(profile: UserProfile): UserProfile {
  const reminderTime = normalizeTime(profile.notificationPreferences.reminderTime, '09:00');
  const symptomReminderTime = normalizeTime(profile.notificationPreferences.symptomReminderTime, '20:00');

  return {
    ...profile,
    notificationPreferences: {
      ...profile.notificationPreferences,
      daysBefore: normalizeInt(profile.notificationPreferences.daysBefore, 3, 1, 7),
      reminderTime,
      symptomReminderTime,
    },
  };
}

function normalizeTime(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value) ? value : fallback;
}

function normalizeInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = Number(value);
  const v = Number.isFinite(n) ? Math.floor(n) : fallback;
  return Math.min(max, Math.max(min, v));
}
