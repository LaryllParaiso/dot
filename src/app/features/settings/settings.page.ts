import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';

import { UserProfile } from '../../core/models';
import { environment } from '../../../environments/environment';
import { BackupService } from '../../core/services/backup.service';
import { NotificationService } from '../../core/services/notification.service';
import { PinService } from '../../core/services/pin.service';
import { PredictionService } from '../../core/services/prediction.service';
import { ProfileService } from '../../core/services/profile.service';
import { StorageService } from '../../core/services/storage.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: false,
})
export class SettingsPage {
  debugTools = environment.debugTools;

  readonly appVersion = '0.0.2';

  profile: UserProfile | null = null;
  hasPin = false;
  isSaving = false;

  showDataManagement = false;

  backupBusy = false;
  backupExportText = '';
  backupImportText = '';
  backupError = '';

  debugBusy = false;
  debugLastTestAt = '';
  debugPendingJson = '';
  debugError = '';

  private autosaveTimer: ReturnType<typeof setTimeout> | null = null;
  private autosaveNeedsPrediction = false;

  private readonly backupImportDraftKey = 'backupImportDraftText';

  constructor(
    private readonly router: Router,
    private readonly alertController: AlertController,
    private readonly toastController: ToastController,
    private readonly profileService: ProfileService,
    private readonly predictionService: PredictionService,
    private readonly notificationService: NotificationService,
    private readonly pinService: PinService,
    private readonly themeService: ThemeService,
    private readonly backupService: BackupService,
    private readonly storageService: StorageService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    const p = await this.profileService.getOrCreateProfile();
    this.profile = p;
    this.hasPin = await this.pinService.isPinSet();
    this.themeService.applyTheme(p.settings.theme);

    const currentText = this.backupImportText.trim();
    if (!currentText.length) {
      const draft = await this.storageService.get<string>(this.backupImportDraftKey);
      if (typeof draft === 'string' && draft.trim().length) {
        this.backupImportText = draft;
      }
    }

    if (this.backupImportText.trim().length) {
      this.showDataManagement = true;
    }
  }

  ionViewWillLeave(): void {
    if (this.autosaveTimer) {
      clearTimeout(this.autosaveTimer);
      this.autosaveTimer = null;
      void this.flushAutosave();
    }
  }

  openNotifications(): void {
    void this.router.navigateByUrl('/settings/notifications');
  }

  openProfile(): void {
    void this.router.navigateByUrl('/profile');
  }

  openEducation(): void {
    void this.router.navigateByUrl('/education');
  }

  openPrivacySecurity(): void {
    void this.router.navigateByUrl('/settings/privacy-security');
  }

  async openPinSetup(): Promise<void> {
    const returnUrl = encodeURIComponent('/settings');
    const mode = this.hasPin ? 'change' : 'set';
    await this.router.navigateByUrl(`/pin?mode=${mode}&returnUrl=${returnUrl}`);
  }

  toggleData(): void {
    this.showDataManagement = !this.showDataManagement;
  }

  openBackupFilePicker(input: HTMLInputElement): void {
    input.value = '';
    input.click();
  }

  async onBackupFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) return;

    this.backupError = '';

    try {
      const text = await file.text();
      this.backupImportText = text;
      await this.storageService.set(this.backupImportDraftKey, text);
      await this.presentToast(`Loaded ${file.name}. Tap Restore backup to apply.`, 2500);
    } catch (e) {
      this.backupError = e instanceof Error ? e.message : String(e);
    } finally {
      if (input) input.value = '';
    }
  }

  private async presentToast(message: string, duration = 2200): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration,
      position: 'bottom',
    });
    await toast.present();
  }

  get darkMode(): boolean {
    const pref = this.profile?.settings.theme;
    if (pref === 'dark') return true;
    if (pref === 'light') return false;

    if (typeof document === 'undefined') return false;
    return document.body.classList.contains('dark');
  }

  set darkMode(value: boolean) {
    if (!this.profile) return;
    const updated: UserProfile = {
      ...this.profile,
      settings: {
        ...this.profile.settings,
        theme: value ? 'dark' : 'light',
      },
    };

    const normalized = normalizeProfile(updated);
    this.profile = normalized;
    this.themeService.applyTheme(normalized.settings.theme);
    void this.profileService.upsertProfile(normalized);
  }

  onSettingsChange(recomputePrediction: boolean): void {
    if (!this.profile) return;
    this.autosaveNeedsPrediction = this.autosaveNeedsPrediction || recomputePrediction;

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

    const needsPrediction = this.autosaveNeedsPrediction;
    this.autosaveNeedsPrediction = false;

    const normalized = normalizeProfile(this.profile);
    this.profile = normalized;

    try {
      await this.profileService.upsertProfile(normalized);

      if (needsPrediction) {
        await this.predictionService.recomputeAndSave();
        await this.notificationService.syncIfGranted();
      }
    } catch {
      this.autosaveNeedsPrediction = this.autosaveNeedsPrediction || needsPrediction;
    }
  }

  decAvgCycle(): void {
    if (!this.profile) return;
    this.profile.avgCycleLength = Math.max(10, Math.floor(this.profile.avgCycleLength) - 1);
    this.onSettingsChange(true);
  }

  incAvgCycle(): void {
    if (!this.profile) return;
    this.profile.avgCycleLength = Math.min(60, Math.floor(this.profile.avgCycleLength) + 1);
    this.onSettingsChange(true);
  }

  decAvgPeriod(): void {
    if (!this.profile) return;
    this.profile.avgPeriodDuration = Math.max(1, Math.floor(this.profile.avgPeriodDuration) - 1);
    this.onSettingsChange(true);
  }

  incAvgPeriod(): void {
    if (!this.profile) return;
    this.profile.avgPeriodDuration = Math.min(14, Math.floor(this.profile.avgPeriodDuration) + 1);
    this.onSettingsChange(true);
  }

  async removePin(): Promise<void> {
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

  private async removePinConfirmed(): Promise<void> {
    await this.pinService.clearPin();
    this.hasPin = await this.pinService.isPinSet();
    const p = await this.profileService.getOrCreateProfile();
    this.profile = p;
  }

  async exportBackup(): Promise<void> {
    this.backupBusy = true;
    this.backupError = '';
    try {
      const text = await this.backupService.exportBackupText();
      const location = await this.saveBackupTxt(text);
      this.backupExportText = '';
      await this.presentToast(`Backup saved: ${location}`, 2600);
      const p = await this.profileService.getOrCreateProfile();
      this.profile = p;
    } catch (e) {
      this.backupError = e instanceof Error ? e.message : String(e);
      this.backupExportText = '';
    } finally {
      this.backupBusy = false;
    }
  }

  private async saveBackupTxt(text: string): Promise<string> {
    if (!text.trim().length) {
      throw new Error('Backup is empty');
    }

    const platform = Capacitor.getPlatform();
    const fileName = this.getBackupFileName(new Date());

    if (platform === 'web') {
      this.downloadBackupTxt(text, fileName);
      return fileName;
    }

    if (platform === 'android') {
      try {
        await Filesystem.requestPermissions();
        await Filesystem.writeFile({
          path: `Download/${fileName}`,
          data: text,
          directory: Directory.ExternalStorage,
          encoding: Encoding.UTF8,
          recursive: true,
        });
        return `Downloads/${fileName}`;
      } catch {
      }
    }

    await Filesystem.writeFile({
      path: fileName,
      data: text,
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
    });

    return `Documents/${fileName}`;
  }

  private getBackupFileName(now: Date): string {
    void now;
    return 'Dot-lj.txt';
  }

  private downloadBackupTxt(text: string, fileName: string): void {
    if (typeof document === 'undefined') return;
    if (!text.trim().length) return;

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    a.click();

    setTimeout(() => URL.revokeObjectURL(url), 250);
  }

  async restoreBackup(): Promise<void> {
    const text = this.backupImportText.trim();
    if (!text.length) return;

    const alert = await this.alertController.create({
      header: 'Restore backup?',
      message: 'This will overwrite your current data on this device. This action cannot be undone.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Restore', role: 'destructive' },
      ],
    });

    await alert.present();
    const res = await alert.onDidDismiss();
    if (res.role !== 'destructive') return;

    this.backupBusy = true;
    this.backupError = '';
    try {
      await this.backupService.restoreFromText(text);

      const p = await this.profileService.getOrCreateProfile();
      this.profile = p;

      await this.predictionService.recomputeAndSave();
      await this.notificationService.syncIfGranted();

      await this.storageService.remove(this.backupImportDraftKey);
      this.backupImportText = '';

      await this.router.navigateByUrl('/home', { replaceUrl: true });
    } catch (e) {
      this.backupError = e instanceof Error ? e.message : String(e);
    } finally {
      this.backupBusy = false;
    }
  }

  async debugScheduleTest(): Promise<void> {
    this.debugBusy = true;
    this.debugError = '';
    try {
      const fireDate = await this.notificationService.scheduleTestNotificationInSeconds(10);
      this.debugLastTestAt = fireDate ? fireDate.toLocaleString() : 'Not scheduled';
      await this.debugRefreshPending();
    } catch (e) {
      this.debugError = String(e);
    } finally {
      this.debugBusy = false;
    }
  }

  async debugRefreshPending(): Promise<void> {
    this.debugBusy = true;
    this.debugError = '';
    try {
      const pending = await this.notificationService.getPendingNotifications();
      this.debugPendingJson = safeJsonStringify(pending);
    } catch (e) {
      this.debugError = String(e);
      this.debugPendingJson = '';
    } finally {
      this.debugBusy = false;
    }
  }

  async save(): Promise<void> {
    if (!this.profile) return;

    const normalized = normalizeProfile(this.profile);

    this.isSaving = true;
    try {
      await this.profileService.upsertProfile(normalized);
      const prediction = await this.predictionService.recomputeAndSave();
      await this.notificationService.syncWith(normalized, prediction, true);
      const p = await this.profileService.getOrCreateProfile();
      this.profile = p;
      this.hasPin = await this.pinService.isPinSet();
    } finally {
      this.isSaving = false;
    }
  }
}

function normalizeProfile(profile: UserProfile): UserProfile {
  const securityQuestion = normalizeOptionalString(profile.settings.securityQuestion);
  const securityAnswer = normalizeOptionalString(profile.settings.securityAnswer);

  return {
    ...profile,
    avgCycleLength: normalizeInt(profile.avgCycleLength, 28, 10, 60),
    avgPeriodDuration: normalizeInt(profile.avgPeriodDuration, 5, 1, 14),
    notificationPreferences: {
      ...profile.notificationPreferences,
      daysBefore: normalizeInt(profile.notificationPreferences.daysBefore, 3, 1, 7),
    },
    settings: {
      ...profile.settings,
      securityQuestion,
      securityAnswer,
    },
  };
}

function normalizeInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = Number(value);
  const v = Number.isFinite(n) ? Math.floor(n) : fallback;
  return Math.min(max, Math.max(min, v));
}

function normalizeOptionalString(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const v = String(value).trim();
  return v.length ? v : undefined;
}

function safeJsonStringify(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return '';
  }
}
