import { Component } from '@angular/core';

import { ChartData, ChartOptions } from 'chart.js';
import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';

import { CalendarStartDay, Cycle, Prediction, Symptom } from '../../core/models';
import { InsightsSnapshot } from '../../core/services/insights.service';
import { InsightsService } from '../../core/services/insights.service';
import { CycleService } from '../../core/services/cycle.service';
import { ProfileService } from '../../core/services/profile.service';
import { PredictionService } from '../../core/services/prediction.service';
import { SymptomService } from '../../core/services/symptom.service';

type InsightsTab = 'overview' | 'symptoms' | 'history';

type HeatmapCell = {
  date: Date;
  inMonth: boolean;
  intensity: number;
};

type FrequencyRow = {
  label: string;
  count: number;
  pct: number;
  color: string;
};

type MoodSlice = {
  label: string;
  pct: number;
  color: string;
};

type RecentCycleRow = {
  month: string;
  started: string;
  cycleLengthDays: number | null;
  pct: number;
};

@Component({
  selector: 'app-insights',
  templateUrl: './insights.page.html',
  styleUrls: ['./insights.page.scss'],
  standalone: false,
})
export class InsightsPage {
  segment: InsightsTab = 'overview';

  isLoading = false;
  error = '';

  snapshot: InsightsSnapshot | null = null;
  prediction: Prediction | null = null;

  monthLabel = '';
  weekdayLabels: string[] = [];
  heatmapCells: HeatmapCell[] = [];
  symptomFrequency: FrequencyRow[] = [];
  moodSlices: MoodSlice[] = [];
  recentCycles: RecentCycleRow[] = [];

  moodDonutData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  cycleBarData: ChartData<'bar'> = { labels: [], datasets: [] };

  donutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: { legend: { display: false } },
  };

  miniBarOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { display: false },
      y: { display: false },
    },
  };

  constructor(
    private readonly insightsService: InsightsService,
    private readonly profileService: ProfileService,
    private readonly cycleService: CycleService,
    private readonly symptomService: SymptomService,
    private readonly predictionService: PredictionService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    await this.refresh();
  }

  async refresh(): Promise<void> {
    this.isLoading = true;
    this.error = '';
    try {
      const [snapshot, prediction, profile, cycles] = await Promise.all([
        this.insightsService.getSnapshot(),
        this.predictionService.getLatestPrediction(),
        this.profileService.getOrCreateProfile(),
        this.cycleService.listCycles(),
      ]);

      this.snapshot = snapshot;
      this.prediction = prediction;

      const weekStartsOn = profile.settings.calendarStartDay as CalendarStartDay;
      this.weekdayLabels = buildWeekdayLabels(weekStartsOn);

      const today = startOfDayLocal(new Date());

      const recentCycles = [...cycles].sort((a, b) => b.startDate.getTime() - a.startDate.getTime()).slice(0, 3);
      this.recentCycles = buildRecentCycles(recentCycles);

      const lastCycles = [...cycles].sort((a, b) => b.startDate.getTime() - a.startDate.getTime()).slice(0, 12);
      const symptomLists = await Promise.all(lastCycles.map(c => this.symptomService.listByCycleId(c.id)));
      const allSymptoms = symptomLists.reduce((acc, cur) => acc.concat(cur), [] as Symptom[]);

      const lastSymptomDay = allSymptoms.length
        ? startOfDayLocal(
            allSymptoms.reduce((latest, s) => (s.date.getTime() > latest.getTime() ? s.date : latest), allSymptoms[0].date),
          )
        : null;

      const sinceToday = startOfDayLocal(addDays(today, -29));
      const last30ByToday = allSymptoms.filter(s => startOfDayLocal(s.date).getTime() >= sinceToday.getTime());

      const referenceDay = last30ByToday.length ? today : lastSymptomDay ?? today;
      const since = startOfDayLocal(addDays(referenceDay, -29));
      const last30Symptoms = allSymptoms.filter(s => startOfDayLocal(s.date).getTime() >= since.getTime());

      const hasCurrentMonthSymptoms = allSymptoms.some(s => isSameMonth(s.date, today));
      const month = startOfMonth(hasCurrentMonthSymptoms ? today : (lastSymptomDay ?? today));
      this.monthLabel = format(month, 'MMMM yyyy');

      this.symptomFrequency = buildSymptomFrequency(last30Symptoms);
      this.moodSlices = buildMoodSlices(last30Symptoms);
      this.moodDonutData = buildMoodDonutData(this.moodSlices);

      this.heatmapCells = buildHeatmap(month, weekStartsOn, allSymptoms);
      this.cycleBarData = buildCycleMiniBars(snapshot);
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
      this.snapshot = null;
      this.prediction = null;

      this.monthLabel = '';
      this.weekdayLabels = [];
      this.heatmapCells = [];
      this.symptomFrequency = [];
      this.moodSlices = [];
      this.recentCycles = [];
      this.moodDonutData = { labels: [], datasets: [] };
      this.cycleBarData = { labels: [], datasets: [] };
    } finally {
      this.isLoading = false;
    }
  }
}

function buildWeekdayLabels(startDay: CalendarStartDay): string[] {
  const base = startOfWeek(new Date(), { weekStartsOn: startDay });
  const days = eachDayOfInterval({ start: base, end: endOfWeek(base, { weekStartsOn: startDay }) });
  return days.map(d => format(d, 'EEEEE'));
}

function buildHeatmap(month: Date, weekStartsOn: CalendarStartDay, symptoms: Symptom[]): HeatmapCell[] {
  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn });
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn });

  const intensityByDay = new Map<string, number>();
  for (const s of symptoms) {
    const key = format(startOfDayLocal(s.date), 'yyyy-MM-dd');
    const intensity = computeSymptomIntensity(s);
    intensityByDay.set(key, Math.max(intensityByDay.get(key) ?? 0, intensity));
  }

  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  return days.map(d => {
    const key = format(d, 'yyyy-MM-dd');
    return {
      date: d,
      inMonth: isSameMonth(d, month),
      intensity: intensityByDay.get(key) ?? 0,
    };
  });
}

function buildSymptomFrequency(symptoms: Symptom[]): FrequencyRow[] {
  const counts = new Map<string, number>();

  for (const s of symptoms) {
    for (const p of s.physical) {
      counts.set(p, (counts.get(p) ?? 0) + 1);
    }
    for (const m of s.emotional) {
      counts.set(m, (counts.get(m) ?? 0) + 1);
    }
  }

  const sorted = [...counts.entries()]
    .map(([label, count]) => ({ label: formatKey(label), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const max = sorted[0]?.count ?? 0;
  const colors = ['#ff3b7a', '#b197fc', '#ff8fa3', '#83e9c7', '#ffb8a1'];

  return sorted.map((row, idx) => ({
    label: row.label,
    count: row.count,
    pct: max > 0 ? (row.count / max) * 100 : 0,
    color: colors[idx % colors.length],
  }));
}

function buildMoodSlices(symptoms: Symptom[]): MoodSlice[] {
  let happy = 0;
  let neutral = 0;
  let sad = 0;

  for (const s of symptoms) {
    for (const m of s.emotional) {
      if (m === 'happy' || m === 'energetic') {
        happy++;
      } else if (m === 'moody') {
        neutral++;
      } else {
        sad++;
      }
    }
  }

  const total = happy + neutral + sad;
  const pct = (value: number) => (total > 0 ? Math.round((value / total) * 100) : 0);

  return [
    { label: 'Happy', pct: pct(happy), color: '#83e9c7' },
    { label: 'Neutral', pct: pct(neutral), color: '#b197fc' },
    { label: 'Sad', pct: pct(sad), color: '#ff3b7a' },
  ];
}

function buildMoodDonutData(slices: MoodSlice[]): ChartData<'doughnut'> {
  return {
    labels: slices.map(s => s.label),
    datasets: [
      {
        data: slices.map(s => s.pct),
        backgroundColor: slices.map(s => s.color),
        borderWidth: 0,
      },
    ],
  };
}

function buildCycleMiniBars(snapshot: InsightsSnapshot): ChartData<'bar'> {
  const points = snapshot.cycleTrend.slice(-6);
  const labels = points.map(p => p.label.split(' ')[0]);
  const values = points.map(p => p.cycleLengthDays);

  const bg = values.map((_, idx) => (idx === values.length - 1 ? 'rgba(255, 92, 138, 0.55)' : 'rgba(0, 0, 0, 0.05)'));

  return {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: bg,
        borderRadius: 10,
      },
    ],
  };
}

function buildRecentCycles(cycles: Cycle[]): RecentCycleRow[] {
  const mapped = cycles.map(c => {
    const month = c.startDate.toLocaleDateString(undefined, { month: 'long' });
    const started = c.startDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const cycleLengthDays = typeof c.cycleLength === 'number' && c.cycleLength > 0 ? Math.round(c.cycleLength) : null;
    return { month, started, cycleLengthDays };
  });

  const max = mapped.map(m => m.cycleLengthDays ?? 0).reduce((a, b) => Math.max(a, b), 0);
  return mapped.map(m => ({
    ...m,
    pct: max > 0 && m.cycleLengthDays ? (m.cycleLengthDays / max) * 100 : 0,
  }));
}

function computeSymptomIntensity(symptom: Symptom): number {
  const severityValues = Object.values(symptom.severity ?? {}).filter(v => typeof v === 'number' && Number.isFinite(v));
  if (severityValues.length) {
    const max = Math.max(...(severityValues as number[]));
    return clampIntensity(max);
  }

  const count = (symptom.physical?.length ?? 0) + (symptom.emotional?.length ?? 0);
  return clampIntensity(count);
}

function clampIntensity(value: number): number {
  const v = Number.isFinite(value) ? Math.round(value) : 0;
  return Math.max(0, Math.min(5, v));
}

function startOfDayLocal(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatKey(value: string): string {
  return value
    .replace(/_/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
