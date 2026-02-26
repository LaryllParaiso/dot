import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { DatabaseService } from '../../core/services/database.service';
import { NotificationService } from '../../core/services/notification.service';
import { PinService } from '../../core/services/pin.service';
import { ProfileService } from '../../core/services/profile.service';
import { StorageService } from '../../core/services/storage.service';

@Component({
  selector: 'app-splash',
  templateUrl: './splash.page.html',
  styleUrls: ['./splash.page.scss'],
  standalone: false,
})
export class SplashPage implements OnInit {
  isLoading = true;

  constructor(
    private readonly router: Router,
    private readonly databaseService: DatabaseService,
    private readonly pinService: PinService,
    private readonly profileService: ProfileService,
    private readonly storageService: StorageService,
    private readonly notificationService: NotificationService,
  ) {}

  async ngOnInit(): Promise<void> {
    const minDelayMs = 2200;
    const start = Date.now();

    await this.storageService.init();
    await this.databaseService.init();
    await this.notificationService.syncIfGranted();

    const storedOnboardingCompleted = (await this.storageService.get<boolean>('onboardingCompleted')) ?? false;
    const profile = await this.profileService.getProfile();
    const onboardingCompleted = profile?.onboardingCompleted ?? storedOnboardingCompleted;
    const hasPin = onboardingCompleted ? await this.pinService.isPinSet() : false;

    const elapsed = Date.now() - start;
    const remaining = Math.max(0, minDelayMs - elapsed);

    setTimeout(() => {
      if (!onboardingCompleted) {
        void this.router.navigateByUrl('/onboarding', { replaceUrl: true });
        return;
      }

      if (hasPin && !this.pinService.isUnlocked()) {
        void this.router.navigateByUrl('/pin?returnUrl=%2Fhome', { replaceUrl: true });
        return;
      }

      void this.router.navigateByUrl('/home', { replaceUrl: true });
    }, remaining);
  }
}
