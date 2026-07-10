# DeepSleep Application Enhancements and Fixes Implementation Plan

This plan addresses several architectural and functional issues identified in the DeepSleep application. We will fix critical copy-paste audio bugs, resolve state loss when switching tabs, enable conversational history for the AI, make graphs safe against crashes, align forms with backend metrics, and add alarm audio capabilities.

## User Review Required

> [!NOTE]
> We will change how tabs are rendered. Instead of unmounting tabs when switching (which kills active audio, resets noise tracking, and wipes AI chat history), we will keep all tabs mounted in the DOM and toggle their visibility using CSS `display`. This provides a continuous background-playing experience for the sleep machine and keeps tracking/chat active.

> [!IMPORTANT]
> The AI Sleep Coach will be upgraded to support **stateful conversation history** with Gemini, allowing it to remember what was discussed in the current session.

## Proposed Changes

---

### App Shell & Layout

#### [MODIFY] [App.jsx](file:///c:/My%20Project/DeepSleep/src/App.jsx)
- **Tab Layout Persistence**: Wrap tab content in divs using style `display: activeTab === '...' ? 'block' : 'none'` instead of conditional mount rendering.
- **Sleep Log Form**: Add UI input controls for `Alcohol Intake` (number of drinks) and `Exercise` (boolean switch) so they are customizable instead of static.
- **Divide-by-Zero Graph Fixes**: Add guard rails in the SVG paths and markers for `sleepLogs.length <= 1`. Show a beautiful placeholder state if no logs exist.
- **Clear Logs Action**: Add a "Reset Logs" button to clear log history.
- **Responsive Circadian SVG**: Add `viewBox="0 0 360 80"` to make the circadian rhythm graph scale properly on all screen widths.
- **Synthesized Alarm Ringing**: Add web audio synthesizer logic to generate gentle, melodic waking chimes when the Smart Alarm is triggered, and ensure it stops when the alarm is dismissed.

---

### Sound Synthesis Engine

#### [MODIFY] [SoundMixer.jsx](file:///c:/My%20Project/DeepSleep/src/components/SoundMixer.jsx)
- **Pink Noise Synthesis Bug**: Fix the copy-pasted pink noise filter which was identical to the brown noise filter. Implement Paul Kellet's refined pink noise filter algorithm to achieve a true 3dB/octave roll-off sound.

---

### Room Environment Monitor

#### [MODIFY] [NoiseTracker.jsx](file:///c:/My%20Project/DeepSleep/src/components/NoiseTracker.jsx)
- **Cleanup Refinement**: Explicitly set `analyserRef.current = null` on stop monitoring so that the canvas visualization loop terminates gracefully and does not execute after the audio context is closed.
- **Background Pause**: Add check to pause drawing on the canvas if the "Noise" tab is not active to optimize CPU and battery life on mobile devices.

---

### AI Sleep Coach

#### [MODIFY] [AISleepCoach.jsx](file:///c:/My%20Project/DeepSleep/src/components/AISleepCoach.jsx)
- **Stateful Conversation History**: Map messages array to Gemini's native API structure (`role: 'user' | 'model'`) and send the full history in the `contents` body parameter.
- **Proper System Instructions**: Move the AI Sleep Coach personality prompt from prefixing the user question to the official root-level `systemInstruction` field of the Gemini API request.

## Verification Plan

### Automated Tests
- Build verification: Run `npm run build` to confirm zero compilation or packaging errors.

### Manual Verification
- **Tab Swapping**: Turn on White Noise or Ocean Waves, switch to "Dashboard" or "Breathe", and verify the audio continues playing seamlessly.
- **AI Chat History**: Ask a question, switch to another tab, return to "Dashboard", verify the conversation bubbles remain visible, and confirm that a follow-up question (e.g. "What did I just ask you?") is answered correctly using history context.
- **Data Graphs**: Delete all sleep logs, verify that no NaN errors occur and the graphs show a friendly placeholder. Add a single log entry, verify it displays correctly. Add multiple logs, verify trends.
- **Sleep Log Form**: Add a log with 3 drinks and no exercise. Verify the Fatigue Score calculation correctly reflects these modifiers.
- **Smart Alarm sound**: Wait for the simulated alarm to trigger and verify a gentle melodic audio chime starts playing, and then stops immediately upon clicking "Dismiss Alarm".
