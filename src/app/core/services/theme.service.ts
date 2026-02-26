import { Injectable, OnDestroy } from '@angular/core';

import type { ThemePreference } from '../models';

@Injectable({
  providedIn: 'root',
})
export class ThemeService implements OnDestroy {
  private readonly mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  private listener: ((e: MediaQueryListEvent) => void) | null = null;

  ngOnDestroy(): void {
    this.detachListener();
  }

  applyTheme(theme: ThemePreference): void {
    const body = document.body;

    body.classList.remove('dark');
    body.classList.remove('light');

    this.detachListener();

    if (theme === 'dark') {
      body.classList.add('dark');
      return;
    }

    if (theme === 'light') {
      body.classList.add('light');
      return;
    }

    const applyFromSystem = (): void => {
      body.classList.toggle('dark', this.mediaQuery.matches);
      body.classList.toggle('light', !this.mediaQuery.matches);
    };

    applyFromSystem();

    this.listener = () => applyFromSystem();
    this.mediaQuery.addEventListener('change', this.listener);
  }

  private detachListener(): void {
    if (!this.listener) return;
    this.mediaQuery.removeEventListener('change', this.listener);
    this.listener = null;
  }
}
