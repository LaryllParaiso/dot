import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { ModalController } from '@ionic/angular';

import {
  addMonths,
  eachDayOfInterval,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';

import { CalendarStartDay, Cycle, FlowLevel, MoodType, PhysicalSymptomType, Prediction, Symptom } from '../../core/models';
import { CycleService } from '../../core/services/cycle.service';
import { PredictionService } from '../../core/services/prediction.service';
import { ProfileService } from '../../core/services/profile.service';
import { SymptomService } from '../../core/services/symptom.service';

import { TodayLogSheetComponent } from '../../shared/components/today-log-sheet/today-log-sheet.component';

type SymptomTile = { key: PhysicalSymptomType; label: string; icon: string };
type MoodTile = { key: MoodType; label: string; icon: string };

type CalendarCell = {
  date: Date;
  inMonth: boolean;
  isToday: boolean;
  isPeriodDay: boolean;
  isPredictedPeriodDay: boolean;
  isFertileDay: boolean;
};

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.page.html',
  styleUrls: ['./calendar.page.scss'],
  standalone: false,
})
export class CalendarPage {
  month = startOfMonth(new Date());

  selectedDate: Date | null = null;
  selectedCycleDay: number | null = null;
  selectedMoods: MoodType[] = [];
  selectedPhysical: PhysicalSymptomType[] = [];
  selectedFlowLevel: FlowLevel | null = null;

  weekStartsOn: CalendarStartDay = 0;
  weekdayLabels: string[] = [];

  cells: CalendarCell[] = [];

  private cycles: Cycle[] = [];
  private periodDaySet = new Set<string>();
  private predictedPeriodDaySet = new Set<string>();
  private fertileDaySet = new Set<string>();
  private prediction: Prediction | null = null;

  readonly symptomTiles: ReadonlyArray<SymptomTile> = [
    { key: 'cramps', label: 'Cramps', icon: 'flash-outline' },
    { key: 'headache', label: 'Headache', icon: 'skull-outline' },
    { key: 'fatigue', label: 'Fatigue', icon: 'moon-outline' },
    { key: 'bloating', label: 'Bloating', icon: 'nutrition-outline' },
    { key: 'acne', label: 'Acne', icon: 'sparkles-outline' },
    { key: 'breast_tenderness', label: 'Tender', icon: 'heart-outline' },
  ];

  readonly moodTiles: ReadonlyArray<MoodTile> = [
    { key: 'happy', label: 'Happy', icon: 'happy-outline' },
    { key: 'moody', label: 'Neutral', icon: 'remove-outline' },
    { key: 'sad', label: 'Sad', icon: 'sad-outline' },
  ];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly modalController: ModalController,
    private readonly profileService: ProfileService,
    private readonly cycleService: CycleService,
    private readonly predictionService: PredictionService,
    private readonly symptomService: SymptomService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    await this.loadData();

    const raw = this.route.snapshot.queryParamMap.get('date');
    const parsed = raw ? parseDateParam(raw) : null;
    if (parsed) {
      this.month = startOfMonth(parsed);
      this.rebuild();
      await this.selectDay(parsed);
      await this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { date: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
      return;
    }

    if (!this.selectedDate) {
      await this.selectDay(new Date());
    } else {
      await this.refreshSelectedDaySummary();
    }
  }

  prevMonth(): void {
    this.month = startOfMonth(addMonths(this.month, -1));
    this.rebuild();
  }

  nextMonth(): void {
    this.month = startOfMonth(addMonths(this.month, 1));
    this.rebuild();
  }

  goToday(): void {
    this.month = startOfMonth(new Date());
    this.rebuild();
  }

  async openDay(date: Date): Promise<void> {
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
    await this.loadData();
    await this.refreshSelectedDaySummary();
  }

  async selectDay(date: Date): Promise<void> {
    this.selectedDate = startOfDayLocal(date);
    await this.refreshSelectedDaySummary();
  }

  isSelected(date: Date): boolean {
    if (!this.selectedDate) return false;
    return isSameDay(startOfDayLocal(date), this.selectedDate);
  }

  async editSelectedDay(): Promise<void> {
    if (!this.selectedDate) return;
    await this.openDay(this.selectedDate);
  }

  async openTimeline(): Promise<void> {
    await this.router.navigateByUrl('/calendar/timeline');
  }

  get selectedTitle(): string {
    if (!this.selectedDate) return '';
    return format(this.selectedDate, 'MMM d');
  }

  get monthTitle(): string {
    return format(this.month, 'MMMM yyyy');
  }

  private rebuild(): void {
    this.weekdayLabels = this.buildWeekdayLabels(this.weekStartsOn);

    const gridStart = startOfWeek(startOfMonth(this.month), {
      weekStartsOn: this.weekStartsOn,
    });

    const gridEnd = endOfWeek(endOfMonth(this.month), {
      weekStartsOn: this.weekStartsOn,
    });

    this.periodDaySet = this.buildPeriodDaySet(this.cycles, gridStart, gridEnd);
    const predicted = this.buildPredictionDaySets(this.prediction, gridStart, gridEnd);
    this.predictedPeriodDaySet = predicted.predictedPeriod;
    this.fertileDaySet = predicted.fertile;

    const today = new Date();

    const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
    this.cells = days.map(d => {
      const key = format(d, 'yyyy-MM-dd');
      return {
        date: d,
        inMonth: isSameMonth(d, this.month),
        isToday: isSameDay(d, today),
        isPeriodDay: this.periodDaySet.has(key),
        isPredictedPeriodDay: this.predictedPeriodDaySet.has(key),
        isFertileDay: this.fertileDaySet.has(key),
      };
    });
  }

  private buildPredictionDaySets(
    prediction: Prediction | null,
    rangeStart: Date,
    rangeEnd: Date,
  ): { predictedPeriod: Set<string>; fertile: Set<string> } {
    const predictedPeriod = new Set<string>();
    const fertile = new Set<string>();

    if (!prediction) return { predictedPeriod, fertile };

    const pStart = startOfDayLocal(prediction.predictedStartDate);
    const pEnd = startOfDayLocal(prediction.predictedEndDate);

    const effectiveStart = pStart.getTime() < rangeStart.getTime() ? startOfDayLocal(rangeStart) : pStart;
    const effectiveEnd = pEnd.getTime() > rangeEnd.getTime() ? startOfDayLocal(rangeEnd) : pEnd;

    if (effectiveEnd.getTime() >= effectiveStart.getTime()) {
      const days = eachDayOfInterval({ start: effectiveStart, end: effectiveEnd });
      for (const d of days) {
        predictedPeriod.add(format(d, 'yyyy-MM-dd'));
      }
    }

    if (prediction.fertileWindowStart && prediction.fertileWindowEnd) {
      const fStart = startOfDayLocal(prediction.fertileWindowStart);
      const fEnd = startOfDayLocal(prediction.fertileWindowEnd);

      const fEffectiveStart = fStart.getTime() < rangeStart.getTime() ? startOfDayLocal(rangeStart) : fStart;
      const fEffectiveEnd = fEnd.getTime() > rangeEnd.getTime() ? startOfDayLocal(rangeEnd) : fEnd;

      if (fEffectiveEnd.getTime() >= fEffectiveStart.getTime()) {
        const days = eachDayOfInterval({ start: fEffectiveStart, end: fEffectiveEnd });
        for (const d of days) {
          fertile.add(format(d, 'yyyy-MM-dd'));
        }
      }
    }

    return { predictedPeriod, fertile };
  }

  private buildPeriodDaySet(cycles: Cycle[], rangeStart: Date, rangeEnd: Date): Set<string> {
    const set = new Set<string>();
    const today = startOfDayLocal(new Date());

    for (const c of cycles) {
      const start = startOfDayLocal(c.startDate);
      const end = startOfDayLocal(c.endDate ?? today);

      const effectiveStart = start.getTime() < rangeStart.getTime() ? startOfDayLocal(rangeStart) : start;
      const effectiveEnd = end.getTime() > rangeEnd.getTime() ? startOfDayLocal(rangeEnd) : end;

      if (effectiveEnd.getTime() < effectiveStart.getTime()) continue;

      const days = eachDayOfInterval({ start: effectiveStart, end: effectiveEnd });
      for (const d of days) {
        set.add(format(d, 'yyyy-MM-dd'));
      }
    }

    return set;
  }

  private buildWeekdayLabels(startDay: CalendarStartDay): string[] {
    const base = startOfWeek(new Date(), { weekStartsOn: startDay });
    const days = eachDayOfInterval({ start: base, end: endOfWeek(base, { weekStartsOn: startDay }) });
    return days.map(d => format(d, 'EEE'));
  }

  private async loadData(): Promise<void> {
    const profile = await this.profileService.getOrCreateProfile();
    this.weekStartsOn = profile.settings.calendarStartDay;

    this.cycles = await this.cycleService.listCycles();
    this.prediction = await this.predictionService.getLatestPrediction();
    if (!this.prediction && this.cycles.length) {
      this.prediction = await this.predictionService.recomputeAndSave();
    }
    this.rebuild();
  }

  private async refreshSelectedDaySummary(): Promise<void> {
    if (!this.selectedDate) return;

    const cycle = findCycleForDate(this.cycles, this.selectedDate);
    this.selectedCycleDay = cycle ? differenceInCalendarDays(this.selectedDate, startOfDayLocal(cycle.startDate)) + 1 : null;

    if (!cycle) {
      this.selectedMoods = [];
      this.selectedPhysical = [];
      this.selectedFlowLevel = null;
      return;
    }

    const entries = await this.symptomService.listByCycleId(cycle.id);
    const dayEntries = entries.filter(s => isSameDay(startOfDayLocal(s.date), this.selectedDate!));
    const merged = mergeEntriesForDay(dayEntries);
    this.selectedMoods = merged.moods;
    this.selectedPhysical = merged.physical;
    this.selectedFlowLevel = merged.flowLevel ?? cycle.flowLevel;
  }
}

function startOfDayLocal(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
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

function findCycleForDate(cycles: Cycle[], date: Date): Cycle | null {
  const target = startOfDayLocal(date).getTime();

  const candidates = cycles.filter(c => {
    const start = startOfDayLocal(c.startDate).getTime();
    const end = startOfDayLocal(c.endDate ?? new Date()).getTime();
    return target >= start && target <= end;
  });

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.startDate.getTime() - a.startDate.getTime());
  return candidates[0];
}

function mergeEntriesForDay(entries: Symptom[]): { moods: MoodType[]; physical: PhysicalSymptomType[]; flowLevel: FlowLevel | null } {
  const moodSet = new Set<MoodType>();
  const physicalSet = new Set<PhysicalSymptomType>();

  const sorted = [...entries].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const flowLevel = (sorted.find(e => !!e.flowLevel)?.flowLevel ?? null) as FlowLevel | null;

  for (const e of entries) {
    for (const m of e.emotional) moodSet.add(m);
    for (const p of e.physical) physicalSet.add(p);
  }

  return {
    moods: [...moodSet],
    physical: [...physicalSet],
    flowLevel,
  };
}
