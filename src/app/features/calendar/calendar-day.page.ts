import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalController } from '@ionic/angular';

import { TodayLogSheetComponent } from '../../shared/components/today-log-sheet/today-log-sheet.component';

@Component({
  selector: 'app-calendar-day',
  templateUrl: './calendar-day.page.html',
  styleUrls: ['./calendar-day.page.scss'],
  standalone: false,
})
export class CalendarDayPage {
  date: Date | null = null;

  private opened = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly modalController: ModalController,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    if (this.opened) return;

    const raw = this.route.snapshot.paramMap.get('date');
    const parsed = raw ? parseDateParam(raw) : null;

    if (!parsed) {
      await this.router.navigateByUrl('/calendar', { replaceUrl: true });
      return;
    }

    this.date = parsed;

    this.opened = true;
    await this.openSheet(parsed);
  }

  private async openSheet(date: Date): Promise<void> {
    const modal = await this.modalController.create({
      component: TodayLogSheetComponent,
      componentProps: {
        date: startOfDayLocal(date),
      },
      initialBreakpoint: 0.92,
      breakpoints: [0, 0.55, 0.85, 0.92, 1],
      cssClass: 'dot-bottom-sheet',
      showBackdrop: true,
    });

    await modal.present();
    await modal.onDidDismiss();
    await this.router.navigateByUrl('/calendar', { replaceUrl: true });
  }
}

function parseDateParam(value: string): Date | null {
  const m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(value);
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
