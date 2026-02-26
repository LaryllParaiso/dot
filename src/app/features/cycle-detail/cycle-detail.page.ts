import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';

import { Cycle, FlowLevel, MoodType, PhysicalSymptomType, Symptom } from '../../core/models';
import { CycleService } from '../../core/services/cycle.service';
import { NotificationService } from '../../core/services/notification.service';
import { PredictionService } from '../../core/services/prediction.service';
import { SymptomService } from '../../core/services/symptom.service';

type SymptomTile = { key: PhysicalSymptomType; label: string; icon: string };
type MoodTile = { key: MoodType; label: string; icon: string };

@Component({
  selector: 'app-cycle-detail',
  templateUrl: './cycle-detail.page.html',
  styleUrls: ['./cycle-detail.page.scss'],
  standalone: false,
})
export class CycleDetailPage {
  private cycleId: string | null = null;

  cycle: Cycle | null = null;

  startDate = '';
  endDate = '';
  flowLevel: FlowLevel = 'medium';
  notes = '';

  symptoms: Symptom[] = [];

  symptomDate = '';
  symptomPhysical: PhysicalSymptomType[] = [];
  symptomMoods: MoodType[] = [];
  symptomNotes = '';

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

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly alertController: AlertController,
    private readonly cycleService: CycleService,
    private readonly predictionService: PredictionService,
    private readonly notificationService: NotificationService,
    private readonly symptomService: SymptomService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    this.error = null;

    const id = this.route.snapshot.paramMap.get('id');
    this.cycleId = id;

    if (!id) {
      this.error = 'Missing cycle id.';
      this.cycle = null;
      return;
    }

    const cycle = await this.cycleService.getCycleById(id);
    if (!cycle) {
      this.error = 'Cycle not found.';
      this.cycle = null;
      return;
    }

    this.cycle = cycle;
    this.startDate = toDateInputString(cycle.startDate);
    this.endDate = cycle.endDate ? toDateInputString(cycle.endDate) : '';
    this.flowLevel = cycle.flowLevel;
    this.notes = cycle.notes ?? '';

    this.symptomDate = toDateInputString(new Date());
    await this.refreshSymptoms();
  }

  async save(): Promise<void> {
    if (!this.cycle) return;

    const start = parseDateInputLocal(this.startDate);
    if (!start) {
      this.error = 'Start date is required.';
      return;
    }

    const endParsed = this.endDate ? parseDateInputLocal(this.endDate) : null;
    if (this.endDate && !endParsed) {
      this.error = 'End date is invalid.';
      return;
    }

    const end = endParsed ?? undefined;
    if (end && end.getTime() < start.getTime()) {
      this.error = 'End date cannot be before start date.';
      return;
    }

    this.error = null;
    this.isSaving = true;

    try {
      const updated: Cycle = {
        ...this.cycle,
        startDate: start,
        endDate: end,
        flowLevel: this.flowLevel,
        notes: this.notes.trim().length ? this.notes.trim() : undefined,
        updatedAt: new Date(),
      };

      await this.cycleService.updateCycle(updated);
      await this.predictionService.recomputeAndSave();
      await this.notificationService.syncIfGranted();
      await this.router.navigateByUrl('/home', { replaceUrl: true });
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    } finally {
      this.isSaving = false;
    }
  }

  async confirmDelete(): Promise<void> {
    if (!this.cycleId) return;

    const alert = await this.alertController.create({
      header: 'Delete cycle?',
      message: 'This will permanently remove the cycle and any associated symptoms.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            void this.deleteCycle();
          },
        },
      ],
    });

    await alert.present();
  }

  private async deleteCycle(): Promise<void> {
    if (!this.cycleId) return;

    this.isSaving = true;
    try {
      await this.symptomService.deleteSymptomsForCycle(this.cycleId);
      await this.cycleService.deleteCycle(this.cycleId);
      await this.predictionService.recomputeAndSave();
      await this.notificationService.syncIfGranted();
      await this.router.navigateByUrl('/home', { replaceUrl: true });
    } finally {
      this.isSaving = false;
    }
  }

  async addSymptom(): Promise<void> {
    if (!this.cycleId) return;

    const date = parseDateInputLocal(this.symptomDate);
    if (!date) {
      this.error = 'Symptom date is required.';
      return;
    }

    this.error = null;
    this.isSaving = true;
    try {
      await this.symptomService.createSymptom({
        cycleId: this.cycleId,
        date,
        physical: this.symptomPhysical,
        emotional: this.symptomMoods,
        notes: this.symptomNotes,
      });

      this.symptomPhysical = [];
      this.symptomMoods = [];
      this.symptomNotes = '';
      await this.refreshSymptoms();
    } finally {
      this.isSaving = false;
    }
  }

  togglePhysical(key: PhysicalSymptomType): void {
    this.error = null;
    if (this.symptomPhysical.includes(key)) {
      this.symptomPhysical = this.symptomPhysical.filter(x => x !== key);
      return;
    }
    this.symptomPhysical = [...this.symptomPhysical, key];
  }

  isPhysicalOn(key: PhysicalSymptomType): boolean {
    return this.symptomPhysical.includes(key);
  }

  toggleMood(key: MoodType): void {
    this.error = null;
    if (this.symptomMoods.includes(key)) {
      this.symptomMoods = this.symptomMoods.filter(x => x !== key);
      return;
    }
    // Match the 3-choice UI: allow only one mood at a time.
    this.symptomMoods = [key];
  }

  isMoodOn(key: MoodType): boolean {
    return this.symptomMoods.includes(key);
  }

  async confirmDeleteSymptom(symptom: Symptom): Promise<void> {
    if (!this.cycleId) return;

    const alert = await this.alertController.create({
      header: 'Delete symptom entry?',
      message: 'This will permanently remove this symptom entry.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            void this.deleteSymptom(symptom);
          },
        },
      ],
    });

    await alert.present();
  }

  private async deleteSymptom(symptom: Symptom): Promise<void> {
    if (!this.cycleId) return;

    this.isSaving = true;
    try {
      await this.symptomService.deleteSymptom(this.cycleId, symptom.id);
      await this.refreshSymptoms();
    } finally {
      this.isSaving = false;
    }
  }

  private async refreshSymptoms(): Promise<void> {
    if (!this.cycleId) {
      this.symptoms = [];
      return;
    }

    const rows = await this.symptomService.listByCycleId(this.cycleId);
    this.symptoms = [...rows].sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  formatKey(value: string): string {
    return value
      .replace(/_/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }

  formatKeys(values: string[]): string {
    if (!Array.isArray(values) || values.length === 0) return '—';
    return values.map(v => this.formatKey(v)).join(', ');
  }
}

function toDateInputString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateInputLocal(value: string): Date | null {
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
