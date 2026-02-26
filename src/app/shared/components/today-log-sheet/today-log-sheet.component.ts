import { Component, Input, OnInit } from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular';
import { format, isSameDay } from 'date-fns';

import { Cycle, FlowLevel, MoodType, PhysicalSymptomType, Symptom } from '../../../core/models';
import { CycleService } from '../../../core/services/cycle.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PredictionService } from '../../../core/services/prediction.service';
import { SymptomService } from '../../../core/services/symptom.service';

type SymptomTile = { key: PhysicalSymptomType; label: string; icon: string };

type MoodTile = { key: MoodType; label: string; icon: string };

@Component({
  selector: 'app-today-log-sheet',
  templateUrl: './today-log-sheet.component.html',
  styleUrls: ['./today-log-sheet.component.scss'],
  standalone: false,
})
export class TodayLogSheetComponent implements OnInit {
  @Input() date: Date = startOfDayLocal(new Date());
  @Input() showPeriodControls = true;
  title = '';

  cycle: Cycle | null = null;
  activeCycle: Cycle | null = null;
  periodCycle: Cycle | null = null;

  flowLevel: FlowLevel = 'medium';

  physicalSelected = new Set<PhysicalSymptomType>();
  moodSelected = new Set<MoodType>();
  notes = '';

  isSaving = false;
  error: string | null = null;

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

  readonly flowTiles: ReadonlyArray<{ key: FlowLevel; label: string; icon: string }> = [
    { key: 'light', label: 'Light', icon: 'water-outline' },
    { key: 'medium', label: 'Medium', icon: 'water-outline' },
    { key: 'heavy', label: 'Heavy', icon: 'water-outline' },
  ];

  constructor(
    private readonly modalController: ModalController,
    private readonly alertController: AlertController,
    private readonly cycleService: CycleService,
    private readonly predictionService: PredictionService,
    private readonly notificationService: NotificationService,
    private readonly symptomService: SymptomService,
  ) {}

  async ngOnInit(): Promise<void> {
    this.date = startOfDayLocal(this.date ?? new Date());
    this.title = format(this.date, 'MMMM d, yyyy');
    await this.refreshCycle();
  }

  togglePhysical(key: PhysicalSymptomType): void {
    this.error = null;
    if (this.physicalSelected.has(key)) {
      this.physicalSelected.delete(key);
      return;
    }
    this.physicalSelected.add(key);
  }

  toggleMood(key: MoodType): void {
    this.error = null;
    if (this.moodSelected.has(key)) {
      this.moodSelected.delete(key);
      return;
    }
    this.moodSelected.add(key);
  }

  isPhysicalOn(key: PhysicalSymptomType): boolean {
    return this.physicalSelected.has(key);
  }

  isMoodOn(key: MoodType): boolean {
    return this.moodSelected.has(key);
  }

  isFlowOn(key: FlowLevel): boolean {
    return this.flowLevel === key;
  }

  async setFlowLevel(key: FlowLevel): Promise<void> {
    this.error = null;
    this.flowLevel = key;

    if (!this.cycle) return;

    this.isSaving = true;
    try {
      const entries = await this.symptomService.listByCycleId(this.cycle.id);
      const dayEntries = entries.filter(s => isSameDay(startOfDayLocal(s.date), this.date));
      const latest = latestEntryForDay(dayEntries);

      if (latest) {
        await this.symptomService.upsertSymptom({
          ...latest,
          flowLevel: key,
        });
      } else {
        await this.symptomService.createSymptom({
          cycleId: this.cycle.id,
          date: this.date,
          flowLevel: key,
          physical: [],
          emotional: [],
        });
      }

      await this.refreshCycle();
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    } finally {
      this.isSaving = false;
    }
  }

  async close(): Promise<void> {
    await this.modalController.dismiss(null, 'cancel');
  }

  async addPeriodStartAuto(): Promise<void> {
    const confirm = await this.alertController.create({
      header: 'Start period?'
        ,
      message: `This will add a period start on ${this.title} and automatically set the end date based on your period length setting.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Yes', role: 'confirm' },
      ],
    });

    await confirm.present();
    const res = await confirm.onDidDismiss();
    if (res.role !== 'confirm') return;

    this.error = null;
    this.isSaving = true;
    try {
      await this.cycleService.logPeriodStartWithAutoEnd({ startDate: this.date, flowLevel: this.flowLevel });
      await this.predictionService.recomputeAndSave();
      await this.notificationService.syncIfGranted();
      await this.modalController.dismiss({ dateId: format(this.date, 'yyyy-MM-dd') }, 'saved');
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    } finally {
      this.isSaving = false;
    }
  }

  async endPeriod(): Promise<void> {
    if (!this.periodCycle) return;

    const confirm = await this.alertController.create({
      header: 'End period?'
        ,
      message: `This will set your period end date to ${this.title}. Days after this will no longer count as period days.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Yes', role: 'confirm' },
      ],
    });

    await confirm.present();
    const res = await confirm.onDidDismiss();
    if (res.role !== 'confirm') return;

    this.error = null;
    this.isSaving = true;
    try {
      await this.cycleService.endPeriodForDate({ date: this.date });
      await this.predictionService.recomputeAndSave();
      await this.notificationService.syncIfGranted();
      await this.modalController.dismiss({ dateId: format(this.date, 'yyyy-MM-dd') }, 'saved');
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    } finally {
      this.isSaving = false;
    }
  }

  async save(): Promise<void> {
    this.error = null;

    if (!this.cycle) {
      this.error = 'No cycle found for this date. Start a period first.';
      return;
    }

    this.isSaving = true;
    try {
      await this.symptomService.createSymptom({
        cycleId: this.cycle.id,
        date: this.date,
        flowLevel: this.flowLevel,
        physical: [...this.physicalSelected],
        emotional: [...this.moodSelected],
        notes: this.notes,
      });

      await this.modalController.dismiss({ dateId: format(this.date, 'yyyy-MM-dd') }, 'saved');
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    } finally {
      this.isSaving = false;
    }
  }

  private async refreshCycle(): Promise<void> {
    const cycles = await this.cycleService.listCycles();
    this.activeCycle = await this.cycleService.getActiveCycle();
    this.cycle = findCycleForDate(cycles, this.date);
    this.periodCycle = findMostRecentCycleBeforeOrOnDate(cycles, this.date);

    const cycleDefault = this.cycle?.flowLevel ?? 'medium';
    this.flowLevel = cycleDefault;

    if (!this.cycle && this.activeCycle && isSameDay(this.activeCycle.startDate, this.date)) {
      this.cycle = this.activeCycle;
      this.flowLevel = this.activeCycle.flowLevel;
    }

    if (this.cycle) {
      const entries = await this.symptomService.listByCycleId(this.cycle.id);
      const dayEntries = entries.filter(s => isSameDay(startOfDayLocal(s.date), this.date));
      const latestFlow = latestFlowLevelForDay(dayEntries);
      this.flowLevel = latestFlow ?? this.flowLevel;
    }
  }
}

function latestEntryForDay(entries: Symptom[]): Symptom | null {
  if (!entries.length) return null;
  const sorted = [...entries].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return sorted[0] ?? null;
}

function latestFlowLevelForDay(entries: Symptom[]): FlowLevel | null {
  if (!entries.length) return null;
  const sorted = [...entries].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return sorted.find(e => !!e.flowLevel)?.flowLevel ?? null;
}

function findMostRecentCycleBeforeOrOnDate(cycles: Cycle[], date: Date): Cycle | null {
  const target = startOfDayLocal(date).getTime();
  const candidates = cycles
    .filter(c => startOfDayLocal(c.startDate).getTime() <= target)
    .sort((a, b) => b.startDate.getTime() - a.startDate.getTime());
  return candidates[0] ?? null;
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

function startOfDayLocal(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}
