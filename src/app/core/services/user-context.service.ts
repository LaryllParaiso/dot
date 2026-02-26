import { Injectable } from '@angular/core';

import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class UserContextService {
  private userIdPromise: Promise<string> | null = null;

  constructor(private readonly storageService: StorageService) {}

  getUserId(): Promise<string> {
    if (this.userIdPromise) return this.userIdPromise;
    this.userIdPromise = this.getOrCreateUserId();
    return this.userIdPromise;
  }

  async setUserId(userId: string): Promise<void> {
    await this.storageService.init();
    await this.storageService.set('activeUserId', userId);
    this.userIdPromise = Promise.resolve(userId);
  }

  private async getOrCreateUserId(): Promise<string> {
    await this.storageService.init();

    const existing = await this.storageService.get<string>('activeUserId');
    if (existing) return existing;

    const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : randomId();
    await this.storageService.set('activeUserId', id);
    return id;
  }
}

function randomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}
