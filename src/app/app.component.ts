import { Component, NgZone, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';

import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

import { PinService } from './core/services/pin.service';
import { ProfileService } from './core/services/profile.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  private appStateHandle: PluginListenerHandle | null = null;

  constructor(
    private readonly router: Router,
    private readonly zone: NgZone,
    private readonly pinService: PinService,
    private readonly profileService: ProfileService,
    private readonly themeService: ThemeService,
  ) {
    void this.applyInitialTheme();
    void this.configureStatusBar();
    void this.registerAppStateListener();
  }

  async ngOnDestroy(): Promise<void> {
    await this.appStateHandle?.remove();
  }

  private async registerAppStateListener(): Promise<void> {
    this.appStateHandle = await App.addListener('appStateChange', ({ isActive }) => {
      this.zone.run(() => {
        void this.handleAppStateChange(isActive);
      });
    });
  }

  private async handleAppStateChange(isActive: boolean): Promise<void> {
    const enabled = await this.pinService.isPinLockEnabled();
    if (!enabled) return;

    const hasPin = await this.pinService.isPinSet();
    if (!hasPin) return;

    if (!isActive) {
      this.pinService.lock();
      return;
    }

    if (this.pinService.isUnlocked()) return;

    const currentUrl = this.router.url;
    if (currentUrl.startsWith('/pin')) return;

    const returnUrl = encodeURIComponent(currentUrl);
    await this.router.navigateByUrl(`/pin?returnUrl=${returnUrl}`, { replaceUrl: true });
  }

  private async applyInitialTheme(): Promise<void> {
    try {
      const profile = await this.profileService.getOrCreateProfile();
      if (profile.settings.theme === 'auto') {
        this.themeService.applyTheme('light');
        void this.profileService.upsertProfile({
          ...profile,
          settings: {
            ...profile.settings,
            theme: 'light',
          },
        });
        return;
      }

      this.themeService.applyTheme(profile.settings.theme);
    } catch {
      this.themeService.applyTheme('light');
    }
  }

  private async configureStatusBar(): Promise<void> {
    try {
      const platform = Capacitor.getPlatform();
      if (platform === 'web') return;

      await StatusBar.setOverlaysWebView({ overlay: false });
      await StatusBar.setBackgroundColor({ color: '#000000' });
      await StatusBar.setStyle({ style: Style.Light });
    } catch {
    }
  }
}
