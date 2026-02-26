import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { EducationService, EducationTopic } from '../../core/services/education.service';

@Component({
  selector: 'app-education-detail',
  templateUrl: './education-detail.page.html',
  styleUrls: ['./education-detail.page.scss'],
  standalone: false,
})
export class EducationDetailPage {
  topic: EducationTopic | null = null;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly educationService: EducationService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    await this.educationService.ensureLoaded();
    const id = this.route.snapshot.paramMap.get('id');
    this.topic = id ? this.educationService.getTopicById(id) : null;
  }

  getCategoryLabel(topic: EducationTopic): string {
    const key = topic.categoryKey;
    if (key === 'tips') return 'Health Tips';
    if (key === 'wellness') return 'Wellness';
    return 'Your Cycle';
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
}
