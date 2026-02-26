import { Injectable } from '@angular/core';

import { StorageService } from './storage.service';
import { ProfileService } from './profile.service';

type PinRecordV1 = {
  v: 1;
  algorithm: 'PBKDF2';
  hash: 'SHA-256';
  iterations: number;
  salt_b64: string;
  dk_b64: string;
};

@Injectable({
  providedIn: 'root',
})
export class PinService {
  private static readonly PIN_RECORD_KEY = 'pinRecord';

  private unlocked = false;

  constructor(
    private readonly storageService: StorageService,
    private readonly profileService: ProfileService,
  ) {}

  isUnlocked(): boolean {
    return this.unlocked;
  }

  lock(): void {
    this.unlocked = false;
  }

  async isPinLockEnabled(): Promise<boolean> {
    const profile = await this.profileService.getOrCreateProfile();
    return !!profile.settings.pinEnabled;
  }

  async setPinLockEnabled(enabled: boolean): Promise<void> {
    await this.updatePinEnabled(enabled);
  }

  async isPinSet(): Promise<boolean> {
    const rec = await this.storageService.getSecure<PinRecordV1>(PinService.PIN_RECORD_KEY);
    return !!rec;
  }

  async clearPin(): Promise<void> {
    await this.storageService.removeSecure(PinService.PIN_RECORD_KEY);
    this.unlocked = false;

    await this.updatePinEnabled(false);
  }

  async setPin(pin: string): Promise<void> {
    if (!/^[0-9]{4}$/.test(pin)) {
      throw new Error('PIN must be 4 digits');
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iterations = 150000;

    const dk = await deriveKeyBytes(pin, salt, iterations);

    const record: PinRecordV1 = {
      v: 1,
      algorithm: 'PBKDF2',
      hash: 'SHA-256',
      iterations,
      salt_b64: bytesToBase64(salt),
      dk_b64: bytesToBase64(dk),
    };

    await this.storageService.setSecure(PinService.PIN_RECORD_KEY, record);
    this.unlocked = true;

    await this.updatePinEnabled(true);
  }

  async verifyPin(pin: string): Promise<boolean> {
    if (!/^[0-9]{4}$/.test(pin)) return false;

    const record = await this.storageService.getSecure<PinRecordV1>(PinService.PIN_RECORD_KEY);
    if (!record) return false;

    const salt = base64ToBytes(record.salt_b64);
    const expected = base64ToBytes(record.dk_b64);

    const actual = await deriveKeyBytes(pin, salt, record.iterations);

    const ok = timingSafeEqual(expected, actual);
    this.unlocked = ok;

    if (ok) {
      await this.updatePinEnabled(true);
    }

    return ok;
  }

  private async updatePinEnabled(enabled: boolean): Promise<void> {
    try {
      const profile = await this.profileService.getProfile();
      if (!profile) return;
      if (profile.settings.pinEnabled === enabled) return;

      await this.profileService.upsertProfile({
        ...profile,
        settings: {
          ...profile.settings,
          pinEnabled: enabled,
          pinHash: undefined,
        },
      });
    } catch {
    }
  }
}

async function deriveKeyBytes(pin: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const pinKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      iterations,
      salt: toArrayBuffer(salt),
    },
    pinKey,
    256,
  );

  return new Uint8Array(bits);
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}
