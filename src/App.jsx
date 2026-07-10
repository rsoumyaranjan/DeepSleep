import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  Activity, 
  Music, 
  Wind, 
  Bell, 
  Mic, 
  Plus, 
  Calendar, 
  Coffee, 
  Moon, 
  Smile, 
  ChevronRight, 
  Clock, 
  Zap, 
  BatteryCharging,
  Trash2,
  AlertCircle,
  TrendingUp,
  Award,
  Volume2,
  VolumeX
} from 'lucide-react';

import SoundMixer from './components/SoundMixer';
import NoiseTracker from './components/NoiseTracker';
import AISleepCoach from './components/AISleepCoach';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Sleep diary / tracking state
  const [sleepLogs, setSleepLogs] = useState(() => {
    const saved = localStorage.getItem('sleep_logs');
    return saved ? JSON.parse(saved) : [
      { date: 'Mon', duration: 7.2, quality: 78, caffeine: 2, alcohol: 0, stress: 'Medium', exercise: true },
      { date: 'Tue', duration: 6.5, quality: 65, caffeine: 3, alcohol: 1, stress: 'High', exercise: false },
      { date: 'Wed', duration: 8.0, quality: 85, caffeine: 1, alcohol: 0, stress: 'Low', exercise: true },
      { date: 'Thu', duration: 7.5, quality: 80, caffeine: 2, alcohol: 0, stress: 'Medium', exercise: true },
      { date: 'Fri', duration: 6.0, quality: 58, caffeine: 4, alcohol: 2, stress: 'High', exercise: false },
      { date: 'Sat', duration: 8.5, quality: 92, caffeine: 0, alcohol: 1, stress: 'Low', exercise: true },
      { date: 'Sun', duration: 7.8, quality: 88, caffeine: 1, alcohol: 0, stress: 'Low', exercise: true },
    ];
  });

  // Logging form state
  const [logForm, setLogForm] = useState({
    duration: 7.5,
    quality: 80,
    caffeine: 2,
    alcohol: 0,
    stress: 'Medium',
    exercise: true,
  });

  // Chronotype circadian settings
  const [chronotype, setChronotype] = useState('Bear'); // Lion, Bear, Wolf, Dolphin

  // Real-time time states for Circadian Marker
  const [currentHour, setCurrentHour] = useState(() => {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setCurrentHour(d.getHours() + d.getMinutes() / 60);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Smart Alarm state
  const [alarmTime, setAlarmTime] = useState('07:00');
  const [alarmWindow, setAlarmWindow] = useState(30); // 30 min light sleep window
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [simulatedAlarmTriggered, setSimulatedAlarmTriggered] = useState(false);
  const [alarmDemoMode, setAlarmDemoMode] = useState(true); // Demo mode triggers alarm in 5s, otherwise real clock trigger

  const alarmAudioCtxRef = useRef(null);
  const alarmIntervalRef = useRef(null);

  const startAlarmSound = () => {
    if (alarmIntervalRef.current) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    alarmAudioCtxRef.current = ctx;
    const notes = [261.63, 329.63, 392.00, 523.25];
    let noteIdx = 0;
    const playNextNote = () => {
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[noteIdx], ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.5);
      noteIdx = (noteIdx + 1) % notes.length;
    };
    playNextNote();
    alarmIntervalRef.current = setInterval(playNextNote, 900);
  };

  const stopAlarmSound = () => {
    if (alarmIntervalRef.current) {
      clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = null;
    }
    if (alarmAudioCtxRef.current) {
      alarmAudioCtxRef.current.close();
      alarmAudioCtxRef.current = null;
    }
  };

  // Breathing Coach states and programs
  const [breathingProgram, setBreathingProgram] = useState('4-7-8'); // '4-7-8', 'box', 'coherent', 'relax'
  const [breathState, setBreathState] = useState('Tap Start'); // Inhale, Hold, Exhale, Tap Start
  const [breathTimer, setBreathTimer] = useState(0);
  const [audioCueActive, setAudioCueActive] = useState(true);

  const breathInterval = useRef(null);
  const breathAudioCtxRef = useRef(null);
  const breathGainRef = useRef(null);
  const breathOscRef = useRef(null);

  const breathingProgramsList = {
    '4-7-8': {
      name: '4-7-8 Relaxing Breath',
      desc: 'Deep relaxation for sleep induction.',
      inhale: 4,
      hold1: 7,
      exhale: 8,
      hold2: 0
    },
    'box': {
      name: 'Box Breathing (4-4-4-4)',
      desc: 'Navy SEAL method to reduce cortisol and stress.',
      inhale: 4,
      hold1: 4,
      exhale: 4,
      hold2: 4
    },
    'coherent': {
      name: 'Coherent Breathing (5-5)',
      desc: 'Balance the autonomic nervous system and soothe heart rate variability.',
      inhale: 5,
      hold1: 0,
      exhale: 5,
      hold2: 0
    },
    'relax': {
      name: 'Sleep Induction Breath (4-6)',
      desc: 'Extended exhalation to trigger the vagus nerve.',
      inhale: 4,
      hold1: 0,
      exhale: 6,
      hold2: 0
    }
  };

  // Web Audio breathing sound synthesis
  const initBreathAudio = () => {
    if (!breathAudioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      breathAudioCtxRef.current = ctx;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.connect(ctx.destination);
      breathGainRef.current = gain;

      // Low frequency hum for relaxation guide
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.connect(gain);
      osc.start();
      breathOscRef.current = osc;
    }
    if (breathAudioCtxRef.current.state === 'suspended') {
      breathAudioCtxRef.current.resume();
    }
  };

  const updateBreathAudio = (stage, duration) => {
    if (!audioCueActive || !breathGainRef.current || !breathAudioCtxRef.current) return;
    const ctx = breathAudioCtxRef.current;
    const gain = breathGainRef.current.gain;
    const osc = breathOscRef.current;

    const now = ctx.currentTime;
    gain.cancelScheduledValues(now);

    if (stage === 'Inhale') {
      // Rise pitch and volume
      osc.frequency.exponentialRampToValueAtTime(180, now + duration);
      gain.linearRampToValueAtTime(0.3, now + duration);
    } else if (stage === 'Hold') {
      // Hold volume and keep pitch high
      gain.setValueAtTime(0.3, now);
      osc.frequency.setValueAtTime(180, now);
    } else if (stage === 'Exhale') {
      // Lower pitch and volume
      osc.frequency.exponentialRampToValueAtTime(100, now + duration);
      gain.linearRampToValueAtTime(0.01, now + duration);
    } else {
      gain.linearRampToValueAtTime(0, now + 0.5);
    }
  };

  const stopBreathAudio = () => {
    if (breathAudioCtxRef.current) {
      try {
        if (breathOscRef.current) {
          breathOscRef.current.stop();
        }
      } catch(e){}
      try {
        breathAudioCtxRef.current.close();
      } catch(e){}
      breathAudioCtxRef.current = null;
      breathGainRef.current = null;
      breathOscRef.current = null;
    }
  };

  // Breathing Coach Loop
  const startBreathing = () => {
    if (breathInterval.current) clearInterval(breathInterval.current);
    if (audioCueActive) {
      initBreathAudio();
    }

    const prog = breathingProgramsList[breathingProgram];
    let stages = [];
    if (prog.inhale > 0) stages.push({ name: 'Inhale', duration: prog.inhale });
    if (prog.hold1 > 0) stages.push({ name: 'Hold', duration: prog.hold1 });
    if (prog.exhale > 0) stages.push({ name: 'Exhale', duration: prog.exhale });
    if (prog.hold2 > 0) stages.push({ name: 'Hold', duration: prog.hold2 });

    let currentStageIdx = 0;
    let secondsLeft = stages[0].duration;

    setBreathState(stages[0].name);
    setBreathTimer(secondsLeft);
    updateBreathAudio(stages[0].name, secondsLeft);

    breathInterval.current = setInterval(() => {
      secondsLeft--;
      setBreathTimer(secondsLeft);

      if (secondsLeft <= 0) {
        currentStageIdx = (currentStageIdx + 1) % stages.length;
        const nextStage = stages[currentStageIdx];
        secondsLeft = nextStage.duration;
        setBreathState(nextStage.name);
        setBreathTimer(secondsLeft);
        updateBreathAudio(nextStage.name, secondsLeft);
      }
    }, 1000);
  };

  const stopBreathing = () => {
    if (breathInterval.current) {
      clearInterval(breathInterval.current);
      breathInterval.current = null;
    }
    setBreathState('Tap Start');
    setBreathTimer(0);
    stopBreathAudio();
  };

  useEffect(() => {
    return () => stopBreathing();
  }, []);

  // Save logs
  useEffect(() => {
    localStorage.setItem('sleep_logs', JSON.stringify(sleepLogs));
  }, [sleepLogs]);

  // Calculate advanced stats & insights
  const calculateFatigue = () => {
    if (sleepLogs.length === 0) return 50;
    const recent = sleepLogs[sleepLogs.length - 1];
    let score = 100;
    
    const durationDebt = Math.max(0, 8 - recent.duration);
    score -= durationDebt * 12;
    score -= (100 - recent.quality) * 0.4;
    score -= recent.caffeine * 5;
    score -= recent.alcohol * 8;

    if (recent.stress === 'High') score -= 15;
    if (recent.stress === 'Medium') score -= 7;
    if (recent.exercise) score += 8;

    return Math.max(0, Math.min(100, Math.round(score)));
  };

  const calculateRecovery = () => {
    if (sleepLogs.length === 0) return 50;
    const avgQuality = sleepLogs.reduce((acc, log) => acc + log.quality, 0) / sleepLogs.length;
    const avgDuration = sleepLogs.reduce((acc, log) => acc + log.duration, 0) / sleepLogs.length;
    
    let score = (avgQuality * 0.6) + (avgDuration * 5);
    return Math.max(0, Math.min(100, Math.round(score)));
  };

  // Insight generator helper
  const generateInsights = () => {
    if (sleepLogs.length < 3) {
      return ["Need at least 3 logged sleep nights to unlock correlation insights."];
    }
    const insights = [];

    // Sleep Debt calculation
    const avgDuration = sleepLogs.reduce((acc, log) => acc + log.duration, 0) / sleepLogs.length;
    const sleepDebt = Math.max(0, 8.0 - avgDuration).toFixed(1);
    if (parseFloat(sleepDebt) > 0) {
      insights.push(`Average sleep debt is ${sleepDebt} hrs/night. Try matching a 8.0-hr target.`);
    } else {
      insights.push("Great sleep duration! You have 0.0 hrs of sleep debt.");
    }

    // Bedtime consistency
    const avgQuality = sleepLogs.reduce((acc, log) => acc + log.quality, 0) / sleepLogs.length;
    const variance = sleepLogs.map(l => Math.pow(l.quality - avgQuality, 2)).reduce((a,b)=>a+b, 0) / sleepLogs.length;
    const stdDev = Math.sqrt(variance);
    const consistency = Math.max(50, Math.round(100 - stdDev * 2.5));
    insights.push(`Bedtime Consistency Score: ${consistency}% (Target > 90%).`);

    // Alcohol vs Quality correlation
    const alcoholLogs = sleepLogs.filter(l => l.alcohol > 0);
    const cleanLogs = sleepLogs.filter(l => l.alcohol === 0);
    if (alcoholLogs.length > 0 && cleanLogs.length > 0) {
      const alcAvg = alcoholLogs.reduce((a, b) => a + b.quality, 0) / alcoholLogs.length;
      const cleanAvg = cleanLogs.reduce((a, b) => a + b.quality, 0) / cleanLogs.length;
      const difference = cleanAvg - alcAvg;
      if (difference > 0) {
        insights.push(`Alcohol drops sleep quality by an average of ${difference.toFixed(0)}%.`);
      }
    }

    // Exercise correlation
    const exerciseLogs = sleepLogs.filter(l => l.exercise);
    const sedentaryLogs = sleepLogs.filter(l => !l.exercise);
    if (exerciseLogs.length > 0 && sedentaryLogs.length > 0) {
      const activeAvg = exerciseLogs.reduce((a, b) => a + b.quality, 0) / exerciseLogs.length;
      const sedentaryAvg = sedentaryLogs.reduce((a, b) => a + b.quality, 0) / sedentaryLogs.length;
      const difference = activeAvg - sedentaryAvg;
      if (difference > 0) {
        insights.push(`Exercising boosts your sleep quality score by +${difference.toFixed(0)}%!`);
      }
    }

    // Stress impact
    const highStressLogs = sleepLogs.filter(l => l.stress === 'High');
    const lowStressLogs = sleepLogs.filter(l => l.stress === 'Low');
    if (highStressLogs.length > 0 && lowStressLogs.length > 0) {
      const highStressAvg = highStressLogs.reduce((a, b) => a + b.quality, 0) / highStressLogs.length;
      const lowStressAvg = lowStressLogs.reduce((a, b) => a + b.quality, 0) / lowStressLogs.length;
      const difference = lowStressAvg - highStressAvg;
      if (difference > 0) {
        insights.push(`High stress periods degrade sleep performance by ${difference.toFixed(0)} points.`);
      }
    }

    return insights;
  };

  const fatigueScore = calculateFatigue();
  const recoveryScore = calculateRecovery();
  const analyticsInsights = generateInsights();

  const handleAddLog = (e) => {
    e.preventDefault();
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const nextDay = days[sleepLogs.length % 7];
    const newLog = {
      date: nextDay,
      duration: parseFloat(logForm.duration),
      quality: parseInt(logForm.quality),
      caffeine: parseInt(logForm.caffeine),
      alcohol: parseInt(logForm.alcohol),
      stress: logForm.stress,
      exercise: logForm.exercise
    };
    setSleepLogs([...sleepLogs, newLog]);
  };

  const handleDeleteLog = (idx) => {
    setSleepLogs(prev => prev.filter((_, i) => i !== idx));
  };

  // Chronotype profiles
  const chronotypes = {
    Lion: { 
      sleep: '9:00 PM', 
      wake: '5:00 AM', 
      desc: 'Early bird. Peaks alert early morning; Melatonin releases early.',
      getPhase: (hr) => {
        if (hr >= 5 && hr < 11) return 'Peak Focus Phase';
        if (hr >= 11 && hr < 14) return 'Post-Lunch Recharge Phase';
        if (hr >= 14 && hr < 21) return 'Wind-Down Melatonin Onset';
        return 'Deep Sleep Window';
      }
    },
    Bear: { 
      sleep: '11:00 PM', 
      wake: '7:00 AM', 
      desc: 'Solar cycle alignment. Peaks mid-morning; Steady melatonin onset.',
      getPhase: (hr) => {
        if (hr >= 7 && hr < 12) return 'Peak Focus Phase';
        if (hr >= 12 && hr < 15) return 'Post-Lunch Dip / Light Nap Phase';
        if (hr >= 15 && hr < 22) return 'Evening Wind-Down Phase';
        return 'Deep Sleep Window';
      }
    },
    Wolf: { 
      sleep: '1:00 AM', 
      wake: '9:00 AM', 
      desc: 'Night owl. Peak creative alertness starts late afternoon/evening.',
      getPhase: (hr) => {
        if (hr >= 9 && hr < 14) return 'Morning Wake Up / Inertia Phase';
        if (hr >= 14 && hr < 22) return 'Creative Alertness Peak Phase';
        if (hr >= 22 && hr < 1) return 'Slow Sleep Induction';
        return 'Deep Sleep Window';
      }
    },
    Dolphin: { 
      sleep: '12:00 AM', 
      wake: '6:30 AM', 
      desc: 'Light sleep cycle. Fragmented sleep pressure; high morning anxiety.',
      getPhase: (hr) => {
        if (hr >= 6.5 && hr < 11) return 'Alertness Rise Phase';
        if (hr >= 11 && hr < 16) return 'Mental Recharge Phase';
        if (hr >= 16 && hr < 23.5) return 'Slight Fatigue & Cortisol Release';
        return 'Vulnerable Sleep Stage';
      }
    }
  };

  // Smart Alarm Real Time check logic
  useEffect(() => {
    let alarmTimer;
    if (isAlarmActive) {
      if (alarmDemoMode) {
        // Fast 5s demo wake window trigger
        alarmTimer = setTimeout(() => {
          setSimulatedAlarmTriggered(true);
          startAlarmSound();
        }, 5000);
      } else {
        // Check actual system clock time every second
        alarmTimer = setInterval(() => {
          const now = new Date();
          const currentHourStr = String(now.getHours()).padStart(2, '0');
          const currentMinStr = String(now.getMinutes()).padStart(2, '0');
          const clockTimeStr = `${currentHourStr}:${currentMinStr}`;
          
          if (clockTimeStr === alarmTime) {
            setSimulatedAlarmTriggered(true);
            startAlarmSound();
            clearInterval(alarmTimer);
          }
        }, 1000);
      }
    } else {
      stopAlarmSound();
    }

    return () => {
      clearTimeout(alarmTimer);
      clearInterval(alarmTimer);
      stopAlarmSound();
    };
  }, [isAlarmActive, alarmDemoMode, alarmTime]);

  // Calculate live circadian marker x, y coordinates
  const pct = currentHour / 24;
  const dotX = 10 + pct * 340;
  const dotY = 40 - 30 * Math.sin(pct * 2 * Math.PI);

  // Sound play status listener for ambient animations
  const [ambientPulse, setAmbientPulse] = useState(false);
  useEffect(() => {
    const handleMixerActivity = () => {
      // Toggle a CSS anim triggers depending on volume
      setAmbientPulse(true);
    };
    // Dummy check: triggers if sound mixers are on
  }, []);

  return (
    <>
      <div className="space-bg">
        <div className="stars"></div>
        <div className={`nebula-purple ${ambientPulse ? 'pulsing' : ''}`}></div>
        <div className="nebula-cyan"></div>
      </div>

      <div className="app-container">
        <header className="header">
          <div>
            <h1>DeepSleep</h1>
            <div className="subtitle">AI Sleep OS</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--glass-bg)', padding: '6px 12px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
            <Moon size={14} style={{ color: 'var(--color-accent)' }} />
            <span style={{ fontSize: '12px', fontWeight: 600 }}>{chronotype} Pattern</span>
          </div>
        </header>

        {/* --- DASHBOARD TAB --- */}
        <div style={{ display: activeTab === 'dashboard' ? 'block' : 'none' }}>
          <div>
            {/* Scoreboard Gauges */}
            <div className="scores-container">
              <div className="card score-card glow-primary">
                <div className="score-ring">
                  <svg width="70" height="70" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="35" cy="35" r="30" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                    <circle cx="35" cy="35" r="30" fill="transparent" stroke="var(--color-primary)" strokeWidth="4" 
                      strokeDasharray={2 * Math.PI * 30} 
                      strokeDashoffset={2 * Math.PI * 30 * (1 - fatigueScore / 100)} 
                    />
                  </svg>
                  <div style={{ position: 'absolute' }} className="score-value">{fatigueScore}</div>
                </div>
                <div className="score-label">Fatigue Score</div>
              </div>

              <div className="card score-card glow-accent">
                <div className="score-ring">
                  <svg width="70" height="70" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="35" cy="35" r="30" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                    <circle cx="35" cy="35" r="30" fill="transparent" stroke="var(--color-accent)" strokeWidth="4" 
                      strokeDasharray={2 * Math.PI * 30} 
                      strokeDashoffset={2 * Math.PI * 30 * (1 - recoveryScore / 100)} 
                    />
                  </svg>
                  <div style={{ position: 'absolute' }} className="score-value">{recoveryScore}%</div>
                </div>
                <div className="score-label">Sleep Recovery</div>
              </div>
            </div>

            {/* Dynamic Circadian Rhythm Curve Engine */}
            <div className="card glow-accent">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h2 style={{ fontSize: '17px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={18} style={{ color: 'var(--color-accent)' }} />
                  Circadian Rhythm Engine
                </h2>
                <select 
                  value={chronotype} 
                  onChange={(e) => setChronotype(e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--glass-border)', padding: '4px 8px', borderRadius: '8px', color: '#fff', outline: 'none', fontSize: '12px' }}
                >
                  <option value="Bear">Bear Profile</option>
                  <option value="Lion">Lion Profile</option>
                  <option value="Wolf">Wolf Profile</option>
                  <option value="Dolphin">Dolphin Profile</option>
                </select>
              </div>

              <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
                {chronotypes[chronotype].desc}
              </p>

              {/* Phase Highlight Alert */}
              <div style={{ padding: '8px 12px', background: 'rgba(0, 240, 255, 0.08)', borderLeft: '3px solid var(--color-accent)', borderRadius: '6px', marginBottom: '16px', fontSize: '12px' }}>
                Current State: <strong>{chronotypes[chronotype].getPhase(currentHour)}</strong>
              </div>

              {/* Dynamic Circadian Curve SVG */}
              <div style={{ width: '100%', height: '110px', background: 'rgba(0,0,0,0.25)', borderRadius: '12px', padding: '15px 10px', position: 'relative' }}>
                <svg width="100%" height="80" viewBox="0 0 360 80" preserveAspectRatio="none">
                  {/* Wave Line */}
                  <path 
                    d="M 10,40 Q 90,0 180,40 T 350,40" 
                    fill="none" 
                    stroke="rgba(255, 255, 255, 0.15)" 
                    strokeWidth="2" 
                  />
                  {/* Filled area */}
                  <path 
                    d="M 10,40 Q 90,0 180,40 T 350,40 L 350,80 L 10,80 Z" 
                    fill="url(#circadian-glow)" 
                    opacity="0.25"
                  />
                  <defs>
                    <linearGradient id="circadian-glow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-accent)" />
                      <stop offset="100%" stopColor="transparent" />
                    </linearGradient>
                  </defs>
                  
                  {/* Live position Dot */}
                  <circle cx={dotX} cy={dotY} r="7" fill="#fff" stroke="var(--color-accent)" strokeWidth="3" style={{ filter: 'drop-shadow(0 0 4px var(--color-accent))' }}>
                    <animate attributeName="r" values="6;9;6" dur="2s" repeatCount="indefinite" />
                  </circle>
                </svg>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                  <span>Morning Focus (06:00)</span>
                  <span>Nap Phase (12:00)</span>
                  <span>Melatonin (20:00)</span>
                </div>
              </div>
            </div>

            {/* Smart Alarm Quick Controls */}
            <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 600 }}>Next Smart Alarm</h3>
                <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Wakes you up gently within light sleep phase</p>
              </div>
              <button 
                onClick={() => setActiveTab('alarm')}
                className="btn-secondary" 
                style={{ padding: '8px 12px', fontSize: '12px' }}
              >
                Configure
              </button>
            </div>

            {/* AI Assistant Chat Preview */}
            <AISleepCoach />
          </div>
        </div>

        {/* --- TRACKER / LOGS TAB --- */}
        <div style={{ display: activeTab === 'tracker' ? 'block' : 'none' }}>
          <div>
            {/* Log form */}
            <form className="card" onSubmit={handleAddLog}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Log Last Night's Sleep</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Sleep Duration (hrs)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    value={logForm.duration}
                    onChange={(e) => setLogForm({ ...logForm, duration: e.target.value })}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px', color: '#fff', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Sleep Quality (0-100)</label>
                  <input 
                    type="number" 
                    value={logForm.quality}
                    onChange={(e) => setLogForm({ ...logForm, quality: e.target.value })}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px', color: '#fff', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Caffeine Cutoff (cups)</label>
                  <input 
                    type="number" 
                    value={logForm.caffeine}
                    onChange={(e) => setLogForm({ ...logForm, caffeine: e.target.value })}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px', color: '#fff', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Stress Level</label>
                  <select 
                    value={logForm.stress}
                    onChange={(e) => setLogForm({ ...logForm, stress: e.target.value })}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px', color: '#fff', outline: 'none' }}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Alcohol Intake (drinks)</label>
                  <input 
                    type="number" 
                    value={logForm.alcohol}
                    onChange={(e) => setLogForm({ ...logForm, alcohol: e.target.value })}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px', color: '#fff', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Exercised Yesterday?</label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', height: '40px' }}>
                    <input 
                      type="checkbox" 
                      checked={logForm.exercise}
                      onChange={(e) => setLogForm({ ...logForm, exercise: e.target.checked })}
                      style={{ cursor: 'pointer', width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                    />
                    <span style={{ fontSize: '13px' }}>Yes, active</span>
                  </label>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn-primary" style={{ flexGrow: 1 }}>Add Log Entry</button>
                <button 
                  type="button" 
                  className="btn-secondary" 
                  style={{ border: '1px solid rgba(239, 68, 68, 0.4)', color: '#ef4444' }}
                  onClick={() => {
                    if (confirm("Are you sure you want to reset all sleep logs? This cannot be undone.")) {
                      setSleepLogs([]);
                    }
                  }}
                >
                  Reset Logs
                </button>
              </div>
            </form>

            {/* Actionable Insights Panel */}
            <div className="card glow-primary">
              <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Award size={18} style={{ color: 'var(--color-accent)' }} />
                Actionable Correlation Insights
              </h2>
              <ul style={{ paddingLeft: '18px', fontSize: '12px', color: 'var(--color-text-main)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {analyticsInsights.map((insight, i) => (
                  <li key={i} style={{ lineHeight: '1.4' }}>{insight}</li>
                ))}
              </ul>
            </div>

            {sleepLogs.length === 0 ? (
              <div className="card" style={{ padding: '40px 20px', textAlign: 'center', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px dashed var(--glass-border)' }}>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>No sleep logs recorded yet. Add your first log above to see trend analyses.</p>
              </div>
            ) : (
              <>
                {/* Charts Panel */}
                <div className="card">
                  <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Sleep Quality Trends</h2>
                  <div style={{ width: '100%', height: '180px', display: 'flex', flexDirection: 'column' }}>
                    <svg width="100%" height="140" viewBox="0 0 350 140" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="colorQuality" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="30" x2="350" y2="30" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                      <line x1="0" y1="70" x2="350" y2="70" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                      <line x1="0" y1="110" x2="350" y2="110" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                      
                      {sleepLogs.length > 1 && (
                        <>
                          <path
                            d={`M 0,140 L ${sleepLogs.map((log, idx) => {
                              const x = (idx / (sleepLogs.length - 1)) * 350;
                              const y = 130 - (log.quality / 100) * 110;
                              return `${x},${y}`;
                            }).join(' L ')} L 350,140 Z`}
                            fill="url(#colorQuality)"
                          />
                          <path
                            d={`M ${sleepLogs.map((log, idx) => {
                              const x = (idx / (sleepLogs.length - 1)) * 350;
                              const y = 130 - (log.quality / 100) * 110;
                              return `${x},${y}`;
                            }).join(' L ')}`}
                            fill="none"
                            stroke="var(--color-accent)"
                            strokeWidth="2.5"
                          />
                        </>
                      )}
                      {sleepLogs.length > 1 && sleepLogs.map((log, idx) => {
                        const x = (idx / (sleepLogs.length - 1)) * 350;
                        const y = 130 - (log.quality / 100) * 110;
                        return (
                          <circle key={idx} cx={x} cy={y} r="4" fill="#fff" stroke="var(--color-accent)" strokeWidth="2" />
                        );
                      })}
                      {sleepLogs.length === 1 && (
                        <circle cx="175" cy={130 - (sleepLogs[0].quality / 100) * 110} r="4" fill="#fff" stroke="var(--color-accent)" strokeWidth="2" />
                      )}
                    </svg>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 6px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      {sleepLogs.map((log, idx) => (
                        <span key={idx}>{log.date}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Duration vs Caffeine Intake</h2>
                  <div style={{ width: '100%', height: '180px', display: 'flex', flexDirection: 'column' }}>
                    <svg width="100%" height="130" viewBox="0 0 350 130" preserveAspectRatio="none">
                      <line x1="0" y1="30" x2="350" y2="30" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                      <line x1="0" y1="70" x2="350" y2="70" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                      
                      {sleepLogs.map((log, idx) => {
                        const maxScale = 10;
                        const xOffset = (idx / sleepLogs.length) * 350 + 12;
                        const durationHeight = Math.min((log.duration / maxScale) * 100, 100);
                        const caffeineHeight = Math.min((log.caffeine / maxScale) * 100, 100);
                        const barWidth = 10;

                        return (
                          <g key={idx}>
                            <rect
                              x={xOffset}
                              y={120 - durationHeight}
                              width={barWidth}
                              height={durationHeight}
                              fill="var(--color-primary)"
                              rx="2"
                            />
                            <rect
                              x={xOffset + barWidth + 4}
                              y={120 - caffeineHeight}
                              width={barWidth}
                              height={caffeineHeight}
                              fill="var(--color-warning)"
                              rx="2"
                            />
                          </g>
                        );
                      })}
                      <line x1="0" y1="120" x2="350" y2="120" stroke="rgba(255,255,255,0.1)" />
                    </svg>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 6px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      {sleepLogs.map((log, idx) => (
                        <span key={idx} style={{ width: '40px', textAlign: 'center' }}>{log.date}</span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '6px', fontSize: '11px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ width: '10px', height: '10px', background: 'var(--color-primary)', borderRadius: '2px' }} />
                        <span style={{ color: 'var(--color-text-muted)' }}>Duration (hrs)</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ width: '10px', height: '10px', background: 'var(--color-warning)', borderRadius: '2px' }} />
                        <span style={{ color: 'var(--color-text-muted)' }}>Caffeine (cups)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Individual Logs List */}
                <div className="card">
                  <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>History Log Entries</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                    {sleepLogs.map((log, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 600 }}>{log.date} Night — Quality {log.quality}%</div>
                          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                            Duration: {log.duration}h | Caffeine: {log.caffeine}c | Alcohol: {log.alcohol}d | Stress: {log.stress} | Active: {log.exercise ? 'Yes' : 'No'}
                          </div>
                        </div>
                        <button 
                          onClick={() => handleDeleteLog(idx)}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                          title="Delete entry"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* --- SOUNDS TAB --- */}
        <div style={{ display: activeTab === 'sounds' ? 'block' : 'none' }}>
          <div>
            <SoundMixer />
          </div>
        </div>

        {/* --- BREATHING TAB --- */}
        <div style={{ display: activeTab === 'breathing' ? 'block' : 'none' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '6px' }}>Breathing & Relaxation Guide</h2>
            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '20px' }}>
              Stabilize autonomic nervous activity with paced breath intervals
            </p>

            {/* Select program */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px', textAlign: 'left' }}>
              <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>Select Breathing Cycle:</label>
              <select
                value={breathingProgram}
                onChange={(e) => {
                  stopBreathing();
                  setBreathingProgram(e.target.value);
                }}
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '10px', color: '#fff', fontSize: '13px', outline: 'none' }}
              >
                {Object.entries(breathingProgramsList).map(([key, val]) => (
                  <option key={key} value={key}>{val.name}</option>
                ))}
              </select>
              <p style={{ fontSize: '11px', color: 'var(--color-accent)', fontStyle: 'italic', marginTop: '2px' }}>
                {breathingProgramsList[breathingProgram].desc}
              </p>
            </div>

            {/* Sound toggle */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <button 
                onClick={() => {
                  setAudioCueActive(!audioCueActive);
                  if (breathState !== 'Tap Start') {
                    // Reset if running
                    stopBreathing();
                  }
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: audioCueActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: 600
                }}
              >
                {audioCueActive ? <Volume2 size={16} /> : <VolumeX size={16} />}
                {audioCueActive ? "Synthesized Sound Cue On" : "Sound Cue Muted"}
              </button>
            </div>

            <div className="breathing-circle-container">
              <div className={`breathing-circle ${breathState.toLowerCase()}`}>
                {breathState === 'Tap Start' ? 'Ready' : `${breathState} (${breathTimer}s)`}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button className="btn-primary" onClick={startBreathing}>Start Cycle</button>
              <button className="btn-secondary" onClick={stopBreathing}>Stop</button>
            </div>
          </div>
        </div>

        {/* --- ALARM TAB --- */}
        <div style={{ display: activeTab === 'alarm' ? 'block' : 'none' }}>
          <div>
            <div className="card">
              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Smart Alarm Window</h2>
              
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '10px', border: '1px solid var(--glass-border)', marginBottom: '18px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={alarmDemoMode}
                    onChange={(e) => {
                      setIsAlarmActive(false);
                      setAlarmDemoMode(e.target.checked);
                    }}
                    style={{ width: '16px', height: '16px', accentColor: 'var(--color-accent)' }}
                  />
                  <div style={{ fontSize: '12px', textAlign: 'left' }}>
                    <strong>Demo Trigger Mode (5s timer)</strong>
                    <div style={{ color: 'var(--color-text-muted)', fontSize: '10px' }}>Immediately wake in 5 seconds to test synthesize chime</div>
                  </div>
                </label>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '6px' }}>Alarm Wake Up Target Time</label>
                  <input 
                    type="time" 
                    value={alarmTime}
                    onChange={(e) => setAlarmTime(e.target.value)}
                    disabled={alarmDemoMode && isAlarmActive}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '12px', borderRadius: '10px', color: '#fff', fontSize: '16px', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '6px' }}>Smart Wake Window: {alarmWindow} mins</label>
                  <input 
                    type="range" 
                    min="10" 
                    max="60" 
                    step="5"
                    value={alarmWindow}
                    onChange={(e) => setAlarmWindow(e.target.value)}
                    style={{ width: '100%' }}
                  />
                  <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                    Calculates light sleep cycles between {parseInt(alarmTime.split(':')[0]) - 1}:30 and {alarmTime}.
                  </p>
                </div>
              </div>

              <button 
                className={`btn-primary ${isAlarmActive ? 'playing' : ''}`}
                style={{ width: '100%', background: isAlarmActive ? '#ff4500' : '' }}
                onClick={() => {
                  setIsAlarmActive(!isAlarmActive);
                  if (simulatedAlarmTriggered) {
                    setSimulatedAlarmTriggered(false);
                    stopAlarmSound();
                  }
                }}
              >
                {isAlarmActive ? 'Disable Smart Alarm' : 'Enable Smart Alarm'}
              </button>
            </div>

            {simulatedAlarmTriggered && (
              <div className="card glow-accent" style={{ border: '2px solid var(--color-accent)', textAlign: 'center', animation: 'pulse 1.5s infinite' }}>
                <Bell size={32} style={{ color: 'var(--color-accent)', margin: '0 auto 12px auto' }} />
                <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '6px' }}>Good Morning!</h3>
                <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '16px' }}>Smart alarm detected light sleep stage.</p>
                <button 
                  className="btn-primary" 
                  style={{ margin: '0 auto' }}
                  onClick={() => {
                    setSimulatedAlarmTriggered(false);
                    setIsAlarmActive(false);
                    stopAlarmSound();
                  }}
                >
                  Dismiss Alarm
                </button>
              </div>
            )}
            <style>{`
              @keyframes pulse {
                0% { box-shadow: 0 0 0 0 rgba(0, 240, 255, 0.4); }
                70% { box-shadow: 0 0 0 10px rgba(0, 240, 255, 0); }
                100% { box-shadow: 0 0 0 0 rgba(0, 240, 255, 0); }
              }
            `}</style>
          </div>
        </div>

        {/* --- NOISE TAB --- */}
        <div style={{ display: activeTab === 'noise' ? 'block' : 'none' }}>
          <div>
            <NoiseTracker isActive={activeTab === 'noise'} />
          </div>
        </div>

        {/* --- BOTTOM NAVIGATION BAR --- */}
        <nav className="navbar">
          <button className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <Compass />
            Dashboard
          </button>
          <button className={`nav-item ${activeTab === 'tracker' ? 'active' : ''}`} onClick={() => setActiveTab('tracker')}>
            <Activity />
            Logs
          </button>
          <button className={`nav-item ${activeTab === 'sounds' ? 'active' : ''}`} onClick={() => setActiveTab('sounds')}>
            <Music />
            Sounds
          </button>
          <button className={`nav-item ${activeTab === 'breathing' ? 'active' : ''}`} onClick={() => setActiveTab('breathing')}>
            <Wind />
            Breathe
          </button>
          <button className={`nav-item ${activeTab === 'alarm' ? 'active' : ''}`} onClick={() => setActiveTab('alarm')}>
            <Bell />
            Alarm
          </button>
          <button className={`nav-item ${activeTab === 'noise' ? 'active' : ''}`} onClick={() => setActiveTab('noise')}>
            <Mic />
            Noise
          </button>
        </nav>
      </div>
    </>
  );
}
