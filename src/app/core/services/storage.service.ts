import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private static readonly MASTER_KEY_STORAGE_KEY = '__dot_master_key_v1__';

  private storage: Storage | null = null;
  private initPromise: Promise<void> | null = null;

  constructor(private readonly ionicStorage: Storage) {}

  init(): Promise<void> {
    if (this.initPromise) return this.initPromise;
    this.initPromise = this.initInternal();
    return this.initPromise;
  }

  reset(): void {
    this.storage = null;
    this.initPromise = null;
  }

  async set<T>(key: string, value: T): Promise<void> {
    const s = await this.getStorage();
    await s.set(key, value);
  }

  async get<T>(key: string): Promise<T | null> {
    const s = await this.getStorage();
    const value = await s.get(key);
    return (value ?? null) as T | null;
  }

  async remove(key: string): Promise<void> {
    const s = await this.getStorage();
    await s.remove(key);
  }

  async clear(): Promise<void> {
    const s = await this.getStorage();
    await s.clear();
  }

  async keys(): Promise<string[]> {
    const s = await this.getStorage();
    const keys = await s.keys();
    return Array.isArray(keys) ? keys : [];
  }

  async setSecure<T>(key: string, value: T): Promise<void> {
    const plaintext = JSON.stringify(value);
    const encrypted = await this.encryptString(plaintext);
    await this.set<string>(key, encrypted);
  }

  async getSecure<T>(key: string): Promise<T | null> {
    const enc = await this.get<string>(key);
    if (!enc) return null;
    const plaintext = await this.decryptString(enc);
    return JSON.parse(plaintext) as T;
  }

  async removeSecure(key: string): Promise<void> {
    await this.remove(key);
  }

  private async initInternal(): Promise<void> {
    this.storage = await this.ionicStorage.create();
    await this.ensureMasterKey();
  }

  private async getStorage(): Promise<Storage> {
    await this.init();
    if (!this.storage) {
      throw new Error('Storage not initialized');
    }
    return this.storage;
  }

  private async ensureMasterKey(): Promise<void> {
    const existing = await this.storage?.get(StorageService.MASTER_KEY_STORAGE_KEY);
    if (typeof existing === 'string' && existing.length > 0) return;

    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt'],
    );

    const raw = new Uint8Array(await crypto.subtle.exportKey('raw', key));
    await this.storage?.set(StorageService.MASTER_KEY_STORAGE_KEY, bytesToBase64(raw));
  }

  private async getMasterKey(): Promise<CryptoKey> {
    const s = await this.getStorage();
    const rawB64 = await s.get(StorageService.MASTER_KEY_STORAGE_KEY);

    if (typeof rawB64 !== 'string' || rawB64.length === 0) {
      throw new Error('Missing master key');
    }

    const raw = base64ToBytes(rawB64);
    const rawKeyData = toArrayBuffer(raw);

    return crypto.subtle.importKey(
      'raw',
      rawKeyData,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
  }

  private async encryptString(plaintext: string): Promise<string> {
    const key = await this.getMasterKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = new TextEncoder().encode(plaintext);
    const ivData = toArrayBuffer(iv);

    const ciphertext = new Uint8Array(
      await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: ivData },
        key,
        data,
      ),
    );

    return `v1.${bytesToBase64(iv)}.${bytesToBase64(ciphertext)}`;
  }

  private async decryptString(payload: string): Promise<string> {
    const parts = payload.split('.');
    if (parts.length !== 3 || parts[0] !== 'v1') {
      throw new Error('Invalid secure payload');
    }

    const key = await this.getMasterKey();
    const iv = base64ToBytes(parts[1]);
    const ciphertext = base64ToBytes(parts[2]);
    const ivData = toArrayBuffer(iv);
    const ciphertextData = toArrayBuffer(ciphertext);

    const plaintextBytes = new Uint8Array(
      await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: ivData },
        key,
        ciphertextData,
      ),
    );

    return new TextDecoder().decode(plaintextBytes);
  }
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
