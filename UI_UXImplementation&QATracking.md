
**PROMPT: UI/UX Implementation & QA Tracking**

I need you to help me systematically implement and QA the UI/UX redesign for my period tracking application. I'll be providing you with the current code/screenshots for each screen, and you'll guide me through the implementation in a logical, dependency-based order.

**Implementation Order & Checklist:**

---

## **PHASE 1: Foundation & Design System** 
*Must be completed first - all other screens depend on these*

### 1.1 Color Palette & Theme Setup
**File/Component:** Global CSS/Theme configuration
- [ ] Primary colors: `#FF9AA2`, `#B19CD9`, `#A8E6CF`, `#FFB6A3`
- [ ] Neutrals: `#FFFFFF`, `#F5F5F5`, `#4A4A4A`, `#9E9E9E`
- [ ] Semantic colors: `#FF6B9D`, `#FFB3C6`, `#A8E6CF`, `#FFD93D`
- [ ] Shadow tokens: `0 2px 12px rgba(0, 0, 0, 0.08)`, `0 2px 8px rgba(255, 106, 157, 0.3)`

**QA Checklist:**
- [ ] All colors defined in theme/constants file
- [ ] No hardcoded colors in components
- [ ] Colors accessible via CSS variables or theme object

---

### 1.2 Typography System
**File/Component:** Global font imports and text styles
- [ ] Import Poppins (Bold, SemiBold) and Inter (Regular, Medium)
- [ ] Heading styles: Poppins Bold (16px-24px)
- [ ] Body text: Inter Regular (14px-16px)
- [ ] Labels: Inter Medium (12px-14px)
- [ ] Stats: Poppins SemiBold (18px-32px)

**QA Checklist:**
- [ ] Fonts loading correctly (check Network tab)
- [ ] Font weights rendering properly
- [ ] Line heights appropriate for readability
- [ ] Text scales properly on different screen sizes

---

### 1.3 Component Library (Reusable Components)
**Components to create/update:**

#### Button Component
- [ ] Primary: Pink `#FF9AA2` bg, white text, 12px border radius, shadow
- [ ] Secondary: Outlined, pink border/text, no shadow
- [ ] Icon Button: 40x40px, light gray bg, centered icon
- [ ] Press animation: `scale(0.95)`
- [ ] Minimum 44x44px touch target

**QA Checklist:**
- [ ] All button variants render correctly
- [ ] Hover/press states work
- [ ] Touch targets meet 44x44px minimum
- [ ] Loading states implemented

#### Card Component
- [ ] White background
- [ ] 16px border radius
- [ ] Shadow: `0 2px 12px rgba(0, 0, 0, 0.08)`
- [ ] Padding: 16-24px
- [ ] Hover/tap lift animation

**QA Checklist:**
- [ ] Shadows render correctly
- [ ] Animations smooth (300ms)
- [ ] Padding consistent
- [ ] Works with different content heights

#### Form Elements
- [ ] Input: Light gray bg, 8px border radius, pink focus border
- [ ] Toggle: iOS-style, pink when active, smooth animation
- [ ] Slider: Pink track, circular thumb with shadow
- [ ] Date Picker: Calendar popup style

**QA Checklist:**
- [ ] Focus states clearly visible
- [ ] Animations smooth
- [ ] Touch-friendly on mobile
- [ ] Accessible labels present

---

## **PHASE 2: Navigation & Layout Structure**
*Complete after Phase 1*

### 2.1 Bottom Navigation (5 Tabs)
**Component:** BottomNav/TabBar
- [ ] Tab 1: Home (Calendar icon)
- [ ] Tab 2: Calendar (Calendar grid icon)
- [ ] Tab 3: Plus (Larger, elevated center button)
- [ ] Tab 4: Learn (Book icon)
- [ ] Tab 5: Settings (Gear icon)
- [ ] Icons: 24px line style, pink/gray colors
- [ ] Active state: Pink color + indicator
- [ ] Plus button: Elevated with shadow, 56x56px minimum

**QA Checklist:**
- [ ] All 5 tabs visible and clickable
- [ ] Plus button visually prominent (larger/elevated)
- [ ] Active state clearly indicates current screen
- [ ] Navigation smooth (300ms transitions)
- [ ] Touch targets minimum 44x44px
- [ ] Fixed at bottom (doesn't scroll away)
- [ ] Works in portrait and landscape
- [ ] Safe area padding on devices with notch/home indicator

---

## **PHASE 3: Core Screens** 
*Complete in this order*

### 3.1 Home View (Dashboard)
**Component:** HomeView/Dashboard

**Top Section:**
- [ ] Circular progress indicator (days until next period)
- [ ] Confidence badge (1-3 dots)
- [ ] Proper colors: Pink `#FF6B9D`
- [ ] Typography: Poppins SemiBold for numbers

**Middle Section:**
- [ ] Mini-calendar (weekly view)
- [ ] Pink fill for period days
- [ ] Light pink outline for predicted days
- [ ] Yellow outline for today
- [ ] Tap to expand functionality

**Quick Actions:**
- [ ] "Log Today" card (prominent)
- [ ] "Period Started" toggle card
- [ ] "Add Symptoms" card
- [ ] **NEW:** "Insights" quick access link
- [ ] Cards: White bg, 16px radius, proper shadows
- [ ] Padding: 16-24px

**QA Checklist:**
- [ ] Progress circle renders correctly with accurate data
- [ ] Confidence badge displays appropriate level
- [ ] Mini-calendar shows current week
- [ ] Calendar indicators use correct colors
- [ ] Today highlighted in yellow
- [ ] All quick action cards visible and clickable
- [ ] Insights link navigates to Insights screen
- [ ] Cards have proper shadows and spacing
- [ ] Layout responsive (doesn't break on small screens)
- [ ] Scrolls smoothly if content exceeds viewport
- [ ] Loading state: Skeleton screens show while data loads
- [ ] Empty state: Friendly message if no data exists

---

### 3.2 Calendar View (Full Calendar)
**Component:** CalendarView

**Header:**
- [ ] Month/Year display (Poppins Bold)
- [ ] Navigation arrows (left/right)
- [ ] Proper spacing and alignment

**Calendar Grid:**
- [ ] Standard 7-column grid (Sun-Sat)
- [ ] Day numbers: Inter Regular 14px
- [ ] Pink fill `#FF6B9D`: Period days
- [ ] Light pink outline `#FFB3C6`: Predicted days
- [ ] Green dot `#A8E6CF`: Fertile window
- [ ] Yellow outline `#FFD93D`: Today
- [ ] Small dots: Symptoms logged
- [ ] Touch-friendly date cells (44x44px minimum)

**Legend:**
- [ ] Bottom sheet or inline legend
- [ ] Explains all color codes
- [ ] Icons match calendar indicators

**QA Checklist:**
- [ ] Calendar renders correct month/year
- [ ] Navigation arrows change month correctly
- [ ] All date indicators use correct colors
- [ ] Today always highlighted
- [ ] Period days clearly marked
- [ ] Predicted days distinguishable
- [ ] Fertile window visible (green dots)
- [ ] Symptom indicators (small dots) visible
- [ ] Tap on date opens day detail view
- [ ] Legend accessible and clear
- [ ] Swipe gestures work (optional: swipe to change month)
- [ ] Smooth transitions between months

---

### 3.3 Log Entry Screen (Plus Button)
**Component:** LogEntryView/AddEntry

**Header:**
- [ ] Date selector (current date default)
- [ ] Close/Save buttons (icon buttons)
- [ ] Proper spacing from top (safe area)

**Section 1: Status**
- [ ] "Period Started/Ended" toggle
- [ ] Flow level icons (drop icons: Light/Medium/Heavy)
- [ ] Icons: 32px, selectable with pink highlight
- [ ] Toggle: iOS-style, pink when active

**Section 2: Symptoms**
- [ ] Grid layout (3-4 columns)
- [ ] Physical symptoms icons (headache, cramps, bloating, etc.)
- [ ] Emotional symptoms icons (mood, energy, etc.)
- [ ] Multi-select capability
- [ ] Selected state: Pink background/border
- [ ] On selection: Severity slider appears (1-5)
- [ ] Slider: Pink track, circular thumb

**Section 3: Notes**
- [ ] Expandable text area
- [ ] 500 character limit indicator
- [ ] Light gray background
- [ ] 8px border radius
- [ ] Pink focus border

**Footer:**
- [ ] "Save" button (Primary style)
- [ ] "Cancel" button (Secondary style)

**QA Checklist:**
- [ ] Date selector opens date picker
- [ ] Date picker shows calendar with pre-selected current date
- [ ] Period toggle works smoothly
- [ ] Flow level selection highlights correctly
- [ ] Only one flow level selectable at a time
- [ ] Symptoms grid displays all options
- [ ] Multiple symptoms selectable
- [ ] Selected symptoms show pink highlight
- [ ] Severity slider appears when symptom selected
- [ ] Slider responds to touch/drag
- [ ] Notes textarea expands/collapses
- [ ] Character count updates in real-time
- [ ] Save button saves data correctly
- [ ] Cancel button discards changes (with confirmation)
- [ ] Keyboard doesn't obscure inputs
- [ ] Form validates before saving
- [ ] Success feedback after save (toast/confirmation)

---

### 3.4 Insights Screen
**Component:** InsightsView

**Tabs:**
- [ ] Overview | Cycle | Symptoms
- [ ] Active tab: Pink underline/background
- [ ] Smooth tab switching animation

**Overview Tab:**
- [ ] Stat cards grid (2 columns)
- [ ] Cards: "Avg Cycle Length", "Avg Period Duration", "Cycle Regularity"
- [ ] Numbers: Poppins SemiBold 32px
- [ ] Labels: Inter Regular 14px
- [ ] Cards: White bg, 16px radius, shadows

**Cycle Tab:**
- [ ] Line chart: Cycle length over time
- [ ] X-axis: Months, Y-axis: Days
- [ ] Line color: Pink `#FF9AA2`
- [ ] Timeline view below chart
- [ ] Past cycles listed with dates and lengths

**Symptoms Tab:**
- [ ] Frequency chart (bar chart or pie chart)
- [ ] Heatmap calendar showing symptom intensity
- [ ] Legend for heatmap colors
- [ ] List of most common symptoms

**QA Checklist:**
- [ ] All three tabs accessible and switchable
- [ ] Tab transitions smooth (300ms)
- [ ] Stat cards display accurate calculations
- [ ] Charts render correctly with data
- [ ] Charts responsive (fit screen width)
- [ ] Line chart interactive (tap to see details - optional)
- [ ] Heatmap calendar shows correct dates and intensities
- [ ] Colors match specification
- [ ] Empty state: "Not enough data yet" message with illustration
- [ ] Loading state: Skeleton screens while calculating
- [ ] Scrolls smoothly if content exceeds viewport

---

### 3.5 Learn Screen (Educational Content)
**Component:** LearnView

**Header:**
- [ ] Search bar with icon
- [ ] Light gray background
- [ ] 8px border radius
- [ ] Pink border on focus

**Category Cards:**
- [ ] Grid layout (2 columns)
- [ ] Categories: "Your Cycle", "Health Tips", "Myths & Facts", etc.
- [ ] Each card: Illustration + Title
- [ ] Card style: White bg, 16px radius, shadow
- [ ] Tap to open article list

**Article List:**
- [ ] List of articles in category
- [ ] Each item: Title + Short description + Read time
- [ ] Tap to open full article

**Article View:**
- [ ] Clean reading layout
- [ ] Header image/illustration (optional)
- [ ] Title: Poppins Bold 24px
- [ ] Body: Inter Regular 16px, proper line height (1.6-1.8)
- [ ] Illustrations: Friendly, diverse, soft colors
- [ ] "Was this helpful?" feedback at bottom (thumbs up/down)
- [ ] Back button in header

**QA Checklist:**
- [ ] Search bar functional (filters articles)
- [ ] Category cards display correctly
- [ ] Tap on category opens article list
- [ ] Article list shows all articles in category
- [ ] Tap on article opens full article view
- [ ] Article text readable (proper spacing, line height)
- [ ] Illustrations load and display correctly
- [ ] Back navigation works from article view
- [ ] Feedback buttons work (records response)
- [ ] Content scrolls smoothly
- [ ] Images/illustrations don't break layout

---

### 3.6 Settings Screen
**Component:** SettingsView

**Layout:**
- [ ] Grouped list sections
- [ ] Section headers: Poppins Bold 16px, gray
- [ ] Items: White bg, dividers between items

**Sections:**

**Account (if applicable):**
- [ ] User profile info (optional)
- [ ] Email/phone (optional)

**Cycle Settings:**
- [ ] "Cycle Length" → Opens picker (21-35 days, default 28)
- [ ] "Period Duration" → Opens picker (3-7 days, default 5)
- [ ] Display current values on right

**Notifications:**
- [ ] "Period Reminders" toggle
- [ ] "Fertile Window" toggle
- [ ] "Daily Log Reminder" toggle
- [ ] Toggles: iOS-style, pink when active

**Security:**
- [ ] "PIN Management" → Opens PIN setup/change screen
- [ ] "Change PIN" option
- [ ] "Disable PIN" option

**Backup & Data:**
- [ ] "Export Data" button → Downloads JSON/CSV file
- [ ] "Import Data" button → Opens file picker
- [ ] Backup history list (date, size)

**Appearance:**
- [ ] "Theme" → Light/Dark toggle (optional for future)
- [ ] "Language" → Opens language picker (optional)

**About:**
- [ ] App version
- [ ] Privacy Policy link
- [ ] Terms of Service link
- [ ] "Send Feedback" button

**QA Checklist:**
- [ ] All sections visible and properly grouped
- [ ] Section headers styled correctly
- [ ] Cycle length picker opens and saves selection
- [ ] Period duration picker opens and saves selection
- [ ] Current values display correctly
- [ ] All toggles function smoothly
- [ ] Toggle states persist after app restart
- [ ] PIN management opens security screen
- [ ] PIN can be set, changed, and disabled
- [ ] Export data downloads file successfully
- [ ] Import data opens file picker
- [ ] Import validates and loads data correctly
- [ ] Backup history shows past exports
- [ ] Privacy Policy and Terms links open correctly
- [ ] Send Feedback opens email or feedback form
- [ ] All changes save immediately or on "Save" button
- [ ] Navigation back to Home works

---

## **PHASE 4: Onboarding & Splash** 
*Complete after core screens work*

### 4.1 Splash Screen
**Component:** SplashScreen
- [ ] App logo (centered)
- [ ] Tagline below logo
- [ ] Progress indicator at bottom
- [ ] Duration: 2-3 seconds
- [ ] Background: White or soft gradient

**QA Checklist:**
- [ ] Logo displays correctly
- [ ] Tagline readable (Inter Regular)
- [ ] Progress indicator animates
- [ ] Auto-navigates to onboarding (first launch) or home (returning user)
- [ ] Duration appropriate (not too fast/slow)

---

### 4.2 Onboarding Screens
**Component:** OnboardingView (3 slides)

**Slide 1: Welcome**
- [ ] Illustration: Friendly, diverse character
- [ ] Heading: "Track your cycle with confidence"
- [ ] Subtext: Brief description
- [ ] "Next" button at bottom

**Slide 2: Features**
- [ ] Feature grid (icons + labels)
- [ ] Features: "Easy Logging", "Predictions", "Insights", "Privacy First"
- [ ] Icons: 32px, pink
- [ ] Privacy assurance text
- [ ] "Next" button

**Slide 3: Setup**
- [ ] "Last Period Start Date" date picker
- [ ] "Average Cycle Length" dropdown (default 28 days)
- [ ] "Set up PIN" prompt (optional, can skip)
- [ ] "Get Started" button (Primary style)

**QA Checklist:**
- [ ] Swipe gestures work between slides
- [ ] Pagination dots show current slide
- [ ] Illustrations load correctly
- [ ] All text readable and aligned
- [ ] Date picker works on Slide 3
- [ ] Cycle length dropdown shows options (21-35)
- [ ] PIN setup optional (Skip button available)
- [ ] "Get Started" saves initial data and navigates to Home
- [ ] Onboarding only shows on first launch
- [ ] Can navigate back through slides

---

## **PHASE 5: Polish & Micro-interactions**
*Complete after all screens implemented*

### 5.1 Transitions & Animations
- [ ] Page transitions: Slide left/right (300ms)
- [ ] Modal transitions: Fade in/out (300ms)
- [ ] Button press: `scale(0.95)`
- [ ] Toggle animations: Smooth slide
- [ ] Card hover/tap: Slight lift (`translateY(-2px)`)

**QA Checklist:**
- [ ] All transitions smooth (60fps)
- [ ] No janky animations
- [ ] Easing curves natural (ease-in-out)
- [ ] Animations don't delay interactions
- [ ] Reduced motion respected (accessibility)

---

### 5.2 Loading & Empty States
- [ ] Loading: Skeleton screens (gray bars/shapes)
- [ ] Empty states: Friendly illustrations + encouraging text
- [ ] Error states: Clear error messages + retry option

**QA Checklist:**
- [ ] Skeleton screens match actual content layout
- [ ] Loading states show while fetching data
- [ ] Empty state messages helpful and friendly
- [ ] Empty state illustrations display correctly
- [ ] Error messages clear and actionable
- [ ] Retry buttons work

---

### 5.3 Gamification & Feedback
- [ ] Confetti animation: When logging 7+ consecutive days
- [ ] Success toasts: After saving data
- [ ] Haptic feedback: On button presses (mobile)
- [ ] Sound effects: Optional (toggleable in settings)

**QA Checklist:**
- [ ] Confetti triggers at correct milestone
- [ ] Confetti animation smooth and celebratory
- [ ] Success toasts appear and auto-dismiss
- [ ] Toast messages clear and positive
- [ ] Haptic feedback works on supported devices
- [ ] Feedback not intrusive

---

## **PHASE 6: Accessibility & Responsive Design**
*Final polish*

### 6.1 Accessibility
- [ ] Minimum contrast 4.5:1 for text
- [ ] Touch targets minimum 44x44px
- [ ] Screen reader labels on all interactive elements
- [ ] Focus indicators visible
- [ ] Dynamic text scaling support
- [ ] Keyboard navigation (web)
- [ ] Reduced motion support

**QA Checklist:**
- [ ] Run contrast checker on all text/background combinations
- [ ] Measure touch targets (developer tools)
- [ ] Test with screen reader (VoiceOver/TalkBack)
- [ ] Tab through interface (web)
- [ ] Increase system font size and check layout
- [ ] Test with "Reduce Motion" enabled
- [ ] All interactive elements have accessible names

---

### 6.2 Responsive & Orientation
- [ ] Portrait: Optimized for one-handed use (bottom controls)
- [ ] Landscape: Side-by-side layout for calendar
- [ ] Small screens: Content doesn't overflow
- [ ] Large screens: Content doesn't stretch awkwardly

**QA Checklist:**
- [ ] Test on small phone (iPhone SE, small Android)
- [ ] Test on large phone (iPhone Pro Max, large Android)
- [ ] Test on tablet (iPad)
- [ ] Test in portrait orientation
- [ ] Test in landscape orientation
- [ ] Bottom nav stays accessible in landscape
- [ ] Calendar expands properly in landscape
- [ ] No horizontal scrolling (unless intentional)
- [ ] Text doesn't overflow containers

---

## **PHASE 7: Final QA & Testing**

### 7.1 Cross-Screen Navigation
- [ ] Home → Calendar → Works
- [ ] Home → Log Entry (Plus) → Works
- [ ] Home → Insights (quick link) → Works
- [ ] Home → Learn → Works
- [ ] Home → Settings → Works
- [ ] All back buttons work correctly
- [ ] Bottom nav works from all screens

**QA Checklist:**
- [ ] Navigate through all screens
- [ ] Test all possible navigation paths
- [ ] Back button returns to previous screen
- [ ] Bottom nav always accessible
- [ ] No navigation dead ends
- [ ] Deep linking works (if applicable)

---

### 7.2 Data Persistence & State
- [ ] Logged data persists after app restart
- [ ] Settings persist after app restart
- [ ] Calendar updates after logging period
- [ ] Insights update after new data
- [ ] Predictions recalculate appropriately

**QA Checklist:**
- [ ] Log entry and restart app → Data still there
- [ ] Change settings and restart → Settings preserved
- [ ] Log period start → Calendar updates immediately
- [ ] Log symptoms → Insights tab updates
- [ ] Complete multiple cycles → Predictions improve

---

### 7.3 Edge Cases & Error Handling
- [ ] No internet connection (if applicable)
- [ ] First-time user (no data)
- [ ] User with 100+ logged cycles
- [ ] Incorrect PIN entry
- [ ] Import corrupted data file
- [ ] Device storage full (export fails)

**QA Checklist:**
- [ ] App works offline (or shows appropriate message)
- [ ] Empty states show for new users
- [ ] Performance good with large datasets
- [ ] PIN lockout after failed attempts (security)
- [ ] Corrupted import shows error, doesn't crash
- [ ] Storage errors handled gracefully

---

## **Implementation Instructions:**

**For each phase/screen:**
1. **Share code/screenshot** of current state
2. **I will provide:** Specific visual changes needed (colors, spacing, typography, etc.)
3. **You implement** the changes
4. **Share updated screenshot/code**
5. **I will QA** against checklist and note any issues
6. **Iterate** until checklist items pass
7. **Move to next** phase/screen

**QA Format I'll Use:**
```
✅ PASS: Item description
❌ FAIL: Item description - Reason/Issue
⚠️ MINOR: Item description - Suggestion for improvement
```

**Ready to Start?**
Please share the current state of **Phase 1.1: Color Palette & Theme Setup** and I'll provide specific guidance.

---

This prompt gives you a clear, dependency-based implementation order with comprehensive checklists for each phase. Would you like me to adjust the order or add more specific details to any section?