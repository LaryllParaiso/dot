import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';

import { UserProfile } from '../../core/models';
import { PinService } from '../../core/services/pin.service';
import { ProfileService } from '../../core/services/profile.service';

@Component({
  selector: 'app-settings-privacy-security',
  templateUrl: './privacy-security.page.html',
  styleUrls: ['./privacy-security.page.scss'],
  standalone: false,
})
export class SettingsPrivacySecurityPage {
  profile: UserProfile | null = null;
  hasPin = false;

  private autosaveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly router: Router,
    private readonly alertController: AlertController,
    private readonly profileService: ProfileService,
    private readonly pinService: PinService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    this.profile = await this.profileService.getOrCreateProfile();
    this.hasPin = await this.pinService.isPinSet();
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

  get pinEnabledModel(): boolean {
    return !!this.profile?.settings.pinEnabled;
  }

  set pinEnabledModel(value: boolean) {
    void this.setPinEnabled(value);
  }

  private async setPinEnabled(value: boolean): Promise<void> {
    if (!this.profile) return;

    const current = !!this.profile.settings.pinEnabled;
    if (value === current) return;

    if (value) {
      await this.pinService.setPinLockEnabled(true);
      this.profile = {
        ...this.profile,
        settings: {
          ...this.profile.settings,
          pinEnabled: true,
        },
      };

      const returnUrl = encodeURIComponent('/settings/privacy-security');
      const hasPin = await this.pinService.isPinSet();
      if (hasPin) {
        this.pinService.lock();
        await this.router.navigateByUrl(`/pin?returnUrl=${returnUrl}`);
        return;
      }

      await this.router.navigateByUrl(`/pin?mode=set&returnUrl=${returnUrl}`);
      return;
    }

    // Revert the toggle until the user confirms.
    this.profile = {
      ...this.profile,
      settings: {
        ...this.profile.settings,
        pinEnabled: true,
      },
    };

    await this.disablePin();
  }

  async openPinSetup(): Promise<void> {
    const returnUrl = encodeURIComponent('/settings/privacy-security');
    const hasPin = await this.pinService.isPinSet();
    const mode = hasPin ? 'change' : 'set';
    await this.router.navigateByUrl(`/pin?mode=${mode}&returnUrl=${returnUrl}`);
  }

  async removePin(): Promise<void> {
    if (!this.hasPin) return;

    const alert = await this.alertController.create({
      header: 'Remove PIN?',
      message: 'This will remove the PIN lock from this app on this device.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Remove',
          role: 'destructive',
          handler: () => {
            void this.removePinConfirmed();
          },
        },
      ],
    });

    await alert.present();
  }

  private async disablePinConfirmed(): Promise<void> {
    if (!this.profile) return;
    await this.pinService.setPinLockEnabled(false);
    this.profile = {
      ...this.profile,
      settings: {
        ...this.profile.settings,
        pinEnabled: false,
      },
    };
  }

  private async disablePin(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Turn off PIN lock?',
      message: 'This will stop requiring a PIN to open the app on this device.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
            // No-op. Toggle is already reverted.
          },
        },
        {
          text: 'Turn off',
          role: 'destructive',
          handler: () => {
            void this.disablePinConfirmed();
          },
        },
      ],
    });

    await alert.present();
  }

  private async removePinConfirmed(): Promise<void> {
    await this.pinService.clearPin();
    this.hasPin = await this.pinService.isPinSet();
    const p = await this.profileService.getOrCreateProfile();
    this.profile = p;
  }

  onChange(): void {
    if (!this.profile) return;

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

    const normalized = normalizeProfile(this.profile);
    this.profile = normalized;

    await this.profileService.upsertProfile(normalized);
  }
}

function normalizeProfile(profile: UserProfile): UserProfile {
  const securityQuestion = normalizeOptionalString(profile.settings.securityQuestion);
  const securityAnswer = normalizeOptionalString(profile.settings.securityAnswer);

  return {
    ...profile,
    settings: {
      ...profile.settings,
      securityQuestion,
      securityAnswer,
    },
  };
}

function normalizeOptionalString(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const v = String(value).trim();
  return v.length ? v : undefined;
}
