import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';

import { addDays, differenceInCalendarDays, format, startOfWeek } from 'date-fns';

import { CalendarStartDay, Cycle, FlowLevel, Prediction, UserProfile } from '../../core/models';
import { environment } from '../../../environments/environment';
import { CycleService } from '../../core/services/cycle.service';
import { NotificationService } from '../../core/services/notification.service';
import { PinService } from '../../core/services/pin.service';
import { PredictionService } from '../../core/services/prediction.service';
import { ProfileService } from '../../core/services/profile.service';
import { SymptomService } from '../../core/services/symptom.service';

type WeekCell = {
  date: Date;
  label: string;
  day: number;
  isToday: boolean;
  isPeriod: boolean;
  isPredicted: boolean;
  isFertile: boolean;
};

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  debugTools = environment.debugTools;

  hasPin = false;
  isUnlocked = false;

  flowLevel: FlowLevel = 'medium';
  activeCycle: Cycle | null = null;
  recentCycles: Cycle[] = [];
  prediction: Prediction | null = null;
  error: string | null = null;

  profile: UserProfile | null = null;

  todayText = '';
  monthText = '';

  progressPercent = 0;
  daysUntilPeriod: number | null = null;
  primaryLabel = '';
  secondaryLabel = '';

  ringValue: string | number = '—';
  ringLabel = 'Days';

  tipTitle = '';
  tipBody = '';

  weekCells: WeekCell[] = [];

  confidenceLevel: 'low' | 'medium' | 'high' = 'low';

  constructor(
    private readonly router: Router,
    private readonly alertController: AlertController,
    private readonly pinService: PinService,
    private readonly cycleService: CycleService,
    private readonly profileService: ProfileService,
    private readonly predictionService: PredictionService,
    private readonly notificationService: NotificationService,
    private readonly symptomService: SymptomService,
  ) {}

  private async presentErrorAlert(message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Error',
      message,
      buttons: [{ text: 'OK' }],
    });
    await alert.present();
  }

  async ionViewWillEnter(): Promise<void> {
    await this.refreshPinStatus();

    this.profile = await this.profileService.getOrCreateProfile();

    await this.refreshCycles();
    await this.refreshPrediction(false);

    this.rebuildDashboard();
  }

  async goSetPin(): Promise<void> {
    await this.router.navigateByUrl('/pin?mode=set&returnUrl=%2Fhome');
  }

  async goProfile(): Promise<void> {
    await this.router.navigateByUrl('/profile');
  }

  async goSettings(): Promise<void> {
    await this.router.navigateByUrl('/settings');
  }

  async goCalendar(): Promise<void> {
    await this.router.navigateByUrl('/calendar');
  }

  async goInsights(): Promise<void> {
    await this.router.navigateByUrl('/insights');
  }

  async goEducation(): Promise<void> {
    await this.router.navigateByUrl('/education');
  }

  async goLogToday(): Promise<void> {
    const id = format(startOfDayLocal(new Date()), 'yyyy-MM-dd');
    await this.router.navigateByUrl(`/calendar/day/${id}`);
  }

  async goAddSymptoms(): Promise<void> {
    await this.goLogToday();
  }

  async lockNow(): Promise<void> {
    this.pinService.lock();
    await this.router.navigateByUrl('/pin?returnUrl=%2Fhome');
  }

  async resetPin(): Promise<void> {
    await this.pinService.clearPin();
    await this.refreshPinStatus();
  }

  async startPeriod(): Promise<void> {
    this.error = null;
    try {
      await this.cycleService.startPeriod({ flowLevel: this.flowLevel });
      await this.refreshCycles();
      await this.refreshPrediction(true);
      this.rebuildDashboard();
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      this.error = message;
      await this.presentErrorAlert(message);
    }
  }

  async endPeriod(): Promise<void> {
    this.error = null;
    try {
      await this.cycleService.endActiveCycle();
      await this.refreshCycles();
      await this.refreshPrediction(true);
      this.rebuildDashboard();
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      this.error = message;
      await this.presentErrorAlert(message);
    }
  }

  async deleteCycle(cycleId: string): Promise<void> {
    this.error = null;
    try {
      await this.symptomService.deleteSymptomsForCycle(cycleId);
      await this.cycleService.deleteCycle(cycleId);
      await this.refreshCycles();
      await this.refreshPrediction(true);
      this.rebuildDashboard();
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      this.error = message;
      await this.presentErrorAlert(message);
    }
  }

  async togglePeriod(): Promise<void> {
    if (this.activeCycle) {
      await this.endPeriod();
      return;
    }

    await this.startPeriod();
  }

  async goCycleDetail(cycleId: string): Promise<void> {
    await this.router.navigateByUrl(`/cycles/${cycleId}`);
  }

  async openWeekDay(date: Date): Promise<void> {
    const id = format(startOfDayLocal(date), 'yyyy-MM-dd');
    await this.router.navigateByUrl(`/calendar/day/${id}`);
  }

  private async refreshPinStatus(): Promise<void> {
    this.hasPin = await this.pinService.isPinSet();
    this.isUnlocked = this.pinService.isUnlocked();
  }

  private async refreshCycles(): Promise<void> {
    this.activeCycle = await this.cycleService.getOngoingCycle();
    this.recentCycles = await this.cycleService.listRecentCycles(10);
  }

  private async refreshPrediction(recompute: boolean): Promise<void> {
    if (recompute) {
      this.prediction = await this.predictionService.recomputeAndSave();
      await this.notificationService.syncIfGranted();
      return;
    }

    this.prediction = await this.predictionService.getLatestPrediction();
    if (!this.prediction && this.recentCycles.length) {
      this.prediction = await this.predictionService.recomputeAndSave();
    }
    await this.notificationService.syncIfGranted();
  }

  private rebuildDashboard(): void {
    const now = startOfDayLocal(new Date());
    this.todayText = format(now, 'EEEE, MMMM d');
    this.monthText = format(now, 'MMMM yyyy');

    const cycleLen = Math.max(10, Math.floor(this.profile?.avgCycleLength ?? 28));

    const lastStart = this.getLastCycleStart();
    const cycleDay = lastStart ? differenceInCalendarDays(now, startOfDayLocal(lastStart)) + 1 : 0;

    const inFertile = this.isInFertileWindow(now);
    this.primaryLabel = inFertile ? 'Fertile Window' : 'Cycle Day';
    this.secondaryLabel = cycleDay > 0 ? `Day ${cycleDay} of ${cycleLen}` : '';

    if (this.activeCycle) {
      this.daysUntilPeriod = null;
      this.ringValue = cycleDay > 0 ? cycleDay : '—';
      this.ringLabel = 'Day';
    } else if (this.prediction) {
      this.daysUntilPeriod = Math.max(0, differenceInCalendarDays(startOfDayLocal(this.prediction.predictedStartDate), now));
      this.ringValue = this.daysUntilPeriod;
      this.ringLabel = 'Days';
    } else {
      this.daysUntilPeriod = null;
      this.ringValue = '—';
      this.ringLabel = 'Days';
    }

    const daysUntil = this.daysUntilPeriod;
    if (this.activeCycle) {
      this.tipTitle = "You're on your period";
      this.tipBody = 'Rest when you can, stay hydrated, and consider iron-rich foods.';
    } else if (inFertile) {
      this.tipTitle = "You're in your fertile window";
      this.tipBody = 'Stay hydrated and get plenty of rest.';
    } else if (daysUntil !== null && daysUntil <= 3) {
      this.tipTitle = 'Your period may be soon';
      this.tipBody = 'Prep your supplies and prioritize sleep and gentle movement.';
    } else {
      this.tipTitle = 'Daily tip';
      this.tipBody = 'Track symptoms and moods to spot patterns over time.';
    }

    this.confidenceLevel = this.prediction?.confidence ?? 'low';

    const progress = cycleDay > 0 ? Math.min(1, Math.max(0, (cycleDay - 1) / cycleLen)) : 0;
    this.progressPercent = Math.round(progress * 100);

    const weekStartsOn: CalendarStartDay = (this.profile?.settings.calendarStartDay ?? 0) as CalendarStartDay;
    const start = startOfWeek(now, { weekStartsOn });
    const days = Array.from({ length: 7 }).map((_, i) => startOfDayLocal(addDays(start, i)));
    this.weekCells = days.map(d => this.buildWeekCell(d, now));
  }

  private buildWeekCell(date: Date, today: Date): WeekCell {
    const isToday = date.getTime() === today.getTime();
    const isPeriod = isDateInAnyCycle(date, this.recentCycles, this.activeCycle);

    const isPredicted = !!(
      this.prediction &&
      isDateBetweenInclusive(date, this.prediction.predictedStartDate, this.prediction.predictedEndDate)
    );

    const isFertile = !!(
      this.prediction?.fertileWindowStart &&
      this.prediction?.fertileWindowEnd &&
      isDateBetweenInclusive(date, this.prediction.fertileWindowStart, this.prediction.fertileWindowEnd)
    );

    return {
      date,
      label: format(date, 'EEE'),
      day: date.getDate(),
      isToday,
      isPeriod,
      isPredicted,
      isFertile,
    };
  }

  private isInFertileWindow(date: Date): boolean {
    if (!this.prediction?.fertileWindowStart || !this.prediction?.fertileWindowEnd) return false;
    return isDateBetweenInclusive(date, this.prediction.fertileWindowStart, this.prediction.fertileWindowEnd);
  }

  private getLastCycleStart(): Date | null {
    const all = this.recentCycles.length ? this.recentCycles : [];
    if (!all.length) return null;
    const sorted = [...all].sort((a, b) => b.startDate.getTime() - a.startDate.getTime());
    return sorted[0]?.startDate ?? null;
  }
}

function startOfDayLocal(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function isDateBetweenInclusive(target: Date, start: Date, end: Date): boolean {
  const t = startOfDayLocal(target).getTime();
  const a = startOfDayLocal(start).getTime();
  const b = startOfDayLocal(end).getTime();
  return t >= a && t <= b;
}

function isDateInAnyCycle(date: Date, recent: Cycle[], active: Cycle | null): boolean {
  const target = startOfDayLocal(date).getTime();
  const candidates = active ? [active, ...recent] : recent;

  for (const c of candidates) {
    const start = startOfDayLocal(c.startDate).getTime();
    const end = startOfDayLocal(c.endDate ?? new Date()).getTime();
    if (target >= start && target <= end) return true;
  }

  return false;
}
