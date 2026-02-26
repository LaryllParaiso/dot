import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { addDays, isBefore } from 'date-fns';

import { Prediction, UserProfile } from '../models';
import { PredictionService } from './prediction.service';
import { ProfileService } from './profile.service';

const PERIOD_REMINDER_ID = 11001;
const SYMPTOM_REMINDER_ID = 11002;
const ANDROID_CHANNEL_ID = 'dot-reminders';
const TEST_NOTIFICATION_ID = 11999;

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  constructor(
    private readonly profileService: ProfileService,
    private readonly predictionService: PredictionService,
  ) {}

  async scheduleTestNotificationInSeconds(secondsFromNow = 10): Promise<Date | null> {
    if (Capacitor.getPlatform() === 'web') {
      return null;
    }

    const granted = await this.ensurePermission();
    if (!granted) {
      return null;
    }

    await this.ensureChannel();

    try {
      await LocalNotifications.cancel({
        notifications: [{ id: TEST_NOTIFICATION_ID }],
      });
    } catch {}

    const fireDate = new Date(Date.now() + secondsFromNow * 1000);
    await LocalNotifications.schedule({
      notifications: [
        {
          id: TEST_NOTIFICATION_ID,
          title: 'Dot test notification',
          body: 'If you see this, local notifications are working.',
          ...(Capacitor.getPlatform() === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
          schedule: {
            at: fireDate,
            allowWhileIdle: true,
          },
        },
      ],
    });

    return fireDate;
  }

  async getPendingNotifications(): Promise<unknown> {
    if (Capacitor.getPlatform() === 'web') {
      return { notifications: [] };
    }

    return LocalNotifications.getPending();
  }

  async sync(): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      return;
    }

    const profile = await this.profileService.getOrCreateProfile();
    const prediction = await this.predictionService.recomputeAndSave();
    await this.syncWith(profile, prediction, true);
  }

  async syncIfGranted(): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      return;
    }

    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') {
      return;
    }

    const profile = await this.profileService.getOrCreateProfile();
    const prediction = await this.predictionService.getLatestPrediction();
    await this.syncWith(profile, prediction, false);
  }

  async syncWith(profile: UserProfile, prediction: Prediction | null, requestPermission: boolean): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      return;
    }

    if (!profile.notificationPreferences.enabled) {
      await this.cancelAllManaged();
      return;
    }

    const granted = requestPermission ? await this.ensurePermission() : (await LocalNotifications.checkPermissions()).display === 'granted';
    if (!granted) {
      await this.cancelAllManaged();
      return;
    }

    await this.cancelAllManaged();
    await this.ensureChannel();

    const periodTime = parseTimeOrDefault(profile.notificationPreferences.reminderTime);
    const symptomTime = parseTimeOrDefault(
      profile.notificationPreferences.symptomReminderTime || profile.notificationPreferences.reminderTime,
    );
    const now = new Date();

    if (prediction) {
      const reminderDate = combineDateAndTime(
        addDays(startOfDayLocal(prediction.predictedStartDate), -Math.floor(profile.notificationPreferences.daysBefore)),
        periodTime.hour,
        periodTime.minute,
      );

      if (!isBefore(reminderDate, now)) {
        await LocalNotifications.schedule({
          notifications: [
            {
              id: PERIOD_REMINDER_ID,
              title: 'Period reminder',
              body: `Your period is expected to start in ${Math.floor(profile.notificationPreferences.daysBefore)} day(s).`,
              ...(Capacitor.getPlatform() === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
              schedule: {
                at: reminderDate,
                allowWhileIdle: true,
              },
            },
          ],
        });
      }
    }

    if (profile.notificationPreferences.symptomReminder) {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: SYMPTOM_REMINDER_ID,
            title: 'Symptom check-in',
            body: 'Log how you feel today in Dot.',
            ...(Capacitor.getPlatform() === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
            schedule: {
              on: { hour: symptomTime.hour, minute: symptomTime.minute },
              repeats: true,
              allowWhileIdle: true,
            },
          },
        ],
      });
    }
  }

  async cancelAllManaged(): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      return;
    }

    try {
      await LocalNotifications.cancel({
        notifications: [{ id: PERIOD_REMINDER_ID }, { id: SYMPTOM_REMINDER_ID }],
      });
    } catch {}
  }

  private async ensurePermission(): Promise<boolean> {
    const status = await LocalNotifications.checkPermissions();
    if (status.display === 'granted') return true;

    const req = await LocalNotifications.requestPermissions();
    return req.display === 'granted';
  }

  private async ensureChannel(): Promise<void> {
    if (Capacitor.getPlatform() !== 'android') return;

    try {
      await LocalNotifications.createChannel({
        id: ANDROID_CHANNEL_ID,
        name: 'Dot Reminders',
        description: 'Period and symptom reminders',
        importance: 4,
      });
    } catch {}
  }
}

function parseTimeOrDefault(value: string): { hour: number; minute: number } {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!m) return { hour: 9, minute: 0 };
  return { hour: Number(m[1]), minute: Number(m[2]) };
}

function combineDateAndTime(date: Date, hour: number, minute: number): Date {
  const d = new Date(date);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function startOfDayLocal(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}
