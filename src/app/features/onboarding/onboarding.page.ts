import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { addDays } from 'date-fns';

import { CalendarStartDay, ThemePreference, UserProfile } from '../../core/models';
import { CycleService } from '../../core/services/cycle.service';
import { PinService } from '../../core/services/pin.service';
import { ProfileService } from '../../core/services/profile.service';
import { StorageService } from '../../core/services/storage.service';

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
  standalone: false,
})
export class OnboardingPage {
  step = 0;

  lastPeriodStartIso = new Date().toISOString().slice(0, 10);

  age: number | null = null;
  avgCycleLength = 28;
  avgPeriodDuration = 5;

  showFertileWindow = false;
  irregularMode = false;
  calendarStartDay: CalendarStartDay = 0;
  theme: ThemePreference = 'light';

  notificationEnabled = true;
  daysBefore = 3;
  symptomReminder = false;
  reminderTime = '09:00';

  isSaving = false;

  constructor(
    private readonly router: Router,
    private readonly cycleService: CycleService,
    private readonly pinService: PinService,
    private readonly profileService: ProfileService,
    private readonly storageService: StorageService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    const profile = await this.profileService.getOrCreateProfile();
    this.loadFromProfile(profile);
  }

  back(): void {
    this.step = Math.max(0, this.step - 1);
  }

  next(): void {
    this.step = Math.min(3, this.step + 1);
  }

  async finish(): Promise<void> {
    this.isSaving = true;
    try {
      const base = await this.profileService.getOrCreateProfile();

      const profile: UserProfile = {
        ...base,
        age: normalizeOptionalInt(this.age),
        avgCycleLength: normalizeInt(this.avgCycleLength, 28, 10, 60),
        avgPeriodDuration: normalizeInt(this.avgPeriodDuration, 5, 1, 14),
        onboardingCompleted: true,
        settings: {
          ...base.settings,
          theme: this.theme,
          showFertileWindow: this.showFertileWindow,
          irregularMode: this.irregularMode,
          calendarStartDay: this.calendarStartDay,
        },
        notificationPreferences: {
          enabled: this.notificationEnabled,
          daysBefore: normalizeInt(this.daysBefore, 3, 1, 7),
          symptomReminder: this.symptomReminder,
          reminderTime: this.reminderTime,
        },
      };

      await this.profileService.upsertProfile(profile);
      await this.storageService.set('onboardingCompleted', true);

      await this.seedInitialCycleIfNeeded();

      const hasPin = await this.pinService.isPinSet();
      if (hasPin) {
        await this.router.navigateByUrl('/home', { replaceUrl: true });
        return;
      }

      await this.router.navigateByUrl('/pin?mode=set&returnUrl=%2Fhome', { replaceUrl: true });
    } finally {
      this.isSaving = false;
    }
  }

  private async seedInitialCycleIfNeeded(): Promise<void> {
    const existing = await this.cycleService.listCycles();
    if (existing.length) return;

    const start = parseIsoDateLocal(this.lastPeriodStartIso);
    if (!start) return;

    const today = startOfDayLocal(new Date());
    const duration = Math.min(14, Math.max(1, Math.floor(Number(this.avgPeriodDuration) || 5)));
    const end = startOfDayLocal(addDays(start, duration - 1));

    if (start.getTime() > today.getTime()) return;

    // If we're still within the reported duration, keep the cycle active (no end date yet).
    // Otherwise, create a completed cycle so history/predictions work immediately.
    await this.cycleService.startPeriod({ startDate: start });
    if (today.getTime() > end.getTime()) {
      await this.cycleService.endActiveCycle({ endDate: end });
    }
  }

  private loadFromProfile(profile: UserProfile): void {
    this.age = typeof profile.age === 'number' ? profile.age : null;
    this.avgCycleLength = profile.avgCycleLength;
    this.avgPeriodDuration = profile.avgPeriodDuration;

    this.showFertileWindow = profile.settings.showFertileWindow;
    this.irregularMode = profile.settings.irregularMode;
    this.calendarStartDay = profile.settings.calendarStartDay;
    this.theme = profile.settings.theme;

    this.notificationEnabled = profile.notificationPreferences.enabled;
    this.daysBefore = profile.notificationPreferences.daysBefore;
    this.symptomReminder = profile.notificationPreferences.symptomReminder;
    this.reminderTime = profile.notificationPreferences.reminderTime;
  }
}

function normalizeOptionalInt(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  if (!Number.isFinite(n)) return undefined;
  return Math.floor(n);
}

function normalizeInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = Number(value);
  const v = Number.isFinite(n) ? Math.floor(n) : fallback;
  return Math.min(max, Math.max(min, v));
}

function parseIsoDateLocal(value: string): Date | null {
  const m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec((value ?? '').trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null;
  const d = new Date(year, month - 1, day);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfDayLocal(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}
