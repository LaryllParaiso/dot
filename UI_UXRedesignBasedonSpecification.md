
**PROMPT: UI/UX Redesign Based on Specification**

I need you to analyze the current UI/UX of my period tracking application and provide specific redesign recommendations based on the attached UI/UX specification document. I'll be sharing screenshots of the current application.

**Your Task:**
1. **Analyze each screenshot** I provide against the UI/UX specification
2. **Identify gaps** between current design and specified design principles
3. **Provide specific, actionable recommendations** for each screen without changing functionality

**Focus Areas:**

**Visual Design:**
- Color palette compliance (Primary: `#FF9AA2`, `#B19CD9`, `#A8E6CF`, `#FFB6A3` | Neutrals: `#FFFFFF`, `#F5F5F5`, `#4A4A4A`, `#9E9E9E`)
- Typography usage (Poppins for headings, Inter for body text)
- Icon style and sizing (24px or 32px line icons)
- Card styling (16px border radius, proper shadows: `0 2px 12px rgba(0, 0, 0, 0.08)`)
- Button styling (12px rounded corners for primary buttons)

**Layout & Spacing:**
- Touch target sizes (minimum 44x44px)
- Padding consistency (16-24px for cards)
- Component alignment and hierarchy
- Bottom navigation placement and accessibility

**User Experience:**
- Teen-friendly, non-clinical aesthetic
- Simplified information architecture
- Clear visual hierarchy
- Positive, encouraging tone in microcopy
- Privacy-first design cues

**Specific Components to Evaluate:**
- Calendar indicators (Pink for period, Light Pink for predicted, Green dot for fertile window, Yellow outline for today)
- Progress indicators and confidence badges
- Form elements (inputs, toggles, sliders)
- Quick action cards positioning (including new **Insights quick access link on Home view**)
- Data visualization (charts, heatmaps)
- Empty and loading states
- **Bottom navigation with 5 tabs: Home (Calendar icon), Calendar (Calendar grid icon), Plus (Add/Log center button), Learn (Book icon), Settings (Gear icon)**

**Current App Structure:**

**Home View:**
- Circular progress indicator (Days until next period) with confidence badge
- Mini-calendar (Weekly view)
- Quick Actions cards: "Log Today", "Period Started", "Add Symptoms"
- **NEW: "Insights" quick access link** (should navigate to Insights screen)

**Bottom Navigation (5 tabs):**
1. **Home** - Main dashboard with progress indicator and quick actions
2. **Calendar** - Full calendar view with month grid
3. **Plus (Center)** - Log entry screen (prominent/larger button)
4. **Learn** - Educational content and articles
5. **Settings** - App settings and preferences

**Settings Page (New):**
- Cycle length customization
- Notification preferences
- PIN management
- Backup options (Export/Import data)
- Appearance settings

**Insights Screen:**
- Tabs: Overview | Cycle | Symptoms
- Stat cards (Avg Length, Duration, Regularity)
- Charts and visualizations
- Accessible from both Home (quick link) and Bottom Navigation

**Output Format:**
For each screenshot, provide:
1. **Current State Assessment** - What's working, what's not aligned with spec
2. **Specific Changes** - Detailed list of visual/UX improvements (colors, spacing, typography, layout)
3. **Priority Level** - High/Medium/Low impact on overall design consistency
4. **Design Rationale** - Why each change aligns with the teen-friendly, approachable aesthetic

**Important Constraints:**
- Do NOT suggest functional changes beyond what's specified above
- Focus ONLY on visual design, layout, and UX polish
- Maintain all existing functionality
- Ensure changes support one-handed mobile use
- Keep recommendations actionable for developers
- The Plus button in the center of bottom nav should be visually prominent (larger, elevated, or styled differently)

**Reference Apps for Inspiration:**
- Period Calendar (Popular App): https://play.google.com/store/apps/details?id=com.popularapp.periodcalendar&hl=en
- Flo Health: https://flo.health/

Please wait for me to share the screenshots, then provide your analysis screen by screen.

---

**Optional Addition:**
If you want the AI to generate visual mockups or code artifacts, add:

"After providing recommendations, create visual examples or code snippets (HTML/React) demonstrating the key changes for the most critical screens, including the updated bottom navigation with 5 tabs and the new Insights quick access on Home."