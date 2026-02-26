import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { UserProfile } from '../../core/models';
import { ProfileService } from '../../core/services/profile.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false,
})
export class ProfilePage {
  profile: UserProfile | null = null;
  isSaving = false;

  private autosaveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly router: Router,
    private readonly profileService: ProfileService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    const p = await this.profileService.getOrCreateProfile();
    this.profile = p;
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

    if (this.autosaveTimer) clearTimeout(this.autosaveTimer);
    this.autosaveTimer = setTimeout(() => {
      this.autosaveTimer = null;
      void this.flushAutosave();
    }, 400);
  }

  private async flushAutosave(): Promise<void> {
    if (!this.profile) return;

    const normalized = normalizeProfile(this.profile);
    this.profile = normalized;

    this.isSaving = true;
    try {
      await this.profileService.upsertProfile(normalized);
    } catch {
    } finally {
      this.isSaving = false;
    }
  }
}

function normalizeProfile(profile: UserProfile): UserProfile {
  return {
    ...profile,
    age: normalizeOptionalInt(profile.age),
    avgCycleLength: normalizeInt(profile.avgCycleLength, 28, 10, 60),
    avgPeriodDuration: normalizeInt(profile.avgPeriodDuration, 5, 1, 14),
  };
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
