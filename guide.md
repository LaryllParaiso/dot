The guidebook of the whole project.
•	The system description
•	The tech stack
•	The UI/UX rules
•	The development steps
•	The testing checklist
They connect your research study to the actual system development.
________________________________________
1.	Planning Stage 
Your study explains:
•	The problem: individuals lack an intuitive, private way to track menstrual cycles and symptoms
•	The solution: a simple digital period tracker with cycle prediction and symptom logging
•	The scope: period tracking, symptom logging, mood tracking, cycle predictions
•	The users: menstruating individuals seeking privacy-focused cycle management
________________________________________
2.	Designing the System (Using Figma)
Figma
Definition:
A design tool for creating the look of the application.
Function:
•	Design the app layout
•	Create screens like:
o	Home (Cycle status, predictions)
o	Calendar (Period days, symptom indicators)
o	Today Log (Flow level, symptoms, mood)
o	Settings (Preferences, backup, PIN)
o	Timeline (Historical events)
How it is used:
The UI/UX instructions from the .md file are followed in Figma to visually design how the system will look for users.
This matches your study's goal of:
Making the system simple, intuitive, and user-friendly for period tracking.
________________________________________
3.	Choosing the Tech Stack 
Technology used.
Part	Tech	Simple Meaning
Framework	Ionic + Angular	Builds the app screens and navigation
Language	TypeScript	Makes the app work with type safety
Database	SQLite (native) / IndexedDB (web)	Stores cycles, symptoms, and settings locally
Storage	Capacitor Preferences	Stores user settings and app state
Mobile Bridge	Capacitor	Turns it into an Android app with native plugins
Charts	Custom CSS/SVG	Visual indicators for cycle phases
Date Handling	date-fns	Handles date calculations and formatting
Icons	Ionicons	Consistent iconography across the app
Simple explanation:
The tech stack is the set of tools that make the system work.
It supports your scope:
•	Simple and intuitive interface
•	Offline-capable (local storage)
•	Privacy-focused (data stays on device)
•	Cross-platform (web + Android)
•	No cloud dependency required
________________________________________
4.	Development Stage (Using VS Code)
VS Code
Definition:
The main program used to write the system.
Function:
•	Write the code
•	Build pages (Home, Calendar, Timeline, Settings)
•	Connect the database (SQLite for native, IndexedDB for web)
•	Implement cycle prediction algorithms
•	Add symptom and mood tracking
•	Implement PIN lock security
•	Add backup and restore functionality
•	Create period start/end flow
•	Build calendar visualization
How it is used:
This directly implements:
•	Your Input–Process–Output model (log symptoms → predict cycles → show insights)
•	Your conceptual framework (cycle tracking → health awareness)
•	Your system design definition (modular architecture with services, pages, components)
________________________________________
5.	Testing Stage (Using Chrome)
Chrome
Definition:
A web browser used for testing.
Function:
•	Run the system
•	Check if buttons work
•	Verify period calculations are accurate
•	Test cycle predictions
•	Validate symptom logging per day
•	Test user experience
•	Check dark mode UI consistency
•	Verify PIN lock functionality
•	Test backup/restore operations
How it is used:
Before making the Android app, the system is tested in Chrome to ensure accuracy and simplicity.
This supports:
Your study's need for usability, accuracy, and privacy.
________________________________________
6.	Mobile App Creation (Using Android Studio)
Android Studio
Definition:
Software used to make Android applications.
Function:
•	Build the APK
•	Test on emulator
•	Install on real phones
•	Configure package name (com.ryldev_vb.dot)
•	Set version code and version name
•	Handle native permissions (file system for backup)
•	Sync Capacitor plugins
How it is used:
The finished system is converted into a real Android app so users can track their cycles on mobile devices.
This fulfills:
Your goal of using technology to support menstrual health awareness and management.
________________________________________
Overall Development Flow
Research Study
      ↓
(System Plan & Rules)
      ↓
Figma (Design)
      ↓
VS Code (Coding)
      ↓
Chrome (Testing)
      ↓
Android Studio (Android App)
      ↓
Final Dot Period Tracker System
________________________________________
