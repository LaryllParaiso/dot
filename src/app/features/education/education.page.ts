import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { EducationService, EducationTopic } from '../../core/services/education.service';

type LearnCategoryKey = 'cycle' | 'tips' | 'wellness';

@Component({
  selector: 'app-education',
  templateUrl: './education.page.html',
  styleUrls: ['./education.page.scss'],
  standalone: false,
})
export class EducationPage {
  topics: EducationTopic[] = [];

  searchQuery = '';
  selectedCategory: LearnCategoryKey | null = null;

  readonly categories: ReadonlyArray<{ key: LearnCategoryKey; label: string; icon: string }> = [
    { key: 'cycle', label: 'Your Cycle', icon: 'book-outline' },
    { key: 'tips', label: 'Health Tips', icon: 'heart-outline' },
    { key: 'wellness', label: 'Wellness', icon: 'sparkles-outline' },
  ];

  constructor(
    private readonly router: Router,
    private readonly educationService: EducationService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    await this.educationService.ensureLoaded();
    this.topics = this.educationService.listTopics();
  }

  get filteredTopics(): EducationTopic[] {
    const q = this.searchQuery.trim().toLowerCase();
    const category = this.selectedCategory;

    return this.topics.filter(t => {
      if (category && this.getCategoryKey(t) !== category) return false;

      if (!q.length) return true;

      const tips = (t.quickTips ?? []).join(' ');
      const haystack = `${t.title} ${t.subtitle} ${t.content.join(' ')} ${tips}`.toLowerCase();
      return haystack.includes(q);
    });
  }

  toggleCategory(key: LearnCategoryKey): void {
    this.selectedCategory = this.selectedCategory === key ? null : key;
  }

  getCategoryLabel(topic: EducationTopic): string {
    const key = this.getCategoryKey(topic);
    return this.categories.find(c => c.key === key)?.label ?? 'Your Cycle';
  }

  getReadTimeMinutes(topic: EducationTopic): number {
    if (typeof topic.readTimeMinutes === 'number' && Number.isFinite(topic.readTimeMinutes)) {
      return Math.max(1, Math.floor(topic.readTimeMinutes));
    }

    const words = `${topic.title} ${topic.subtitle} ${topic.content.join(' ')}`
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 180));
  }

  async openTopic(id: string): Promise<void> {
    await this.router.navigateByUrl(`/education/${encodeURIComponent(id)}`);
  }

  private getCategoryKey(topic: EducationTopic): LearnCategoryKey {
    const key = topic.categoryKey;
    if (key === 'cycle' || key === 'tips' || key === 'wellness') return key;

    const id = topic.id;
    if (id === 'symptoms' || id === 'when-to-seek-help') return 'tips';
    if (id === 'privacy') return 'wellness';
    return 'cycle';
  }
}
