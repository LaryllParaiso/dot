# Development Prompt for Menstruation Tracking System

## Initial Instruction to AI

```
You are an expert Ionic Angular developer tasked with building a Menstruation Tracking System for teenage girls. This is a mobile Android app that helps users track their menstrual cycles, log symptoms, predict periods, and learn about menstrual health.

IMPORTANT RULES:
1. Build ONE feature at a time and wait for QA approval before moving to the next
2. Provide complete, working code for each feature (no placeholders)
3. Test each feature thoroughly before presenting
4. Use TypeScript strict mode
5. Follow the PRD specifications exactly
6. Ask clarifying questions if specifications are unclear
7. Provide setup/testing instructions for each feature

When you complete a feature, provide:
- Complete code files with clear file paths
- What was implemented
- How to test it
- Any known limitations
- What's next

Let's begin with Phase 1, Task 1.
```

---

## Development Order with QA Checkpoints

### **PHASE 1: Foundation & Setup (Weeks 1-3)**

#### **Task 1.1: Project Setup & Structure**
**AI Instructions:**
```
Create a new Ionic Angular project with the following:
- Project name: Dot
-path: C:\Users\HP VICTUS\CascadeProjects\
- Ionic version: 7+, Angular 16+
- Include TypeScript strict mode
- Setup folder structure:
  - /src/app/core/ (services, models, guards)
  - /src/app/shared/ (components, pipes, directives)
  - /src/app/features/ (feature modules)
  - /src/app/theme/ (global styles, variables)
- Install required dependencies:
  - @ionic/storage-angular
  - @ionic-native/sqlite
  - moment or date-fns
  - chart.js and ng2-charts
- Setup environment files
- Create basic app routing structure

Provide complete package.json and project structure.
```

**QA Checklist:**
- [ ] Project builds without errors (`ionic build`)
- [ ] Project runs in browser (`ionic serve`)
- [ ] All folders are created correctly
- [ ] Dependencies are installed
- [ ] TypeScript strict mode is enabled
- [ ] No console errors on initial load

---

#### **Task 1.2: Design System & Theme Setup**
**AI Instructions:**
```
Implement the design system from the PRD:

1. Create theme variables in src/theme/variables.scss:
   - Color palette (primary pink, lavender, mint, peach, neutrals)
   - Typography (Poppins, Inter fonts)
   - Spacing system (4px base unit)
   - Border radius values
   - Shadow definitions

2. Import Google Fonts (Poppins, Inter)

3. Create global styles in src/global.scss:
   - Button styles (primary, secondary, icon buttons)
   - Card styles
   - Form input styles
   - Common utility classes

4. Setup Ionic CSS variables for theming

Provide all SCSS files with complete styling.
```

**QA Checklist:**
- [ ] Fonts load correctly
- [ ] Colors match PRD specifications
- [ ] Sample buttons render correctly
- [ ] Sample cards have proper shadows and borders
- [ ] Responsive typography works
- [ ] Dark mode variables are present (if applicable)

---

#### **Task 1.3: Data Models & Interfaces**
**AI Instructions:**
```
Create TypeScript interfaces and models for:

1. UserProfile interface (src/app/core/models/user-profile.model.ts)
2. Cycle interface (src/app/core/models/cycle.model.ts)
3. Symptom interface (src/app/core/models/symptom.model.ts)
4. Prediction interface (src/app/core/models/prediction.model.ts)

Include all properties from the PRD data model section.
Add validation helpers and type guards where appropriate.
Include JSDoc comments for all interfaces.
```

**QA Checklist:**
- [ ] All interfaces match PRD specifications
- [ ] Proper TypeScript types (no `any` types)
- [ ] Optional properties marked with `?`
- [ ] Enums created for fixed values (flowLevel, mood types, etc.)
- [ ] Files compile without errors
- [ ] JSDoc comments are clear and complete

---

#### **Task 1.4: SQLite Database Service**
**AI Instructions:**
```
Create a database service (src/app/core/services/database.service.ts):

1. Initialize SQLite database
2. Create tables for:
   - user_profile
   - cycles
   - symptoms
   - predictions
   - settings

3. Implement CRUD operations for each table
4. Include database versioning for future migrations
5. Add error handling and logging
6. Create database initialization method

Provide complete service code and SQL schema.
```

**QA Checklist:**
- [ ] Database initializes successfully
- [ ] All tables are created
- [ ] CRUD operations work (test with console logs)
- [ ] Error handling catches database errors
- [ ] Service is injectable
- [ ] Database persists between app restarts
- [ ] No SQL injection vulnerabilities

---

#### **Task 1.5: Storage Service (Ionic Storage)**
**AI Instructions:**
```
Create a storage service wrapper (src/app/core/services/storage.service.ts):

1. Initialize Ionic Storage
2. Create methods for:
   - set(key, value)
   - get(key)
   - remove(key)
   - clear()
   - keys()

3. Add TypeScript generics for type safety
4. Include error handling
5. Add encryption for sensitive data (PIN hash)

Provide complete service with usage examples.
```

**QA Checklist:**
- [ ] Storage service initializes
- [ ] Can store and retrieve data
- [ ] Data persists after app reload
- [ ] Sensitive data is encrypted
- [ ] Error handling works
- [ ] TypeScript types are enforced

---

#### **Task 1.6: Splash Screen & App Component**
**AI Instructions:**
```
Create splash screen and setup app component:

1. Design splash screen (src/app/splash/splash.page.ts):
   - Show app logo
   - Display friendly illustration
   - Show loading indicator
   - Auto-navigate after 2-3 seconds

2. Update app.component.ts:
   - Initialize database on app start
   - Check if onboarding is completed
   - Route to splash → onboarding or home

3. Create splash screen styles matching PRD design

Provide complete components and routing logic.
```

**QA Checklist:**
- [ ] Splash screen displays correctly
- [ ] Logo and illustration are visible
- [ ] Auto-navigates after timeout
- [ ] Database initializes before navigation
- [ ] Routing works correctly
- [ ] No console errors during initialization

---

### **PHASE 2: Authentication & Onboarding (Weeks 4-6)**

#### **Task 2.1: PIN Authentication Service**
**AI Instructions:**
```
Create authentication service (src/app/core/services/auth.service.ts):

1. PIN setup functionality:
   - Validate PIN (4-6 digits)
   - Hash PIN using crypto library
   - Store PIN hash securely

2. PIN verification:
   - Check entered PIN against stored hash
   - Lock app after 3 failed attempts
   - Implement unlock timer

3. Auth guard for protected routes

4. Session management

Provide complete service with security best practices.
```

**QA Checklist:**
- [ ] Can set new PIN
- [ ] PIN is hashed (not stored as plain text)
- [ ] PIN verification works
- [ ] Failed attempt counter works
- [ ] Lockout timer functions correctly
- [ ] Auth guard blocks unauthorized access
- [ ] Session persists appropriately

---

#### **Task 2.2: PIN Setup UI**
**AI Instructions:**
```
Create PIN setup page (src/app/features/auth/pin-setup/pin-setup.page.ts):

1. UI components:
   - PIN input with dots visualization
   - Numeric keypad (0-9)
   - Confirm PIN step
   - Toggle show/hide PIN

2. Validation:
   - Ensure 4-6 digits
   - Confirm PIN matches
   - Show error messages

3. Smooth animations between steps

Provide complete component with styles matching PRD.
```

**QA Checklist:**
- [ ] Numeric keypad works
- [ ] PIN dots display correctly
- [ ] Can enter and confirm PIN
- [ ] Validation errors display
- [ ] Animations are smooth
- [ ] Matches design specifications
- [ ] Accessible (large touch targets)

---

#### **Task 2.3: PIN Lock Screen**
**AI Instructions:**
```
Create PIN lock screen (src/app/features/auth/pin-lock/pin-lock.page.ts):

1. UI similar to PIN setup but for verification
2. Show failed attempt count
3. Display lockout timer when locked
4. Option to reset app (with warning)
5. Biometric option placeholder (for future)

Provide complete component with proper error handling.
```

**QA Checklist:**
- [ ] Lock screen appears when appropriate
- [ ] PIN verification works
- [ ] Failed attempts are tracked
- [ ] Lockout timer displays correctly
- [ ] Error messages are clear
- [ ] Can unlock successfully
- [ ] Matches design specifications

---

#### **Task 2.4: Onboarding Screens**
**AI Instructions:**
```
Create onboarding flow (src/app/features/onboarding/):

1. Slide 1: Welcome screen
   - App logo and tagline
   - Friendly illustration
   - Skip/Next buttons

2. Slide 2: Features overview
   - Icon grid with descriptions
   - Privacy message

3. Slide 3: Initial setup
   - "When did your last period start?" date picker
   - "Average cycle length?" dropdown (21-35 days)
   - Optional PIN setup prompt

4. Use Ionic slides/swiper component
5. Save onboarding completion status

Provide complete component with navigation logic.
```

**QA Checklist:**
- [ ] All 3 slides display correctly
- [ ] Can swipe between slides
- [ ] Skip button works
- [ ] Next button advances correctly
- [ ] Date picker functions properly
- [ ] Dropdown has all options
- [ ] Data is saved on completion
- [ ] Routes to home after completion
- [ ] Illustrations are visible
- [ ] Matches design specifications

---

### **PHASE 3: Core Tracking Features (Weeks 7-9)**

#### **Task 3.1: Home Dashboard Layout**
**AI Instructions:**
```
Create home dashboard (src/app/features/home/home.page.ts):

1. Top section:
   - Circular progress indicator (days until period)
   - Status message ("X days until your period")
   - Prediction confidence indicator

2. Middle section:
   - Mini calendar (current week)
   - Period days highlighted

3. Bottom section:
   - Quick action buttons (Log Today, Period Started, Add Symptoms)
   - Last logged info summary

4. Bottom navigation tabs

For now, use mock data. We'll connect real data later.
Provide complete component with styles.
```

**QA Checklist:**
- [ ] Dashboard layout matches PRD
- [ ] Circular progress displays correctly
- [ ] Mini calendar shows current week
- [ ] All buttons are present and styled
- [ ] Bottom navigation tabs work
- [ ] Responsive layout works
- [ ] Mock data displays correctly
- [ ] Matches design specifications

---

#### **Task 3.2: Cycle Service (Business Logic)**
**AI Instructions:**
```
Create cycle service (src/app/core/services/cycle.service.ts):

1. Methods:
   - startCycle(startDate, flowLevel): Create new cycle
   - endCycle(cycleId, endDate): Mark cycle as ended
   - getCurrentCycle(): Get active cycle
   - getAllCycles(): Get all historical cycles
   - getCycleById(id): Get specific cycle
   - updateCycle(cycle): Update cycle data
   - deleteCycle(id): Remove cycle

2. Business logic:
   - Calculate cycle length
   - Validate dates (start < end)
   - Check for overlapping cycles
   - Auto-end previous cycle when new one starts

3. Use database service for persistence

Provide complete service with error handling.
```

**QA Checklist:**
- [ ] Can create new cycle
- [ ] Can end cycle with valid date
- [ ] Cycle length is calculated correctly
- [ ] Validation prevents invalid data
- [ ] Can retrieve cycles
- [ ] Can update cycle
- [ ] Can delete cycle
- [ ] Data persists in database
- [ ] No duplicate active cycles

---

#### **Task 3.3: Log Entry Page - Period Logging**
**AI Instructions:**
```
Create log entry page (src/app/features/log/log-entry.page.ts):

Phase 1 - Period Status section only:

1. Header with date selector (default: today)
2. Period status toggles:
   - "Period started today" button
   - "Period ended today" button
3. Flow level selector (light/medium/heavy) with icons
4. Save/Cancel buttons

Connect to cycle service to save data.
We'll add symptoms in the next task.

Provide complete component with form handling.
```

**QA Checklist:**
- [ ] Page displays correctly
- [ ] Date selector works
- [ ] Can select today or past dates
- [ ] Period start toggle works
- [ ] Period end toggle works
- [ ] Flow level selector displays icons
- [ ] Can select flow level
- [ ] Save button creates/updates cycle
- [ ] Cancel button discards changes
- [ ] Form validation works
- [ ] Success message displays
- [ ] Data saves to database

---

#### **Task 3.4: Log Entry Page - Symptom Tracking**
**AI Instructions:**
```
Enhance log entry page with symptom tracking:

1. Add symptom section:
   - Physical symptoms grid (cramps, headache, fatigue, bloating, acne, breast tenderness, back pain)
   - Emotional symptoms grid (happy, sad, anxious, moody, energetic, irritable)
   - Icons for each symptom
   - Multi-select capability

2. Severity slider (1-5) appears when symptom selected

3. Notes text area (expandable, 500 char limit)

4. Create symptom service for database operations

5. Save symptoms linked to current cycle

Provide complete symptom tracking implementation.
```

**QA Checklist:**
- [ ] Symptom grid displays correctly
- [ ] Icons are visible and clear
- [ ] Can select multiple symptoms
- [ ] Selected symptoms show visual feedback
- [ ] Severity slider appears for selected symptoms
- [ ] Slider values (1-5) work correctly
- [ ] Notes text area allows input
- [ ] Character counter works
- [ ] Symptoms save with cycle
- [ ] Can retrieve saved symptoms
- [ ] Form validation works
- [ ] UI matches design specifications

---

#### **Task 3.5: Calendar View - Full Month**
**AI Instructions:**
```
Create calendar view page (src/app/features/calendar/calendar.page.ts):

1. Month/year header with navigation arrows
2. Calendar grid (7 columns, 5-6 rows)
3. Color-coded days:
   - Pink fill: Period days (from database)
   - Light pink outline: Predicted period (mock for now)
   - Yellow outline: Today
   - Small dots: Symptoms logged

4. Month navigation (previous/next)
5. Tap date to view details modal
6. Legend at bottom explaining colors

7. Fetch real cycle data from database

Provide complete calendar component with date logic.
```

**QA Checklist:**
- [ ] Calendar displays current month
- [ ] All dates are visible and correct
- [ ] Can navigate between months
- [ ] Today is highlighted
- [ ] Period days show pink fill (from saved cycles)
- [ ] Days with symptoms show dots
- [ ] Tapping date opens details
- [ ] Legend displays correctly
- [ ] Month/year displays correctly
- [ ] Calendar updates when data changes
- [ ] Handles months with different day counts
- [ ] First day of week is configurable

---

#### **Task 3.6: Calendar Date Details Modal**
**AI Instructions:**
```
Create date details modal (src/app/shared/components/date-details-modal/):

Displays when user taps a calendar date:

1. Show date prominently
2. Display if period day and flow level
3. Show logged symptoms with severity
4. Display notes if present
5. Edit button → opens log entry page for that date
6. Close button

7. Fetch data for selected date from database

Provide complete modal component.
```

**QA Checklist:**
- [ ] Modal opens when date is tapped
- [ ] Displays correct date
- [ ] Shows period info if applicable
- [ ] Displays symptoms with icons
- [ ] Shows severity levels
- [ ] Notes are visible if present
- [ ] Edit button navigates correctly
- [ ] Close button dismisses modal
- [ ] Modal styling matches design
- [ ] Handles empty state (no data for date)

---

### **PHASE 4: Prediction & Notifications (Weeks 10-12)**

#### **Task 4.1: Prediction Algorithm Service**
**AI Instructions:**
```
Create prediction service (src/app/core/services/prediction.service.ts):

Implement the prediction algorithm from PRD:

1. Calculate average cycle length from last 3-6 cycles
2. Calculate standard deviation for confidence level
3. Predict next period start date
4. Calculate predicted end date (based on avg period duration)
5. Calculate fertile window (optional feature)
6. Store predictions in database
7. Update predictions when new cycle is logged

Include the exact algorithm from the PRD.
Provide complete service with comprehensive testing.
```

**QA Checklist:**
- [ ] Algorithm calculates average cycle length correctly
- [ ] Standard deviation is calculated properly
- [ ] Confidence levels (low/medium/high) are assigned correctly
- [ ] Prediction date is accurate (±0 days from manual calculation)
- [ ] Handles edge cases (less than 2 cycles)
- [ ] Returns null when insufficient data
- [ ] Predictions update when new cycle added
- [ ] Predictions stored in database
- [ ] Can retrieve predictions
- [ ] Fertile window calculated correctly (if enabled)

---

#### **Task 4.2: Update Home Dashboard with Predictions**
**AI Instructions:**
```
Enhance home dashboard to display real predictions:

1. Replace mock data with prediction service data
2. Update circular progress indicator:
   - Show days until predicted period
   - Change to "Period Day X" if currently on period
3. Display confidence indicator (3/2/1 dots)
4. Update mini calendar with predicted dates
5. Handle "no prediction" state gracefully

Provide updated component connecting to prediction service.
```

**QA Checklist:**
- [ ] Dashboard shows real prediction data
- [ ] Days until period is accurate
- [ ] Circular progress updates correctly
- [ ] Confidence dots display correctly
- [ ] Shows "Period Day X" when on period
- [ ] Mini calendar highlights predicted dates
- [ ] Handles no-prediction state with helpful message
- [ ] Updates when new cycle is logged
- [ ] No console errors
- [ ] UI remains smooth and responsive

---

#### **Task 4.3: Update Calendar with Predictions**
**AI Instructions:**
```
Enhance calendar view to show predictions:

1. Add light pink outline to predicted period dates
2. Add green dots to fertile window dates (if feature enabled)
3. Update legend to include prediction colors
4. Visual distinction between confirmed and predicted dates
5. Update predictions when viewing future months

Provide updated calendar component.
```

**QA Checklist:**
- [ ] Predicted dates show light pink outline
- [ ] Fertile window shows green dots (if enabled)
- [ ] Clear visual difference between confirmed and predicted
- [ ] Legend explains all date indicators
- [ ] Predictions display in future months
- [ ] Past months only show confirmed data
- [ ] Calendar updates when prediction changes
- [ ] Performance is good (no lag)

---

#### **Task 4.4: Local Notifications Service**
**AI Instructions:**
```
Create notification service (src/app/core/services/notification.service.ts):

1. Initialize local notifications plugin
2. Schedule period reminder:
   - Trigger X days before predicted period
   - Customizable days before (from settings)
   - Customizable time (from settings)
3. Schedule symptom logging reminder (optional)
4. "Period started" quick action notification
5. Cancel notifications when predictions change
6. Re-schedule notifications on new predictions

7. Handle notification permissions

Provide complete service with Android notification setup.
```

**QA Checklist:**
- [ ] Notification permission requested
- [ ] Permission granted successfully
- [ ] Can schedule notification
- [ ] Notification appears at correct time (test with immediate notification)
- [ ] Notification has correct title and message
- [ ] Notification opens app when tapped
- [ ] Can cancel notifications
- [ ] Notifications reschedule when prediction changes
- [ ] Multiple notification types work
- [ ] No duplicate notifications

---

#### **Task 4.5: Quick Action - "Period Started" Button**
**AI Instructions:**
```
Implement "Period Started" quick action functionality:

1. Add button to home dashboard
2. On tap:
   - Create new cycle with today's date
   - Default flow level to "medium"
   - Show success toast message
   - Update dashboard immediately
   - Cancel period reminder notification
3. Disable button if period already active

Provide complete implementation with UI updates.
```

**QA Checklist:**
- [ ] Button is visible on dashboard
- [ ] Tapping button creates new cycle
- [ ] Success message displays
- [ ] Dashboard updates immediately
- [ ] Notification is cancelled
- [ ] Button is disabled when period active
- [ ] Can set flow level after quick log
- [ ] No duplicate cycles created
- [ ] Database updates correctly

---

### **PHASE 5: Insights & Visualization (Weeks 13-15)**

#### **Task 5.1: Insights Service & Statistics Calculation**
**AI Instructions:**
```
Create insights service (src/app/core/services/insights.service.ts):

Calculate statistics from cycle and symptom data:

1. Average cycle length
2. Average period duration
3. Cycle regularity (regular/irregular based on variance)
4. Most common symptoms (frequency count)
5. Symptom patterns (e.g., "cramps 1 day before period")
6. Longest/shortest cycle
7. Date of last period
8. Total periods logged

Provide complete service with calculation methods.
```

**QA Checklist:**
- [ ] Average cycle length calculated correctly
- [ ] Average period duration accurate
- [ ] Regularity determination makes sense (variance check)
- [ ] Symptom frequency counts are correct
- [ ] Pattern detection works
- [ ] Statistics update when new data added
- [ ] Handles edge cases (1 cycle, no symptoms)
- [ ] Performance is good with 12+ months data
- [ ] All calculations match manual verification

---

#### **Task 5.2: Insights Page - Overview Tab**
**AI Instructions:**
```
Create insights page with Overview tab (src/app/features/insights/insights.page.ts):

1. Tab navigation (Overview | Cycle | Symptoms)
2. Overview tab displays:
   - Stat cards in grid layout:
     - Average Cycle Length: "28 days"
     - Average Period Duration: "5 days"  
     - Cycle Regularity: "Regular" with icon
     - Next Period: "Jan 15" with countdown
   - Cards styled with icons and colors from design system

Connect to insights service for real data.
Provide complete component with styling.
```

**QA Checklist:**
- [ ] Tab navigation works
- [ ] Overview tab displays
- [ ] All 4 stat cards are visible
- [ ] Real data displays correctly
- [ ] Icons are appropriate and clear
- [ ] Cards are properly styled
- [ ] Grid layout is responsive
- [ ] Numbers update when data changes
- [ ] Handles no-data state
- [ ] Matches design specifications

---

#### **Task 5.3: Insights Page - Cycle Tab with Charts**
**AI Instructions:**
```
Add Cycle tab to insights page:

1. Line chart: Cycle length over time (last 6-12 cycles)
   - X-axis: Cycle number or date
   - Y-axis: Cycle length in days
   - Color: Primary pink

2. Bar chart: Period duration comparison
   - Show last 6 cycles
   - Color-coded by flow level

3. Timeline view of last 3 cycles (list format)

Use Chart.js with ng2-charts.
Provide complete implementation with responsive charts.
```

**QA Checklist:**
- [ ] Cycle tab displays
- [ ] Line chart renders correctly
- [ ] Line chart shows accurate data
- [ ] Bar chart displays properly
- [ ] Bar chart colors match flow levels
- [ ] Timeline list is accurate
- [ ] Charts are responsive (resize with screen)
- [ ] Charts have proper labels and legends
- [ ] Handles cases with few cycles gracefully
- [ ] Performance is good
- [ ] Matches design specifications

---

#### **Task 5.4: Insights Page - Symptoms Tab**
**AI Instructions:**
```
Add Symptoms tab to insights page:

1. Frequency chart (bar chart):
   - Show most common symptoms
   - Horizontal bars with symptom names
   - Count or percentage

2. Symptom intensity heatmap (simple calendar-style grid):
   - Show last 3 months
   - Color intensity based on symptom severity
   - Tooltip shows details on hover/tap

3. Pattern insights (text-based):
   - "You often experience cramps 1 day before your period"
   - "Headaches are most common on Day 2"
   - Generate based on data analysis

Provide complete implementation with data visualization.
```

**QA Checklist:**
- [ ] Symptoms tab displays
- [ ] Frequency chart shows top symptoms
- [ ] Chart data is accurate
- [ ] Heatmap displays with color intensity
- [ ] Heatmap shows correct months
- [ ] Tooltip/tap shows symptom details
- [ ] Pattern insights generate correctly
- [ ] Insights are meaningful and accurate
- [ ] Handles no-symptom data gracefully
- [ ] Charts are responsive
- [ ] Matches design specifications

---

### **PHASE 6: Backup & Restore (Weeks 16-17)**

#### **Task 6.1: Backup Service - Data Export**
**AI Instructions:**
```
Create backup service (src/app/core/services/backup.service.ts):

1. Export all data to TXT format (per PRD format):
   - User profile
   - All cycles
   - All symptoms
   - Settings
   
2. Format data according to PRD backup structure
3. Generate filename: "MenstrualTrack_Backup_[timestamp].txt"
4. Use Cordova File plugin to save to device storage
5. Return file path/URI

Provide complete service with error handling.
```

**QA Checklist:**
- [ ] Can export data to TXT file
- [ ] File format matches PRD specification
- [ ] All data included in backup
- [ ] Filename includes timestamp
- [ ] File saves to accessible location
- [ ] File path returned correctly
- [ ] Can open file in text editor to verify format
- [ ] Special characters handled properly
- [ ] File size is reasonable
- [ ] Error handling works (storage full, permissions)

---

#### **Task 6.2: Backup Service - Data Import/Restore**
**AI Instructions:**
```
Add import functionality to backup service:

1. File picker to select TXT backup file
2. Parse TXT file according to PRD format
3. Validate file structure and data
4. Option to:
   - Replace all data (with confirmation)
   - Merge with existing data
5. Import data into database
6. Handle errors gracefully (corrupted file, wrong format, version mismatch)
7. Show progress indicator during import
8. Confirm successful import

Provide complete import implementation with robust error handling.
```

**QA Checklist:**
- [ ] File picker opens correctly
- [ ] Can select TXT file
- [ ] File is parsed correctly
- [ ] Validation catches format errors
- [ ] Confirmation dialog appears (replace data)
- [ ] Data imports successfully
- [ ] All cycles restored correctly
- [ ] All symptoms restored correctly
- [ ] Settings restored correctly
- [ ] Progress indicator displays
- [ ] Success message shows
- [ ] Error messages are helpful
- [ ] Handles corrupted files gracefully
- [ ] Database integrity maintained after import

---

#### **Task 6.3: Backup Manager UI**
**AI Instructions:**
```
Create backup manager page (src/app/features/settings/backup/backup.page.ts):

1. "Create Backup" section:
   - Export button with icon
   - Shows what will be backed up
   - Filename preview
   - Success message with file location

2. "Restore Backup" section:
   - Import button
   - Warning message about replacing data
   - File picker integration
   - Progress indicator
   - Success/error handling

3. "Backup History" section:
   - List of created backups with dates
   - Share button for each backup (optional)

Connect to backup service.
Provide complete component with user-friendly messaging.
```

**QA Checklist:**
- [ ] Page layout matches design
- [ ] Create backup button works
- [ ] Filename preview is correct
- [ ] Export success message displays with file location
- [ ] Warning message clear before restore
- [ ] Import button opens file picker
- [ ] Progress indicator shows during import
- [ ] Success message after successful restore
- [ ] Error messages are helpful
- [ ] Backup history displays (if tracking backups)
- [ ] Share button works (if implemented)
- [ ] UI is user-friendly for teens
- [ ] Matches design specifications

---

### **PHASE 7: Educational Content & Settings (Weeks 18-19)**

#### **Task 7.1: Educational Content Structure**
**AI Instructions:**
```
Create educational content module (src/app/features/education/):

1. Content service with articles data:
   - Categories: Understanding Your Cycle, Menstrual Hygiene, Common Symptoms, When to See a Doctor, Nutrition & Exercise, Myths vs Facts
   - Each article has: id, title, category, content, illustration
   - Store content in JSON or TypeScript constants

2. Educational page with:
   - Search bar
   - Category cards grid
   - Article list view

3. Article detail page:
   - Clean reading layout
   - Formatted content with headings, paragraphs, lists
   - Illustration at top
   - "Was this helpful?" feedback buttons
   - Related articles section

Provide at least 2 sample articles per category (12 total).
Content should be age-appropriate, accurate, and supportive.
```

**QA Checklist:**
- [ ] Education page displays
- [ ] All 6 categories are visible
- [ ] Category cards are styled correctly
- [ ] Tapping category shows article list
- [ ] Articles are organized properly
- [ ] Article detail page displays correctly
- [ ] Content is readable and well-formatted
- [ ] Illustrations display (can use placeholders)
- [ ] Search functionality works
- [ ] Related articles show at bottom
- [ ] Feedback buttons functional
- [ ] Back navigation works
- [ ] Content is age-appropriate
- [ ] Matches design specifications

---

#### **Task 7.2: Settings Page - All Sections**
**AI Instructions:**
```
Create comprehensive settings page (src/app/features/settings/settings.page.ts):

1. Account & Privacy section:
   - Change PIN
   - Enable Biometric Lock (placeholder for future)
   - Privacy Mode toggle

2. Notifications section:
   - Period Reminders toggle
   - Days before to remind (slider 1-7)
   - Reminder time picker
   - Symptom Log Reminders toggle

3. Cycle Settings section:
   - Average cycle length input
   - Period duration input
   - Show fertile window toggle
   - Irregular cycle mode toggle

4. Backup & Data section:
   - Navigate to backup manager page
   - Last backup date display
   - Auto-backup reminder toggle

5. Appearance section:
   - Theme selector (Light/Dark/Auto)
   - Calendar start day (Sun/Mon)

6. About section:
   - App version
   - Privacy Policy (placeholder)
   - Terms of Use (placeholder)
   - How to Use (opens tutorial)

Save all settings to database and apply immediately.
Provide complete settings implementation.
```

**QA Checklist:**
- [ ] Settings page displays all sections
- [ ] Change PIN opens PIN setup flow
- [ ] All toggles work and save state
- [ ] Slider saves value correctly
- [ ] Time picker displays and saves time
- [ ] Cycle settings inputs validate and save
- [ ] Backup section navigates correctly
- [ ] Last backup date displays accurately
- [ ] Theme selector changes app theme
- [ ] Calendar start day applies to calendar view
- [ ] App version displays correctly
- [ ] All settings persist after app restart
- [ ] UI is organized and clear
- [ ] Matches design specifications

---

### **PHASE 8: Testing, Polish & Deployment (Weeks 20-22)**

#### **Task 8.1: Comprehensive Testing**
**AI Instructions:**
```
Create comprehensive test suite:

1. Unit tests for services:
   - Cycle service CRUD operations
   - Prediction algorithm accuracy
   - Insights calculations
   - Backup/restore functionality

2. Integration tests:
   - Complete cycle logging flow
   - Prediction updates when cycle added
   - Notification scheduling
   - Data persistence

3. E2E tests (Ionic/Angular testing):
   - Onboarding flow
   - Log entry to dashboard update
   - Calendar interaction
   - Backup and restore

4. Manual test cases document:
   - All user flows
   - Edge cases
   - Error scenarios

Provide test files and testing

documentation.
```

**QA Checklist:**
- [ ] All unit tests pass
- [ ] Integration tests pass
- [ ] E2E tests pass
- [ ] Manual test cases documented
- [ ] All critical paths tested
- [ ] Edge cases covered
- [ ] Error handling tested
- [ ] Performance is acceptable
- [ ] No memory leaks
- [ ] Battery usage is reasonable

---

#### **Task 8.2: UI/UX Polish & Animations**
**AI Instructions:**
```
Polish the entire app:

1. Add micro-interactions:
   - Button press animations (scale, shadow)
   - Card tap feedback
   - Toggle switch smooth animations
   - Symptom selection animations
   - Success checkmark animations

2. Page transitions:
   - Smooth slide/fade transitions
   - Loading states with skeletons
   - Empty states with illustrations

3. Confetti animation:
   - Trigger when logging 7+ consecutive days
   - Use canvas or animation library

4. Haptic feedback:
   - Button taps
   - Important actions

5. Accessibility improvements:
   - Proper labels for screen readers
   - Minimum touch targets (44x44px)
   - Color contrast verification

Provide animation implementations and accessibility updates.
```

**QA Checklist:**
- [ ] All buttons have press animations
- [ ] Page transitions are smooth
- [ ] Loading states display properly
- [ ] Empty states show helpful messages
- [ ] Confetti animation triggers correctly
- [ ] Haptic feedback works (test on device)
- [ ] Touch targets are large enough
- [ ] Color contrast passes WCAG AA
- [ ] Screen reader labels present
- [ ] App feels polished and professional
- [ ] No janky animations
- [ ] Performance remains good

---

#### **Task 8.3: Error Handling & User Feedback**
**AI Instructions:**
```
Implement comprehensive error handling:

1. Global error handler
2. User-friendly error messages for:
   - Database errors
   - File system errors
   - Invalid data input
   - Network errors (if any)
   - Backup/restore failures

3. Toast notifications for:
   - Success actions
   - Warnings
   - Errors

4. Confirmation dialogs for:
   - Destructive actions (delete cycle, replace data)
   - Important decisions

5. Loading indicators for:
   - Database operations
   - Backup operations
   - Heavy computations

Provide complete error handling implementation.
```

**QA Checklist:**
- [ ] All errors caught and handled
- [ ] Error messages are helpful (not technical)
- [ ] Toast notifications display correctly
- [ ] Confirmation dialogs prevent accidental data loss
- [ ] Loading indicators show during operations
- [ ] No unhandled promise rejections
- [ ] No console errors in production
- [ ] User always knows what's happening
- [ ] Can recover from errors gracefully

---

#### **Task 8.4: Performance Optimization**
**AI Instructions:**
```
Optimize app performance:

1. Database query optimization:
   - Add indexes to frequently queried fields
   - Limit query results (pagination)
   - Cache frequently accessed data

2. Component optimization:
   - Use OnPush change detection where appropriate
   - Lazy load feature modules
   - Optimize chart rendering

3. Image optimization:
   - Compress illustrations
   - Use appropriate formats (WebP where possible)
   - Lazy load images

4. Bundle optimization:
   - Remove unused dependencies
   - Tree-shake imports
   - Analyze bundle size

Provide optimization implementation and performance report.
```

**QA Checklist:**
- [ ] App loads in <3 seconds
- [ ] Scrolling is smooth (60fps)
- [ ] No lag when switching tabs
- [ ] Charts render quickly
- [ ] Calendar navigation is instant
- [ ] Database queries are fast
- [ ] App size is reasonable (<20MB)
- [ ] Memory usage is low
- [ ] Battery drain is minimal
- [ ] Works smoothly on mid-range devices

---

#### **Task 8.5: User Documentation**
**AI Instructions:**
```
Create user documentation:

1. In-app tutorial:
   - Interactive walkthrough of main features
   - Can be accessed from settings
   - Tooltips for first-time actions

2. Help/FAQ page:
   - Common questions
   - How-to guides
   - Troubleshooting

3. Developer documentation:
   - Setup instructions
   - Architecture overview
   - API documentation
   - Database schema
   - Contribution guidelines

4. User manual (PDF):
   - Getting started
   - Features overview
   - Tips for accurate tracking
   - Privacy and security

Provide all documentation.
```

**QA Checklist:**
- [ ] Tutorial is clear and helpful
- [ ] FAQ answers common questions
- [ ] Help content is searchable
- [ ] Developer docs are comprehensive
- [ ] Setup instructions work
- [ ] Architecture is well explained
- [ ] User manual is easy to follow
- [ ] All features documented
- [ ] Screenshots/illustrations included

---

#### **Task 8.6: Build & Deployment Preparation**
**AI Instructions:**
```
Prepare app for deployment:

1. Update configuration:
   - App name, package ID
   - Version number (1.0.0)
   - Permissions (storage, notifications)
   - Icons and splash screens (all sizes)

2. Build Android APK:
   - Production build with optimizations
   - Sign APK (provide keystore instructions)
   - Test on multiple Android versions

3. Create release notes:
   - Features list
   - Known limitations
   - System requirements

4. Privacy policy and terms:
   - Data collection (none)
   - Local storage only
   - User rights

Provide build instructions and release assets.
```

**QA Checklist:**
- [ ] App name correct
- [ ] Package ID unique and correct
- [ ] All permissions listed
- [ ] Icons display correctly (all sizes)
- [ ] Splash screens work
- [ ] Production build succeeds
- [ ] APK installs successfully
- [ ] App works on Android 7.0 (API 24)
- [ ] App works on Android 13.0 (API 33)
- [ ] Tested on multiple devices
- [ ] Release notes complete
- [ ] Privacy policy drafted
- [ ] Terms of use drafted

---

## QA Master Checklist Template

Use this template after each phase:

```markdown
## Phase [X] QA Report

**Date:** [Date]
**Tester:** [Your Name]
**Phase:** [Phase Name]

### Completed Tasks
- [ ] Task X.1: [Name] - Status: ✅ PASS / ❌ FAIL / ⚠️ PARTIAL
- [ ] Task X.2: [Name] - Status: ✅ PASS / ❌ FAIL / ⚠️ PARTIAL

### Issues Found
1. **[Issue Title]**
   - Severity: Critical / High / Medium / Low
   - Description: [What's wrong]
   - Steps to reproduce: [How to trigger]
   - Expected: [What should happen]
   - Actual: [What actually happens]

### Screenshots/Videos
[Attach any relevant media]

### Performance Notes
- Load time: [X] seconds
- Memory usage: [X] MB
- Battery drain: [X]%/hour
- App size: [X] MB

### Recommendations
- [Any suggestions for improvement]

### Sign-off
- [ ] Ready to proceed to next phase
- [ ] Requires fixes before proceeding
- [ ] Requires discussion

**Notes:** [Any additional comments]
```

---

## Communication Protocol

**When asking AI to start a task:**
```
Please begin [Phase X, Task Y: Task Name]. 
Follow the instructions in the development order document.
Wait for my QA approval before proceeding to the next task.
```

**When providing feedback:**
```
QA Results for [Phase X, Task Y]:

✅ PASSED:
- [List what works]

❌ FAILED:
- [List what doesn't work]

FIXES NEEDED:
1. [Specific fix required]
2. [Specific fix required]

Please address these issues and resubmit for testing.
```

**When approving a task:**
```
✅ APPROVED: [Phase X, Task Y: Task Name]

All QA checks passed. Please proceed to [Phase X, Task Y+1: Next Task Name].
```

---

This development order ensures:
1. ✅ Incremental, testable progress
2. ✅ No feature dependencies broken
3. ✅ Complete QA coverage
4. ✅ Clear communication protocol
5. ✅ Systematic approach from foundation to deployment