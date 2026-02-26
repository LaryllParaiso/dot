import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { filter, Subscription } from 'rxjs';

import { TodayLogSheetComponent } from '../today-log-sheet/today-log-sheet.component';

type DotTabKey = 'home' | 'calendar' | 'learn' | 'settings';

@Component({
  selector: 'app-bottom-nav',
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.scss'],
  standalone: false,
})
export class BottomNavComponent implements OnInit, OnDestroy {
  visible = false;
  active: DotTabKey = 'home';

  private sub: Subscription | null = null;

  constructor(
    private readonly router: Router,
    private readonly modalController: ModalController,
  ) {}

  ngOnInit(): void {
    this.refreshFromUrl(this.router.url);

    this.sub = this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(e => {
        const url = (e as NavigationEnd).urlAfterRedirects;
        this.refreshFromUrl(url);
      });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  async go(tab: DotTabKey): Promise<void> {
    const url = tab === 'learn' ? '/education' : `/${tab}`;
    await this.router.navigateByUrl(url);
  }

  async openTodayLog(): Promise<void> {
    const modal = await this.modalController.create({
      component: TodayLogSheetComponent,
      componentProps: {
        showPeriodControls: false,
      },
      initialBreakpoint: 0.92,
      breakpoints: [0, 0.55, 0.85, 0.92, 1],
      cssClass: 'dot-bottom-sheet',
      showBackdrop: true,
    });

    await modal.present();

    const res = await modal.onDidDismiss();
    if (res.role === 'saved') {
      const date = (res.data as { dateId?: string } | null)?.dateId;
      if (typeof date === 'string' && date.length) {
        await this.router.navigate(['/calendar'], { queryParams: { date } });
      }
    }
  }

  private refreshFromUrl(url: string): void {
    this.visible = this.shouldShow(url);

    const root = document.documentElement;
    root.style.setProperty('--dot-tabbar-height', this.visible ? '84px' : '0px');

    this.active = this.determineActive(url);
  }

  private shouldShow(url: string): boolean {
    if (url.startsWith('/splash')) return false;
    if (url.startsWith('/onboarding')) return false;
    if (url.startsWith('/pin')) return false;

    return (
      url.startsWith('/home') ||
      url.startsWith('/calendar') ||
      url.startsWith('/education') ||
      url.startsWith('/settings') ||
      url.startsWith('/insights')
    );
  }

  private determineActive(url: string): DotTabKey {
    if (url.startsWith('/calendar')) return 'calendar';
    if (url.startsWith('/education')) return 'learn';
    if (url.startsWith('/settings')) return 'settings';
    return 'home';
  }
}
