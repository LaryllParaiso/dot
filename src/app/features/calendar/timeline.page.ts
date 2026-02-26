import { Component } from '@angular/core';

import { format } from 'date-fns';

import { Cycle, FlowLevel, MoodType, PhysicalSymptomType, Symptom, SymptomKey } from '../../core/models';
import { CycleService } from '../../core/services/cycle.service';
import { SymptomService } from '../../core/services/symptom.service';

type TimelineDay = {
  key: string;
  date: Date;
  periodStart: boolean;
  periodEnd: boolean;
  moods: MoodType[];
  physical: PhysicalSymptomType[];
  moodSeverity: number;
  symptomSeverity: number;
  flowLevel: FlowLevel | null;
};

@Component({
  selector: 'app-calendar-timeline',
  templateUrl: './timeline.page.html',
  styleUrls: ['./timeline.page.scss'],
  standalone: false,
})
export class CalendarTimelinePage {
  query = '';
  isLoading = false;

  days: TimelineDay[] = [];

  constructor(
    private readonly cycleService: CycleService,
    private readonly symptomService: SymptomService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    await this.load();
  }

  async load(): Promise<void> {
    this.isLoading = true;

    try {
      const cycles = await this.cycleService.listCycles();
      const symptoms = await this.loadAllSymptoms(cycles);
      this.days = buildTimelineDays(cycles, symptoms);
    } finally {
      this.isLoading = false;
    }
  }

  get filteredDays(): TimelineDay[] {
    const q = this.query.trim().toLowerCase();
    if (!q) return this.days;

    return this.days.filter(d => {
      const hay = [
        format(d.date, 'EEE MMM d yyyy'),
        d.periodStart ? 'period starts' : '',
        d.periodEnd ? 'period ends' : '',
        ...d.moods.map(m => moodLabel(m)),
        ...d.physical.map(p => physicalLabel(p)),
      ]
        .join(' ')
        .toLowerCase();

      return hay.includes(q);
    });
  }

  titleForDay(d: TimelineDay): string {
    return format(d.date, 'EEEE, MMM d');
  }

  dow(d: TimelineDay): string {
    return format(d.date, 'EEE');
  }

  dayNum(d: TimelineDay): string {
    return format(d.date, 'dd');
  }

  monthLabel(d: TimelineDay): string {
    const nowYear = new Date().getFullYear();
    const year = d.date.getFullYear();
    return year === nowYear ? format(d.date, 'MMM') : format(d.date, 'MMM yyyy');
  }

  moodsText(d: TimelineDay): string {
    return d.moods.length ? d.moods.map(m => moodLabel(m)).join(', ') : '—';
  }

  symptomsText(d: TimelineDay): string {
    if (!d.physical.length) return '—';
    const prefix = plusPrefix(d.symptomSeverity);
    const list = d.physical.map(p => physicalLabel(p)).join(', ');
    return `${prefix}${list}`;
  }

  periodText(d: TimelineDay): string {
    if (d.periodStart && d.periodEnd) return 'Period Starts · Period Ends';
    if (d.periodStart) return 'Period Starts';
    if (d.periodEnd) return 'Period Ends';
    return '';
  }

  private async loadAllSymptoms(cycles: Cycle[]): Promise<Symptom[]> {
    const lists = await Promise.all(cycles.map(c => this.symptomService.listByCycleId(c.id)));
    return lists.reduce((acc, cur) => acc.concat(cur), [] as Symptom[]);
  }
}

function startOfDayLocal(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function dateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

function plusPrefix(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '';
  return '+'.repeat(Math.min(5, Math.max(1, Math.round(n)))) + ' ';
}

function moodLabel(value: MoodType): string {
  const map: Record<MoodType, string> = {
    happy: 'Angelic',
    sad: 'Sad',
    anxious: 'Anxious',
    moody: 'Angry',
    energetic: 'Energetic',
    irritable: 'Irritable',
  };
  return map[value] ?? value;
}

function physicalLabel(value: PhysicalSymptomType): string {
  const map: Record<PhysicalSymptomType, string> = {
    cramps: 'Cramps',
    headache: 'Headache',
    fatigue: 'Fatigue',
    bloating: 'Bloating',
    acne: 'Acne',
    breast_tenderness: 'Breast tenderness',
    back_pain: 'Back pain',
  };
  return map[value] ?? value;
}

function buildTimelineDays(cycles: Cycle[], symptoms: Symptom[]): TimelineDay[] {
  const map = new Map<string, TimelineDay>();
  const seenFlowCreatedAt = new Map<string, number>();

  const ensure = (d: Date): TimelineDay => {
    const day = startOfDayLocal(d);
    const key = dateKey(day);

    const existing = map.get(key);
    if (existing) return existing;

    const next: TimelineDay = {
      key,
      date: day,
      periodStart: false,
      periodEnd: false,
      moods: [],
      physical: [],
      moodSeverity: 0,
      symptomSeverity: 0,
      flowLevel: null,
    };

    map.set(key, next);
    return next;
  };

  for (const c of cycles) {
    ensure(c.startDate).periodStart = true;
    if (c.endDate) ensure(c.endDate).periodEnd = true;
  }

  for (const s of symptoms) {
    const day = ensure(s.date);

    if (s.flowLevel) {
      const currentKey = `${day.key}:flow`;
      const prev = seenFlowCreatedAt.get(currentKey) ?? -1;
      const next = s.createdAt.getTime();
      if (next >= prev) {
        day.flowLevel = s.flowLevel;
        seenFlowCreatedAt.set(currentKey, next);
      }
    }

    for (const m of s.emotional) {
      if (!day.moods.includes(m)) day.moods.push(m);
      day.moodSeverity = Math.max(day.moodSeverity, severityValue(s, m));
    }

    for (const p of s.physical) {
      if (!day.physical.includes(p)) day.physical.push(p);
      day.symptomSeverity = Math.max(day.symptomSeverity, severityValue(s, p));
    }
  }

  const out = [...map.values()];
  for (const d of out) {
    if (!d.flowLevel) {
      const cycle = findCycleForDate(cycles, d.date);
      d.flowLevel = cycle?.flowLevel ?? null;
    }
  }
  out.sort((a, b) => b.date.getTime() - a.date.getTime());
  return out;
}

function findCycleForDate(cycles: Cycle[], date: Date): Cycle | null {
  const target = startOfDayLocal(date).getTime();
  const today = startOfDayLocal(new Date()).getTime();

  const candidates = cycles.filter(c => {
    const start = startOfDayLocal(c.startDate).getTime();
    const end = startOfDayLocal(c.endDate ?? new Date(today)).getTime();
    return target >= start && target <= end;
  });

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.startDate.getTime() - a.startDate.getTime());
  return candidates[0];
}

function severityValue(entry: Symptom, key: SymptomKey): number {
  const v = entry.severity?.[key];
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}
