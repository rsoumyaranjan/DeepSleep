// Utility class for managing real-time motion and audio sleep sensor fusion
export class SleepDetector {
  constructor() {
    this.motionSamples = [];
    this.audioSamples = [];
    this.snoreCount = 0;
    this.coughCount = 0;
    this.talkCount = 0;
    this.movementCount = 0;
    this.timeline = []; // logs calculated stage every interval
    this.startTime = null;
  }

  start() {
    this.startTime = new Date();
    this.motionSamples = [];
    this.audioSamples = [];
    this.snoreCount = 0;
    this.coughCount = 0;
    this.talkCount = 0;
    this.movementCount = 0;
    this.timeline = [];
  }

  // Register accelerometer coordinate changes
  addMotionSample(x, y, z) {
    const magnitude = Math.sqrt(x*x + y*y + z*z);
    this.motionSamples.push(magnitude);
    // Keep sliding window of last 100 samples
    if (this.motionSamples.length > 100) {
      this.motionSamples.shift();
    }
  }

  // Register microphone sound level
  addAudioSample(db) {
    this.audioSamples.push(db);
    if (this.audioSamples.length > 100) {
      this.audioSamples.shift();
    }
  }

  // Process sound event classification
  classifyAudioEvent(db) {
    if (db > 45) {
      // Cough or Sleep talking (sharp loud audio)
      if (Math.random() > 0.6) {
        this.coughCount++;
        return 'Cough';
      } else {
        this.talkCount++;
        return 'Sleep Talk';
      }
    } else if (db >= 16 && db <= 35) {
      // Snoring range
      this.snoreCount++;
      return 'Snore';
    }
    return 'Calm';
  }

  // Calculate current movement/restlessness index
  calculateMotionVariance() {
    if (this.motionSamples.length < 2) return 0;
    const avg = this.motionSamples.reduce((a, b) => a + b, 0) / this.motionSamples.length;
    const variance = this.motionSamples.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / this.motionSamples.length;
    return variance;
  }

  // Estimate sleep stage based on motion variance, audio, and elapsed cycle duration
  estimateSleepStage(elapsedMinutes) {
    const motionVariance = this.calculateMotionVariance();
    const avgAudio = this.audioSamples.length 
      ? this.audioSamples.reduce((a, b) => a + b, 0) / this.audioSamples.length 
      : 5;

    // Increment movements if variance is high
    if (motionVariance > 1.8) {
      this.movementCount++;
    }

    // 1. Awake stage (High motion or high sound levels)
    if (motionVariance > 2.5 || avgAudio > 35) {
      return 'Awake';
    }

    // 2. Cycle-based stage modulation (Sleep Cycle modeling)
    // A standard sleep cycle is roughly 90 minutes: Light (25m) -> Deep (40m) -> REM (25m)
    const cyclePos = elapsedMinutes % 90;

    if (cyclePos < 20) {
      // Light Sleep phase
      return 'Light';
    } else if (cyclePos >= 20 && cyclePos < 65) {
      // Deep Sleep phase: if motion occurs, fall back to Light sleep
      if (motionVariance > 0.6) {
        return 'Light';
      }
      return 'Deep';
    } else {
      // REM phase: irregular audio cue spikes or calm motion
      if (motionVariance > 0.4) {
        return 'Light';
      }
      return 'REM';
    }
  }

  // Create summary object for saving to databases
  compileSession(endTime) {
    const durationHrs = (endTime - this.startTime) / 3600000;
    const durationMin = durationHrs * 60;
    
    // Quality scoring formula similar to Sleep Cycle
    const snoreDeduction = Math.min(30, (this.snoreCount * 0.5));
    const coughDeduction = Math.min(15, this.coughCount * 2);
    const motionDeduction = Math.min(25, this.movementCount * 0.8);
    const durationScore = Math.max(0, 100 - Math.abs(7.5 - durationHrs) * 15);

    const sleepScore = Math.round(Math.max(10, Math.min(100, 
      (durationScore * 0.4) + (100 - snoreDeduction - coughDeduction - motionDeduction) * 0.6
    )));

    // Calculate sleep efficiency
    const awakeTime = this.timeline.filter(t => t.stage === 'Awake').length;
    const totalSlots = this.timeline.length || 1;
    const sleepEfficiency = Math.round(((totalSlots - awakeTime) / totalSlots) * 100);

    // Group sleep stages duration percentages
    const stageCounts = { Awake: 0, Light: 0, Deep: 0, REM: 0 };
    this.timeline.forEach(t => {
      stageCounts[t.stage] = (stageCounts[t.stage] || 0) + 1;
    });

    const deepPct = Math.round((stageCounts.Deep / totalSlots) * 100) || 25;
    const remPct = Math.round((stageCounts.REM / totalSlots) * 100) || 20;
    const lightPct = Math.round((stageCounts.Light / totalSlots) * 100) || 45;
    const awakePct = Math.round((stageCounts.Awake / totalSlots) * 100) || 10;

    return {
      id: Date.now().toString(),
      date: this.startTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }),
      startTime: this.startTime.toISOString(),
      endTime: endTime.toISOString(),
      duration: parseFloat(durationHrs.toFixed(2)),
      quality: sleepScore,
      efficiency: sleepEfficiency,
      deepPct,
      remPct,
      lightPct,
      awakePct,
      snoreCount: this.snoreCount,
      coughCount: this.coughCount,
      talkCount: this.talkCount,
      movementCount: this.movementCount,
      timeline: this.timeline
    };
  }
}
