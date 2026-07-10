# DeepSleep - Professional AI Sleep OS PWA

DeepSleep is an ultra-feature-rich, AI-powered Progressive Web App (PWA) designed for advanced sleep monitoring, sleep stage classification, snore/disturbance profiling, relaxation breathing pacing, and custom smart alarms. Built using React, Vite, and Capacitor for direct mobile integration.

## Core Features & How They Work

### 1. Sleep Monitor (Active Sensor-Fusion Session)
- **Sensor Fusion**: Uses the device's accelerometer and gyroscope to measure movements/restlessness alongside the microphone to measure decibel levels and vocalizations.
- **Stage Classification Model**: Based on real-time noise amplitude and movement variance, it estimates sleep cycles:
  - **Awake**: Triggered by high movement variance or loud ambient sounds.
  - **Light Sleep**: Normal baseline sleep with low-to-moderate restlessness/noise.
  - **Deep Sleep**: Achieved only during periods of absolute stillness and quiet.
  - **REM Sleep**: Characterized by cycle duration (within the 90-minute phase) with high eye/brain alert cues and low motor motion.
- **Daytime Nap Profiles**: Supports a shortened, nap-specific timeline bypass to track light rests and quick recovery.
- **Validation Quality Check**: Discards sessions under 2 minutes or missing motion metrics (e.g., if accelerometer permissions were blocked) to prevent corrupting logs.

### 2. Acoustic Event Classification & Snore Tracking
- **Decibel Level Tracking**: Identifies noise volume levels dynamically.
- **Vocal/Snore Classification**: Categorizes sound events into Snoring, Sleep Talking, and Coughing:
  - Snoring events are classified by frequency rates into **None, Mild, Moderate, or Severe**.
- **Ambient Floor Deduction**: Discards persistent background hums (such as room fans or white noise machines) below 10dB to minimize false triggers.

### 3. Detailed Post-Sleep Report Modal
- Instantly presents a detailed report upon waking (stopping the tracking session) or clicking on any history logs.
- Renders:
  - **Quality Score Ring**: Circular progress indicator reflecting overall sleep score.
  - **Stage Split Bar**: Segmented horizontal breakdown showing the exact percentages spent in Deep, REM, Light, and Awake phases.
  - **Acoustic logs**: Explicit counts of snoring events, coughing spikes, sleep talking, and restlessness moves.
  - **Diagnostic Confidence Rating**: Accuracy percentage representing device sensor stability.

### 4. Smart Alarm Window
- Monitors sleep stages within a custom 10-to-60 minute window.
- Rather than waking you during a deep cycle (which causes sleep inertia and morning fatigue), the smart alarm sounds immediately when it estimates you have entered a **Light Sleep** or **Awake** phase within the window, or when you move.

### 5. Circadian Rhythm Engine
- Renders a live wave chart showing your current phase (e.g. alertness peaks, post-lunch nap dip, melatonin wind-down) based on system time and your chosen Chronotype (Lion, Bear, Wolf, Dolphin).

### 6. Interactive AI Coach & Dream Journal
- Dictate dreams via built-in SpeechRecognition.
- Gemini API reads historical sleep logs and stage metrics directly from the context pipeline to offer scientifically traceable, personalized sleep coaching advice.

---

## Tech Stack & Codebase Structure
- **Vite & React**: UI structure and rendering.
- **Lucide React**: Modern icons.
- **Capacitor**: Compiles the web app assets directly to native Android and iOS packages.
- **Local Storage**: Offline-first storage, protected with try-catch blocks to prevent startup render crashes from malformed data.
- **React Error Boundary**: Catch-all diagnostic barrier to recover states instantly if a runtime crash occurs.

### File Structure
- `src/App.jsx`: Main routing shell, breathing coach, and smart alarm loop.
- `src/components/SleepAnalytics.jsx`: Visual sparklines, stacked bars, and history log entries list.
- `src/components/SleepSessionReport.jsx`: Detailed popup report showing stats and sensor counts for selected sessions.
- `src/components/AISleepCoach.jsx`: Dictation parser and Gemini client.
- `src/utils/SleepDetector.js`: The real-time sensor processing and sleep stage estimation model.
- `src/components/ErrorBoundary.jsx`: Disaster recovery error layout.
- `src/assets/icon.svg`: Vector branding graphic.

---

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Launch Vite local dev server:
   ```bash
   npm run dev
   ```
3. Build production assets:
   ```bash
   npm run build
   ```
4. Sync files to Capacitor Android project:
   ```bash
   npx cap sync
   ```
