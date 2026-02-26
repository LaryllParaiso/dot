import { Component, NgZone, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';

import { PinService } from '../../core/services/pin.service';
import { ProfileService } from '../../core/services/profile.service';
import { StorageService } from '../../core/services/storage.service';

type PinMode = 'setup' | 'unlock' | 'change';

type PinStep = 'verify' | 'enter' | 'confirm';

@Component({
  selector: 'app-pin',
  templateUrl: './pin.page.html',
  styleUrls: ['./pin.page.scss'],
  standalone: false,
})
export class PinPage implements OnInit {
  mode: PinMode = 'unlock';
  step: PinStep = 'enter';

  showPin = false;

  title = 'Enter PIN';
  subtitle = 'Enter your 4-digit PIN to unlock';

  error: string | null = null;

  pin = '';
  firstPin: string | null = null;

  private returnUrl = '/home';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly alertController: AlertController,
    private readonly pinService: PinService,
    private readonly profileService: ProfileService,
    private readonly storageService: StorageService,
    private readonly zone: NgZone,
  ) {}

  async ngOnInit(): Promise<void> {
    await this.storageService.init();

    const qp = this.route.snapshot.queryParamMap;
    const requestedMode = qp.get('mode');
    const returnUrl = qp.get('returnUrl');
    if (returnUrl) this.returnUrl = returnUrl;

    const hasPin = await this.pinService.isPinSet();

    if (requestedMode === 'change' && hasPin) {
      this.mode = 'change';
      this.step = 'verify';
      this.title = 'Change PIN';
      this.subtitle = 'Enter your current PIN';
    } else if (requestedMode === 'set') {
      this.mode = 'setup';
      this.step = 'enter';
      this.title = 'Create PIN';
      this.subtitle = 'Create a 4-digit PIN';
    } else {
      this.mode = 'unlock';
      this.title = 'Enter PIN';
      this.subtitle = 'Enter your 4-digit PIN to unlock';
    }

    this.resetInput();
  }

  pressDigit(d: number): void {
    this.zone.run(() => {
      if (this.pin.length >= 4) return;
      this.error = null;
      this.pin += String(d);
      if (this.pin.length === 4) {
        void this.submit();
      }
    });
  }

  backspace(): void {
    this.zone.run(() => {
      if (this.pin.length === 0) return;
      this.error = null;
      this.pin = this.pin.slice(0, -1);
    });
  }

  clear(): void {
    this.zone.run(() => {
      this.error = null;
      this.pin = '';
    });
  }

  async submit(): Promise<void> {
    await this.zone.run(async () => {
      if (this.pin.length !== 4) return;

      if (this.mode === 'setup' || this.mode === 'change') {
        await this.submitSetupOrChange();
        return;
      }

      const ok = await this.pinService.verifyPin(this.pin);
      if (!ok) {
        this.error = 'Incorrect PIN';
        this.pin = '';
        return;
      }

      await this.router.navigateByUrl(this.returnUrl, { replaceUrl: true });
    });
  }

  async skip(): Promise<void> {
    if (this.mode !== 'setup') return;
    await this.router.navigateByUrl(this.returnUrl, { replaceUrl: true });
  }

  toggleShowPin(): void {
    this.zone.run(() => {
      this.showPin = !this.showPin;
    });
  }

  async resetPin(): Promise<void> {
    const profile = await this.profileService.getOrCreateProfile();
    const q = (profile.settings.securityQuestion ?? '').trim();
    const a = (profile.settings.securityAnswer ?? '').trim();

    if (q && a) {
      await this.promptSecurityQuestionThenConfirmReset(q, a);
      return;
    }

    await this.confirmResetPin();
  }

  private async promptSecurityQuestionThenConfirmReset(question: string, expectedAnswer: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Security question',
      message: question,
      inputs: [
        {
          name: 'answer',
          type: 'password',
          placeholder: 'Answer',
        },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Continue',
          handler: (data: { answer?: string }) => {
            const given = (data?.answer ?? '').trim().toLowerCase();
            const expected = expectedAnswer.trim().toLowerCase();
            if (given !== expected) {
              void this.showSecurityAnswerError();
              return false;
            }
            void this.confirmResetPin();
            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  private async showSecurityAnswerError(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Incorrect answer',
      message: 'Please try again.',
      buttons: [{ text: 'OK' }],
    });
    await alert.present();
  }

  private async confirmResetPin(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Reset PIN?',
      message: 'This will remove the PIN lock from this app on this device.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Reset',
          role: 'destructive',
          handler: () => {
            void this.resetPinConfirmed();
          },
        },
      ],
    });

    await alert.present();
  }

  private async resetPinConfirmed(): Promise<void> {
    await this.pinService.clearPin();
    await this.router.navigateByUrl(this.returnUrl, { replaceUrl: true });
  }

  private async submitSetupOrChange(): Promise<void> {
    if (this.mode === 'change' && this.step === 'verify') {
      const ok = await this.pinService.verifyPin(this.pin);
      if (!ok) {
        this.error = 'Incorrect PIN';
        this.pin = '';
        return;
      }

      this.pin = '';
      this.firstPin = null;
      this.step = 'enter';
      this.title = 'Create PIN';
      this.subtitle = 'Create a new 4-digit PIN';
      return;
    }

    if (this.step === 'enter') {
      this.firstPin = this.pin;
      this.pin = '';
      this.step = 'confirm';
      this.title = 'Confirm PIN';
      this.subtitle = 'Re-enter your PIN';
      return;
    }

    if (!this.firstPin) {
      this.resetInput();
      return;
    }

    if (this.pin !== this.firstPin) {
      this.error = 'PINs do not match';
      this.resetInput();
      return;
    }

    await this.pinService.setPin(this.pin);
    await this.router.navigateByUrl(this.returnUrl, { replaceUrl: true });
  }

  private resetInput(): void {
    this.error = null;
    this.pin = '';
    this.firstPin = this.step === 'enter' ? null : this.firstPin;
  }
}
