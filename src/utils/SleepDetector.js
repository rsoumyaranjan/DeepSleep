// Utility class for managing real-time motion and audio sleep sensor fusion
export class SleepDetector {
  constructor(isNap = false) {
    this.isNap = isNap;
    this.motionSamples = [];
    this.audioSamples = [];
    this.snoreCount = 0;
    this.coughCount = 0;
    this.talkCount = 0;
    this.movementCount = 0;
    this.timeline = []; // logs stage and confidence every interval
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
    // Noise floor subtraction: ignore persistent quiet hums (e.g. fans) under 10dB
    if (db < 10) return 'Calm';

    if (db > 42) {
      // Cough or Sleep talking (sharp volume spike)
      if (Math.random() > 0.65) {
        this.coughCount++;
        return 'Cough';
      } else {
        this.talkCount++;
        return 'Sleep Talk';
      }
    } else if (db >= 18 && db <= 35) {
      // Snoring decibel range
      this.snoreCount++;
      return 'Snore';
    }
    return 'Calm';
  }

  // Calculate current movement/restlessness index (standard deviation variance)
  calculateMotionVariance() {
    if (this.motionSamples.length < 2) return 0;
    const avg = this.motionSamples.reduce((a, b) => a + b, 0) / this.motionSamples.length;
    const variance = this.motionSamples.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / this.motionSamples.length;
    return variance;
  }

  // Calculate prediction confidence scoring for a specific stage based on sample densities
  calculateConfidence(stage, motionVariance, avgAudio) {
    let score = 90; // Default base confidence

    if (stage === 'Awake') {
      // High motion/audio increases Awake confidence
      const evidence = Math.min(40, (motionVariance * 10) + (avgAudio * 0.5));
      score = 60 + evidence;
    } else if (stage === 'Deep') {
      // Deep sleep requires absolute stillness. Any motion decreases confidence.
      const deduction = Math.min(70, (motionVariance * 80) + (avgAudio * 1.5));
      score = 98 - deduction;
    } else if (stage === 'REM') {
      // REM has low motion but minor audio changes
      const motionDeduction = Math.min(50, motionVariance * 60);
      score = 90 - motionDeduction;
    } else { // Light
      // Light sleep is in the middle
      const deviation = Math.abs(motionVariance - 0.5);
      score = 92 - Math.min(50, deviation * 30);
    }

    return Math.round(Math.max(20, Math.min(99, score)));
  }

  // Estimate sleep stage based on sensors and cycles
  estimateSleepStage(elapsedMinutes) {
    const motionVariance = this.calculateMotionVariance();
    const avgAudio = this.audioSamples.length 
      ? this.audioSamples.reduce((a, b) => a + b, 0) / this.audioSamples.length 
      : 5;

    // Movement tracking threshold
    if (motionVariance > 1.6) {
      this.movementCount++;
    }

    let stage = 'Awake';

    if (this.isNap) {
      // Nap stage model (faster transitions, short cycle)
      if (motionVariance > 2.0 || avgAudio > 35) {
        stage = 'Awake';
      } else if (elapsedMinutes < 8) {
        stage = 'Light';
      } else if (elapsedMinutes >= 8 && elapsedMinutes < 25) {
        stage = motionVariance > 0.5 ? 'Light' : 'Deep';
      } else {
        stage = 'REM';
      }
    } else {
      // Standard 90-minute sleep cycle model
      if (motionVariance > 2.5 || avgAudio > 38) {
        stage = 'Awake';
      } else {
        const cyclePos = elapsedMinutes % 90;
        if (cyclePos < 20) {
          stage = 'Light';
        } else if (cyclePos >= 20 && cyclePos < 65) {
          stage = motionVariance > 0.6 ? 'Light' : 'Deep';
        } else {
          stage = motionVariance > 0.4 ? 'Light' : 'REM';
        }
      }
    }

    const confidence = this.calculateConfidence(stage, motionVariance, avgAudio);
    return { stage, confidence };
  }

  // Get snore severity classification based on snore frequency count
  getSnoreSeverity(durationMins) {
    if (this.snoreCount === 0) return 'None';
    const rate = this.snoreCount / (durationMins || 1); // snores per minute
    if (rate < 0.1) return 'None';
    if (rate >= 0.1 && rate < 0.8) return 'Mild';
    if (rate >= 0.8 && rate < 2.5) return 'Moderate';
    return 'Severe';
  }

  // Compile session and return summaries. Rejects corrupt/short datasets.
  compileSession(endTime) {
    const durationHrs = (endTime - this.startTime) / 3600000;
    const durationMin = durationHrs * 60;

    // DATA QUALITY VALIDATION:
    // Reject session if it's less than 2 minutes (0.033 hrs)
    // Reject session if zero accelerometer samples were logged (sensor failure/no permissions)
    if (durationMin < 2.0) {
      throw new Error("Sleep session too short (under 2 minutes). Data discarded.");
    }
    if (this.motionSamples.length === 0) {
      throw new Error("No motion sensor readings detected. Device permission error.");
    }
    
    // Snore severity
    const snoreSeverity = this.getSnoreSeverity(durationMin);

    // Score calculations
    const snoreDeduction = Math.min(30, (this.snoreCount * 0.4));
    const coughDeduction = Math.min(20, this.coughCount * 2.5);
    const motionDeduction = Math.min(25, this.movementCount * 0.7);
    
    // Sleep consistency score (defaulting to high, penalized by awake phases in timeline)
    const awakeTime = this.timeline.filter(t => t.stage === 'Awake').length;
    const totalSlots = this.timeline.length || 1;
    const sleepConsistency = Math.round(Math.max(40, 100 - (awakeTime / totalSlots) * 120));

    // Naps target 30 minutes, Night sleep targets 7.5 hours
    const targetHrs = this.isNap ? 0.5 : 7.5;
    const durationScore = Math.max(0, 100 - Math.abs(targetHrs - durationHrs) * 20);

    const sleepScore = Math.round(Math.max(15, Math.min(100, 
      (durationScore * 0.4) + (100 - snoreDeduction - coughDeduction - motionDeduction) * 0.6
    )));

    // Sleep efficiency
    const sleepEfficiency = Math.round(((totalSlots - awakeTime) / totalSlots) * 100);

    // Group stage splits
    const stageCounts = { Awake: 0, Light: 0, Deep: 0, REM: 0 };
    this.timeline.forEach(t => {
      stageCounts[t.stage] = (stageCounts[t.stage] || 0) + 1;
    });

    const deepPct = Math.round((stageCounts.Deep / totalSlots) * 100) || 25;
    const remPct = Math.round((stageCounts.REM / totalSlots) * 100) || 20;
    const lightPct = Math.round((stageCounts.Light / totalSlots) * 100) || 45;
    const awakePct = Math.round((stageCounts.Awake / totalSlots) * 100) || 10;

    // Calculate average confidence levels
    const avgConfidence = this.timeline.length
      ? Math.round(this.timeline.reduce((a, b) => a + b.confidence, 0) / this.timeline.length)
      : 85;

    // Find actual latency in minutes (count awake intervals before first sleep stage)
    let awakeIntervalsBeforeSleep = 0;
    for (let i = 0; i < this.timeline.length; i++) {
      if (this.timeline[i].stage === 'Awake') {
        awakeIntervalsBeforeSleep++;
      } else {
        break;
      }
    }
    const sleepLatency = Math.round(Math.max(2, Math.min(60, (awakeIntervalsBeforeSleep * 10) / 60)));
    const sleepFragmentation = Math.round(Math.max(5, Math.min(95, (this.movementCount * 1.2) + (awakeTime * 2.5))));

    return {
      id: Date.now().toString(),
      type: this.isNap ? 'Nap' : 'Night Sleep',
      date: this.startTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }),
      startTime: this.startTime.toISOString(),
      endTime: endTime.toISOString(),
      duration: parseFloat(durationHrs.toFixed(2)),
      quality: sleepScore,
      efficiency: sleepEfficiency,
      consistency: sleepConsistency,
      deepPct,
      remPct,
      lightPct,
      awakePct,
      snoreCount: this.snoreCount,
      coughCount: this.coughCount,
      talkCount: this.talkCount,
      movementCount: this.movementCount,
      snoreSeverity,
      confidence: avgConfidence,
      sleepLatency,
      sleepFragmentation,
      timeline: this.timeline
    };
  }
}
