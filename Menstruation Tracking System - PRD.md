# Menstruation Tracking System - PRD

## Overview
**Target:** Teenage girls (13-19) at Bicos National High School  
**Goal:** Simple Android app to track menstrual cycles, predict periods, log symptoms, and provide educational content  
**Key Value:** Empower girls to understand their cycles, reduce anxiety, and promote menstrual health awareness

## Reference Applications & Documentation

### Competitor Analysis
- **Period Calendar** - https://play.google.com/store/apps/details?id=com.popularapp.periodcalendar&hl=en
  - Study: Simple calendar interface, color-coded cycle phases, prediction accuracy
  - Learn from: Easy data entry, visual clarity, symptom icons
  
- **Flo** - https://flo.health/
  - Study: Comprehensive health tracking, educational content structure, community features
  - Learn from: Onboarding flow, personalized insights, data visualization

### Technical Documentation
- **Ionic Framework** - https://ionicframework.com/docs
- **Angular** - https://angular.io/docs
- **Ionic Native** - https://ionicframework.com/docs/native
- **SQLite Plugin** - https://github.com/storesafe/cordova-sqlite-storage
- **Local Notifications** - https://github.com/katzer/cordova-plugin-local-notifications
- **Chart.js** - https://www.chartjs.org/docs/latest/
- **Moment.js** - https://momentjs.com/docs/
- **Material Design Guidelines** - https://m3.material.io/

### Health & Educational Resources
- **WHO Menstrual Health** - https://www.who.int/health-topics/menstrual-health
- **UNICEF Period Tracking** - https://www.unicef.org/innovation/oky-period-tracker
- **Teen Health Education** - https://www.plannedparenthood.org/learn/teens

## Core Features

### 1. Cycle Tracking
- Log period start/end dates
- Record flow level (light/medium/heavy)
- Auto-calculate cycle length
- Mark irregular cycles

### 2. Symptom Logging
- Physical symptoms (cramps, headache, fatigue, bloating, acne, breast tenderness)
- Mood tracking (happy, sad, moody, anxious, energetic)
- Free-text notes
- Severity levels (1-5)

### 3. Period Prediction
- Predict next period based on historical data
- Show predictions on calendar with confidence indicator
- Adjust predictions with more data
- Fertility window estimation (educational purposes only)

### 4. Notifications
- Remind user 3-5 days before predicted period
- Customizable reminder timing
- Optional symptom logging reminders
- "Period started" quick log notification

### 5. Visualization
- Calendar view with period dates
- Charts showing cycle patterns
- Stats dashboard (avg cycle length, period duration, cycle regularity)
- Symptom trends over time

### 6. Educational Content
- Menstrual health basics (stored locally)
- Hygiene management tips
- Understanding cycle phases
- When to see a doctor
- Age-appropriate information
- FAQ section

### 7. Security
- PIN/password protection
- Biometric unlock (fingerprint) optional
- Local data encryption
- All data stored on device only
- Privacy mode (hide app icon/name)

### 8. Backup/Restore
- Export all data to TXT file
- Save to device storage
- Import TXT to restore/sync data on new device
- Backup reminder every 3 months

## UI/UX Design

### Design Principles
- **Simple & Intuitive:** Minimal steps to log data
- **Teen-Friendly:** Approachable colors, non-clinical language, inclusive illustrations
- **Privacy-First:** Discrete app name/icon, quick PIN lock
- **Encouraging:** Positive reinforcement, celebration of consistent tracking
- **Educational:** Seamlessly integrate learning without overwhelming

### Color Palette
**Primary Colors:**
- Soft Pink: `#FF9AA2` (main accent)
- Lavender: `#B19CD9` (secondary)
- Mint: `#A8E6CF` (success/positive)
- Peach: `#FFB6A3` (warnings/alerts)

**Neutral Colors:**
- White: `#FFFFFF` (background)
- Light Gray: `#F5F5F5` (cards/sections)
- Dark Gray: `#4A4A4A` (text)
- Medium Gray: `#9E9E9E` (secondary text)

**Semantic Colors:**
- Period Days: `#FF6B9D` (bold pink)
- Predicted Days: `#FFB3C6` (light pink)
- Fertile Window: `#A8E6CF` (educational, soft green)
- Today: `#FFD93D` (yellow highlight)

### Typography
- **Headings:** Poppins Bold (16-24px)
- **Body:** Inter Regular (14-16px)
- **Labels:** Inter Medium (12-14px)
- **Stats/Numbers:** Poppins SemiBold (18-32px)

### Key Screens & Layouts

#### 1. Splash Screen
- App logo with tagline
- Friendly illustration
- Progress indicator
- 2-3 second display

#### 2. Onboarding (First Launch)
**Slide 1:** Welcome
- Friendly illustration
- "Track your cycle with confidence"
- Skip/Next buttons

**Slide 2:** Features Overview
- Icon grid showing key features
- Brief descriptions
- "Your data stays private"

**Slide 3:** Setup
- "When did your last period start?"
- Calendar date picker
- "Average cycle length?" (dropdown: 21-35 days, default 28)
- Optional: "Set up PIN protection"

#### 3. Home/Dashboard
**Top Section:**
- Circular progress indicator showing days until next period
- "X days until your period" or "Period Day X"
- Prediction confidence badge (3 dots, 2 dots, 1 dot based on data)

**Middle Section:**
- Mini calendar (current week view)
- Period days in pink, predicted in light pink
- Tap date to expand to full calendar

**Quick Actions (Bottom Cards):**
- "Log Today" button (prominent, center)
- "Period Started" quick button
- "Add Symptoms" button
- Last logged info summary

**Bottom Navigation:**
- Home (icon: calendar)
- Log (icon: plus)
- Insights (icon: chart)
- Learn (icon: book)
- Settings (icon: gear)

#### 4. Calendar View (Full Month)
**Layout:**
- Month/Year header with navigation arrows
- Grid calendar with date numbers
- Color-coded days:
  - Pink fill: Period days
  - Light pink outline: Predicted period
  - Green dot: Fertile window (if enabled)
  - Yellow outline: Today
  - Small dots below date: Symptoms logged

**Interaction:**
- Tap date to view/add details
- Long press for quick actions
- Swipe to change months
- Toggle views: Month/3-Month/Year

**Legend (Bottom):**
- Color-coded key explaining indicators

#### 5. Log Entry Screen
**Header:**
- "Log Your Day" title
- Date selector (default: today)
- Close/Save buttons

**Section 1: Period Status**
- Toggle: "Period started today" / "Period ended today"
- Flow level selector (visual icons: light drop, medium drops, heavy drops)

**Section 2: Symptoms**
- Grid of symptom cards with icons:
  - Physical: Cramps, Headache, Fatigue, Bloating, Acne, Breast Tenderness, Back Pain
  - Emotional: Happy, Sad, Anxious, Moody, Energetic, Irritable
- Tap to select (multi-select)
- Selected items show colored border
- Severity slider appears when symptom selected (1-5)

**Section 3: Notes**
- Expandable text area
- Placeholder: "How are you feeling today?"
- Character limit: 500

**Bottom:**
- "Save" button (prominent)
- "Cancel" text button

#### 6. Insights/Charts Screen
**Top Tabs:**
- Overview | Cycle | Symptoms

**Overview Tab:**
- Stats cards (grid layout):
  - Average Cycle Length: "28 days"
  - Average Period Duration: "5 days"
  - Cycle Regularity: "Regular" (with icon)
  - Next Period: "Jan 15" with countdown
  
**Cycle Tab:**
- Line chart: Cycle length over time (last 6-12 cycles)
- Bar chart: Period duration comparison
- Timeline view of last 3 cycles

**Symptoms Tab:**
- Frequency chart: Most common symptoms
- Heatmap calendar: Symptom intensity over month
- Pattern insights: "You often experience cramps 1 day before your period"

**Export Button (Top Right):**
- "Share Insights" - export as image/PDF

#### 7. Educational Content Screen
**Layout:**
- Search bar at top
- Category cards:
  - Understanding Your Cycle
  - Menstrual Hygiene
  - Common Symptoms
  - When to See a Doctor
  - Nutrition & Exercise
  - Myths vs Facts

**Article View:**
- Clean reading layout
- Illustrations/diagrams
- "Was this helpful?" feedback buttons
- Related articles at bottom
- Bookmark icon (save favorites)

#### 8. Settings Screen
**Sections (List Format):**

**Account & Privacy:**
- Change PIN
- Enable Biometric Lock
- Privacy Mode toggle

**Notifications:**
- Period Reminders toggle
- Days before to remind (slider: 1-7 days)
- Symptom Log Reminders toggle
- Notification time picker

**Cycle Settings:**
- Average cycle length
- Period duration
- Show fertile window toggle
- Irregular cycle mode

**Backup & Data:**
- Create Backup button
- Restore from Backup button
- Last backup: [date/time]
- Auto-backup reminder toggle

**Appearance:**
- Theme: Light/Dark/Auto
- Color scheme selector
- Calendar start day (Sun/Mon)

**About:**
- App version
- Privacy Policy
- Terms of Use
- How to Use (tutorial)
- Contact Support

#### 9. Backup Manager Screen
**Create Backup Section:**
- "Export Your Data" button
- Backup includes: cycles, symptoms, settings
- File name preview: "MenstrualTrack_Backup_[date].txt"
- Save location selector

**Restore Backup Section:**
- "Import Data" button
- File picker
- Warning: "This will replace current data"
- Preview backup details before importing

**Backup History:**
- List of created backups with dates
- "Share" button for each backup

### UI Components Library

#### Buttons
**Primary Button:**
- Full width or auto-width
- Rounded corners (12px)
- Pink background, white text
- Shadow: 0 2px 8px rgba(255, 106, 157, 0.3)
- Hover: slightly darker pink

**Secondary Button:**
- Outlined style
- Pink border, pink text
- No shadow

**Icon Button:**
- Circular or square (40x40px)
- Light gray background
- Icon centered

#### Cards
- White background
- Border radius: 16px
- Shadow: 0 2px 12px rgba(0, 0, 0, 0.08)
- Padding: 16-24px
- Hover: slight lift animation

#### Form Inputs
**Text Input:**
- Light gray background
- Border on focus (pink)
- Rounded corners (8px)
- Clear button (X) when filled

**Date Picker:**
- Calendar popup
- Current date highlighted
- Period dates pre-filled

**Toggle Switch:**
- iOS-style switch
- Pink when active

**Slider:**
- Pink track when active
- Circle thumb with shadow

#### Icons
- Use Ionicons or custom illustrated icons
- Consistent line weight
- 24px or 32px sizes
- Pink or gray colors

#### Illustrations
- Friendly, diverse characters
- Soft colors matching palette
- Simple, approachable style
- Inclusive representation

### Animations & Transitions

**Page Transitions:**
- Slide left/right for navigation
- Fade for modals
- Duration: 300ms

**Micro-interactions:**
- Button press: scale(0.95) + shadow reduction
- Card tap: slight scale + shadow increase
- Toggle switch: smooth slide
- Checkmark appears when symptom selected
- Confetti animation when logging 7+ consecutive days

**Loading States:**
- Skeleton screens for data loading
- Spinner for backup operations
- Progress bar for imports

**Empty States:**
- Friendly illustration
- Encouraging message
- Clear call-to-action
- Example: "No cycles logged yet. Tap 'Log Today' to start tracking!"

### Accessibility

- Minimum touch target: 44x44px
- Color contrast ratio: 4.5:1 minimum
- Text scalability support
- Screen reader labels for all interactive elements
- Keyboard navigation support (for future tablet version)
- Alternative text for illustrations

### Responsive Design

**Portrait (Primary):**
- Optimized for one-handed use
- Bottom navigation reachable
- Important actions in lower third

**Landscape:**
- Side-by-side layouts where appropriate
- Calendar expands to show more days

## Technical Stack

**Framework:** Ionic 7+ with Angular 16+  
**Language:** TypeScript 5+, HTML5, CSS3/SCSS  
**Platform:** Android (min API 24, target API 33)

**Storage:**
- SQLite (local database)
- Ionic Storage module
- Cordova File plugin (backup/restore)

**Key Libraries:**
- `@ionic-native/local-notifications` - reminders
- `@ionic-native/sqlite` - database
- `@ionic/storage-angular` - data persistence
- `moment.js` or `date-fns` - date handling
- `Chart.js` or `ng2-charts` - data visualization
- `cordova-plugin-file` - file operations
- `@ionic-native/fingerprint-aio` - biometric auth

**UI:** Ionic components + Material Design, custom SCSS for branding

## Data Model

### User Profile
```typescript
interface UserProfile {
  id: string;
  age?: number;
  avgCycleLength: number; // auto-calculated
  avgPeriodDuration: number; // auto-calculated
  notificationPreferences: {
    enabled: boolean;
    daysBefore: number;
    symptomReminder: boolean;
    reminderTime: string; // HH:mm
  };
  settings: {
    pinEnabled: boolean;
    pinHash?: string;
    biometricEnabled: boolean;
    theme: 'light' | 'dark' | 'auto';
    showFertileWindow: boolean;
    irregularMode: boolean;
    calendarStartDay: 0 | 1; // Sun=0, Mon=1
  };
  onboardingCompleted: boolean;
  lastBackup?: Date;
}
```

### Cycle
```typescript
interface Cycle {
  id: string;
  startDate: Date;
  endDate?: Date; // null if ongoing
  flowLevel: 'light' | 'medium' | 'heavy';
  cycleLength?: number; // calculated when next cycle starts
  isIrregular: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Symptom
```typescript
interface Symptom {
  id: string;
  cycleId: string;
  date: Date;
  physical: SymptomType[]; // ['cramps', 'headache', 'fatigue', 'bloating', 'acne', 'breast_tenderness', 'back_pain']
  emotional: MoodType[]; // ['happy', 'sad', 'anxious', 'moody', 'energetic', 'irritable']
  severity: { [key: string]: number }; // { 'cramps': 3, 'headache': 2 }
  notes?: string;
  createdAt: Date;
}
```

### Prediction
```typescript
interface Prediction {
  id: string;
  predictedStartDate: Date;
  predictedEndDate: Date;
  confidence: 'low' | 'medium' | 'high'; // based on data availability
  fertileWindowStart?: Date;
  fertileWindowEnd?: Date;
  basedOnCycles: string[]; // IDs of cycles used for prediction
  createdAt: Date;
}
```

### Backup File Format (TXT)
```
# Menstruation Tracking Backup v1.0
# Created: 2024-01-15T10:30:00Z
# App Version: 1.0.0

[USER_PROFILE]
age=15
avg_cycle_length=28
avg_period_duration=5
notification_enabled=true
notification_days_before=3
notification_time=09:00
pin_enabled=true
theme=light
show_fertile_window=false

[CYCLES]
id|start_date|end_date|flow_level|cycle_length|is_irregular|notes
c1|2024-01-01|2024-01-05|medium|28|false|
c2|2024-01-29|2024-02-03|heavy|30|false|felt more tired
c3|2024-02-28|2024-03-04|light|26|false|

[SYMPTOMS]
id|cycle_id|date|physical|emotional|severity|notes
s1|c1|2024-01-01|cramps,headache|moody|cramps:3,headache:2|slight pain
s2|c1|2024-01-02|fatigue,bloating|sad|fatigue:2,bloating:1|
s3|c2|2024-01-29|cramps,back_pain|anxious|cramps:4,back_pain:3|heavy cramps

[SETTINGS]
calendar_start_day=0
irregular_mode=false
last_backup=2024-01-15T10:30:00Z
```

## Key Algorithms

### Period Prediction Algorithm
```typescript
function predictNextPeriod(cycles: Cycle[]): Prediction {
  // Use last 3-6 cycles for prediction
  const recentCycles = cycles.slice(-6).filter(c => c.cycleLength);
  
  if (recentCycles.length < 2) {
    return null; // Not enough data
  }
  
  // Calculate average cycle length
  const avgLength = recentCycles.reduce((sum, c) => sum + c.cycleLength, 0) / recentCycles.length;
  
  // Calculate standard deviation for confidence
  const variance = recentCycles.reduce((sum, c) => sum + Math.pow(c.cycleLength - avgLength, 2), 0) / recentCycles.length;
  const stdDev = Math.sqrt(variance);
  
  // Determine confidence
  let confidence: 'low' | 'medium' | 'high';
  if (stdDev <= 2) confidence = 'high';
  else if (stdDev <= 5) confidence = 'medium';
  else confidence = 'low';
  
  // Predict next start date
  const lastCycleStart = cycles[cycles.length - 1].startDate;
  const predictedStart = addDays(lastCycleStart, Math.round(avgLength));
  
  // Calculate average period duration
  const avgDuration = recentCycles.reduce((sum, c) => {
    if (c.endDate) {
      return sum + differenceInDays(c.endDate, c.startDate);
    }
    return sum;
  }, 0) / recentCycles.filter(c => c.endDate).length;
  
  const predictedEnd = addDays(predictedStart, Math.round(avgDuration));
  
  // Calculate fertile window (ovulation ~14 days before next period)
  const fertileStart = addDays(predictedStart, -16);
  const fertileEnd = addDays(predictedStart, -12);
  
  return {
    predictedStartDate: predictedStart,
    predictedEndDate: predictedEnd,
    confidence,
    fertileWindowStart: fertileStart,
    fertileWindowEnd: fertileEnd,
    basedOnCycles: recentCycles.map(c => c.id)
  };
}
```

## Implementation Phases

**Phase 1 (Weeks 1-3):** Project setup, database schema, design system, basic UI components, PIN authentication  
**Phase 2 (Weeks 4-6):** Cycle logging, local storage, calendar view, home dashboard  
**Phase 3 (Weeks 7-9):** Prediction algorithm, notifications, insights/charts  
**Phase 4 (Weeks 10-12):** Symptom tracking, visualization, pattern analysis  
**Phase 5 (Weeks 13-14):** Backup/restore system, TXT export/import, validation  
**Phase 6 (Weeks 15-16):** Educational content, article pages, FAQ  
**Phase 7 (Weeks 17-19):** Testing, bug fixes, UI polish, accessibility improvements  
**Phase 8 (Week 20):** Deployment, documentation, user guide

## Constraints

- **No internet required** - fully offline app
- **No cloud sync** - all data local, manual backup only
- **No medical diagnosis** - tracking tool only, not medical device
- **Android only** - no iOS version
- **No external integrations** - standalone app
- **No social features** - no sharing or community
- Users must manually manage backup files
- Educational content must be pre-packaged (no dynamic updates)

## Success Metrics

**Adoption:** 70% download rate, 60% active after 3 months  
**Engagement:** 80% log 3+ cycles, 70% use notifications, 50% track symptoms regularly, 40% create backups  
**Accuracy:** Period prediction ±2 days for 75% of users with regular cycles  
**Performance:** <3s load time, <5% crash rate, <100MB storage after 1 year  
**Satisfaction:** 80% positive user rating, 60% report reduced period anxiety  
**Educational:** 65% access educational content, 80% show improved knowledge  
**UX:** 90% complete onboarding, 85% find app "easy to use" in surveys

## Development Notes

- Store min 12 months historical data, archive older
- Encrypt sensitive data using Android Keystore
- Validate backup file format on import with error handling
- Handle irregular cycles gracefully (don't predict if variance >7 days or <2 cycles logged)
- Provide clear error messages for all operations
- Include comprehensive onboarding tutorial
- Support dark/light themes with system preference detection
- Test on various Android devices (different screen sizes, OS versions)
- Optimize for battery life (efficient notification scheduling)
- Use lazy loading for educational content
- Implement proper state management (NgRx or similar)
- Follow Material Design motion guidelines
- Add haptic feedback for important actions
- Ensure all illustrations are culturally appropriate and inclusive