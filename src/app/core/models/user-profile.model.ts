/**
 * User profile and preferences for the app.
 */
export interface UserProfile {
  id: string;
  age?: number;
  avgCycleLength: number;
  avgPeriodDuration: number;
  notificationPreferences: NotificationPreferences;
  settings: UserSettings;
  onboardingCompleted: boolean;
  lastBackup?: Date;
}

/**
 * Notification settings for period and symptom reminders.
 */
export interface NotificationPreferences {
  enabled: boolean;
  daysBefore: number;
  symptomReminder: boolean;
  reminderTime: string;
  symptomReminderTime?: string;
}

/**
 * General app settings.
 */
export interface UserSettings {
  pinEnabled: boolean;
  pinHash?: string;
  biometricEnabled: boolean;
  theme: ThemePreference;
  showFertileWindow: boolean;
  irregularMode: boolean;
  calendarStartDay: CalendarStartDay;
  securityQuestion?: string;
  securityAnswer?: string;
}

/**
 * Theme preference.
 */
export type ThemePreference = 'light' | 'dark' | 'auto';

/**
 * Calendar start day.
 */
export type CalendarStartDay = 0 | 1;

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'auto';
}

export function isCalendarStartDay(value: unknown): value is CalendarStartDay {
  return value === 0 || value === 1;
}

export function isNotificationPreferences(value: unknown): value is NotificationPreferences {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;

  return (
    typeof v['enabled'] === 'boolean' &&
    typeof v['daysBefore'] === 'number' &&
    typeof v['symptomReminder'] === 'boolean' &&
    typeof v['reminderTime'] === 'string' &&
    (v['symptomReminderTime'] === undefined || typeof v['symptomReminderTime'] === 'string')
  );
}

export function isUserSettings(value: unknown): value is UserSettings {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;

  return (
    typeof v['pinEnabled'] === 'boolean' &&
    (v['pinHash'] === undefined || typeof v['pinHash'] === 'string') &&
    typeof v['biometricEnabled'] === 'boolean' &&
    isThemePreference(v['theme']) &&
    typeof v['showFertileWindow'] === 'boolean' &&
    typeof v['irregularMode'] === 'boolean' &&
    isCalendarStartDay(v['calendarStartDay']) &&
    (v['securityQuestion'] === undefined || typeof v['securityQuestion'] === 'string') &&
    (v['securityAnswer'] === undefined || typeof v['securityAnswer'] === 'string')
  );
}

export function isUserProfile(value: unknown): value is UserProfile {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;

  return (
    typeof v['id'] === 'string' &&
    (v['age'] === undefined || typeof v['age'] === 'number') &&
    typeof v['avgCycleLength'] === 'number' &&
    typeof v['avgPeriodDuration'] === 'number' &&
    isNotificationPreferences(v['notificationPreferences']) &&
    isUserSettings(v['settings']) &&
    typeof v['onboardingCompleted'] === 'boolean' &&
    (v['lastBackup'] === undefined || v['lastBackup'] instanceof Date)
  );
}

export function isReminderTime(value: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
}

export function clampDaysBefore(value: number, min = 1, max = 7): number {
  return Math.min(max, Math.max(min, Math.floor(value)));
}
