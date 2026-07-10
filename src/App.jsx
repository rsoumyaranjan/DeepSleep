import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  Moon, 
  TrendingUp, 
  Wind, 
  Bell, 
  Sparkles, 
  Plus, 
  Calendar, 
  Coffee, 
  Smile, 
  ChevronRight, 
  Clock, 
  Zap, 
  BatteryCharging,
  Trash2,
  AlertCircle,
  Award,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Info,
  CheckCircle
} from 'lucide-react';

import SleepAnalytics from './components/SleepAnalytics';
import NoiseTracker from './components/NoiseTracker';
import AISleepCoach from './components/AISleepCoach';
import SleepSessionReport from './components/SleepSessionReport';
import { SleepDetector } from './utils/SleepDetector';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Sleep sessions history (from sensor tracking)
  const [sleepSessions, setSleepSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('sleep_sessions');
      return saved ? JSON.parse(saved) : [
        { id: '1', date: 'Jul 4', duration: 7.2, quality: 78, efficiency: 85, deepPct: 25, remPct: 20, lightPct: 45, awakePct: 10, snoreCount: 12, movementCount: 18, timeline: [] },
        { id: '2', date: 'Jul 5', duration: 6.5, quality: 65, efficiency: 78, deepPct: 20, remPct: 15, lightPct: 50, awakePct: 15, snoreCount: 22, movementCount: 28, timeline: [] },
        { id: '3', date: 'Jul 6', duration: 8.0, quality: 88, efficiency: 92, deepPct: 30, remPct: 25, lightPct: 35, awakePct: 10, snoreCount: 5,  movementCount: 12, timeline: [] },
        { id: '4', date: 'Jul 7', duration: 7.5, quality: 80, efficiency: 86, deepPct: 26, remPct: 22, lightPct: 42, awakePct: 10, snoreCount: 8,  movementCount: 15, timeline: [] },
        { id: '5', date: 'Jul 8', duration: 6.0, quality: 58, efficiency: 70, deepPct: 15, remPct: 15, lightPct: 55, awakePct: 15, snoreCount: 30, movementCount: 35, timeline: [] },
        { id: '6', date: 'Jul 9', duration: 8.5, quality: 92, efficiency: 95, deepPct: 35, remPct: 20, lightPct: 40, awakePct: 5,  snoreCount: 3,  movementCount: 8,  timeline: [] },
      ];
    } catch (e) {
      console.warn("Corrupted sleep session logs. Resetting history database.", e);
      return [
        { id: '1', date: 'Jul 4', duration: 7.2, quality: 78, efficiency: 85, deepPct: 25, remPct: 20, lightPct: 45, awakePct: 10, snoreCount: 12, movementCount: 18, timeline: [] },
        { id: '2', date: 'Jul 5', duration: 6.5, quality: 65, efficiency: 78, deepPct: 20, remPct: 15, lightPct: 50, awakePct: 15, snoreCount: 22, movementCount: 28, timeline: [] },
        { id: '3', date: 'Jul 6', duration: 8.0, quality: 88, efficiency: 92, deepPct: 30, remPct: 25, lightPct: 35, awakePct: 10, snoreCount: 5,  movementCount: 12, timeline: [] },
        { id: '4', date: 'Jul 7', duration: 7.5, quality: 80, efficiency: 86, deepPct: 26, remPct: 22, lightPct: 42, awakePct: 10, snoreCount: 8,  movementCount: 15, timeline: [] },
        { id: '5', date: 'Jul 8', duration: 6.0, quality: 58, efficiency: 70, deepPct: 15, remPct: 15, lightPct: 55, awakePct: 15, snoreCount: 30, movementCount: 35, timeline: [] },
        { id: '6', date: 'Jul 9', duration: 8.5, quality: 92, efficiency: 95, deepPct: 35, remPct: 20, lightPct: 40, awakePct: 5,  snoreCount: 3,  movementCount: 8,  timeline: [] },
      ];
    }
  });

  // Chronotype profile
  const [chronotype, setChronotype] = useState('Bear'); // Lion, Bear, Wolf, Dolphin

  // Smart Alarm target time and window
  const [alarmTime, setAlarmTime] = useState('07:00');
  const [alarmWindow, setAlarmWindow] = useState(30); 
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [alarmDemoMode, setAlarmDemoMode] = useState(true);

  // Active Sleep Tracking States
  const [isTracking, setIsTracking] = useState(false);
  const [isNapMode, setIsNapMode] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentDb, setCurrentDb] = useState(0);
  const [currentStage, setCurrentStage] = useState('Awake');
  const [motionVariance, setMotionVariance] = useState(0);
  const [selectedSessionReport, setSelectedSessionReport] = useState(null);

  const trackerIntervalRef = useRef(null);
  const audioCtxRef = useRef(null);
  const audioStreamRef = useRef(null);
  const audioIntervalRef = useRef(null);
  const detectorRef = useRef(null);
  
  // Real Alarm Trigger sound
  const alarmAudioCtxRef = useRef(null);
  const alarmIntervalRef = useRef(null);
  const [simulatedAlarmTriggered, setSimulatedAlarmTriggered] = useState(false);

  // Real-time local clock state for Circadian Engine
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

  // Save sessions to localStorage
  useEffect(() => {
    localStorage.setItem('sleep_sessions', JSON.stringify(sleepSessions));
  }, [sleepSessions]);

  // Accelerometer motion listener
  const handleDeviceMotion = (e) => {
    if (!detectorRef.current) return;
    const accel = e.accelerationIncludingGravity || e.acceleration || { x: 0, y: 0, z: 0 };
    detectorRef.current.addMotionSample(accel.x || 0, accel.y || 0, accel.z || 0);
  };

  const startTracking = async () => {
    // Request microphone permission and access
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
      const source = audioCtxRef.current.createMediaStreamSource(stream);
      const analyser = audioCtxRef.current.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      // Start movement/device motion permissions
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        const res = await DeviceMotionEvent.requestPermission();
        if (res === 'granted') {
          window.addEventListener('devicemotion', handleDeviceMotion);
        }
      } else {
        window.addEventListener('devicemotion', handleDeviceMotion);
      }

      // Initialize sleep detector model
      detectorRef.current = new SleepDetector(isNapMode);
      detectorRef.current.start();

      setIsTracking(true);
      setElapsedSeconds(0);
      setCurrentStage('Awake');

      // Tracker status updater loop (runs every second)
      trackerIntervalRef.current = setInterval(() => {
        setElapsedSeconds(prev => {
          const nextSecs = prev + 1;
          const mins = nextSecs / 60;
          
          // Estimate stage and record to timeline every 10 seconds for demo accuracy
          if (nextSecs % 10 === 0 && detectorRef.current) {
            const { stage, confidence } = detectorRef.current.estimateSleepStage(mins);
            setCurrentStage(stage);
            detectorRef.current.timeline.push({
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              stage,
              confidence
            });
            
            // Smart alarm check logic during active sleep tracking
            if (isAlarmActive) {
              checkSmartAlarmTrigger(mins, stage);
            }
          }
          return nextSecs;
        });
      }, 1000);

      // Sound analyzer loop
      audioIntervalRef.current = setInterval(() => {
        if (!analyser) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        const db = Math.round((avg / 255) * 50); // Normalized scale
        setCurrentDb(db);

        if (detectorRef.current) {
          detectorRef.current.addAudioSample(db);
          detectorRef.current.classifyAudioEvent(db);
          setMotionVariance(parseFloat(detectorRef.current.calculateMotionVariance().toFixed(2)));
        }
      }, 1000);

    } catch (err) {
      console.error("Tracking setup failure:", err);
      alert("Microphone permission required for sound monitoring sleep cycles.");
    }
  };

  const stopTracking = () => {
    // Clear intervals
    clearInterval(trackerIntervalRef.current);
    clearInterval(audioIntervalRef.current);
    window.removeEventListener('devicemotion', handleDeviceMotion);

    // Stop streams
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
    }

    if (detectorRef.current) {
      try {
        const summary = detectorRef.current.compileSession(new Date());
        setSleepSessions(prev => [...prev, summary]);
        setSelectedSessionReport(summary); // Open the report!
        setActiveTab('analytics'); // Go straight to trends visualization!
      } catch (err) {
        console.warn(err);
        alert(err.message || "Failed to save sleep session.");
      }
    }

    setIsTracking(false);
  };

  // Smart Alarm Checker
  const checkSmartAlarmTrigger = (elapsedMins, currentEstStage) => {
    if (alarmDemoMode) {
      // Trigger after 30 seconds for test alarm demonstration
      if (elapsedSeconds >= 30) {
        triggerAlarmAlert();
      }
    } else {
      // Check if actual clock falls in the wake window
      const now = new Date();
      const alarmHour = parseInt(alarmTime.split(':')[0]);
      const alarmMin = parseInt(alarmTime.split(':')[1]);
      
      const alarmDate = new Date();
      alarmDate.setHours(alarmHour, alarmMin, 0, 0);

      const diffMs = alarmDate - now;
      const diffMins = diffMs / 60000;

      // If user wakes up in the light sleep or REM stage during the window, alarm triggers!
      if (diffMins > 0 && diffMins <= alarmWindow && (currentEstStage === 'Light' || currentEstStage === 'Awake')) {
        triggerAlarmAlert();
      } else if (diffMins <= 0) {
        // Force alarm at exact target deadline
        triggerAlarmAlert();
      }
    }
  };

  const triggerAlarmAlert = () => {
    setSimulatedAlarmTriggered(true);
    startAlarmSound();
  };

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

  // Breathing Pacing States
  const [breathingProgram, setBreathingProgram] = useState('4-7-8');
  const [breathState, setBreathState] = useState('Tap Start');
  const [breathTimer, setBreathTimer] = useState(0);
  const [audioCueActive, setAudioCueActive] = useState(true);

  const breathInterval = useRef(null);
  const breathAudioCtxRef = useRef(null);
  const breathGainRef = useRef(null);
  const breathOscRef = useRef(null);

  const breathingProgramsList = {
    '4-7-8': { name: '4-7-8 Relaxing Breath', desc: 'Soothes parasympathetic activity.', inhale: 4, hold1: 7, exhale: 8, hold2: 0 },
    'box': { name: 'Box Breathing (4s)', desc: 'Clears focus and balances energy.', inhale: 4, hold1: 4, exhale: 4, hold2: 4 },
    'coherent': { name: 'Coherent Breathing (5s)', desc: 'Optimizes heart rate variability sync.', inhale: 5, hold1: 0, exhale: 5, hold2: 0 },
    'relax': { name: 'Sleep Pacing (4-6)', desc: 'Induces sleep via vagus activation.', inhale: 4, hold1: 0, exhale: 6, hold2: 0 }
  };

  const initBreathAudio = () => {
    if (!breathAudioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      breathAudioCtxRef.current = new AudioCtx();
      const gain = breathAudioCtxRef.current.createGain();
      gain.gain.setValueAtTime(0, breathAudioCtxRef.current.currentTime);
      gain.connect(breathAudioCtxRef.current.destination);
      breathGainRef.current = gain;

      const osc = breathAudioCtxRef.current.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(120, breathAudioCtxRef.current.currentTime);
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
      osc.frequency.exponentialRampToValueAtTime(170, now + duration);
      gain.linearRampToValueAtTime(0.25, now + duration);
    } else if (stage === 'Hold') {
      gain.setValueAtTime(0.25, now);
      osc.frequency.setValueAtTime(170, now);
    } else if (stage === 'Exhale') {
      osc.frequency.exponentialRampToValueAtTime(100, now + duration);
      gain.linearRampToValueAtTime(0.01, now + duration);
    } else {
      gain.linearRampToValueAtTime(0, now + 0.5);
    }
  };

  const stopBreathAudio = () => {
    if (breathAudioCtxRef.current) {
      try { if (breathOscRef.current) breathOscRef.current.stop(); } catch(e){}
      try { breathAudioCtxRef.current.close(); } catch(e){}
      breathAudioCtxRef.current = null;
      breathGainRef.current = null;
      breathOscRef.current = null;
    }
  };

  const startBreathing = () => {
    if (breathInterval.current) clearInterval(breathInterval.current);
    if (audioCueActive) initBreathAudio();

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

  // Circadian helpers
  const chronotypes = {
    Lion: { sleep: '9:00 PM', wake: '5:00 AM', desc: 'Peaks morning alert; melatonin rises early.' },
    Bear: { sleep: '11:00 PM', wake: '7:00 AM', desc: 'Solar cycle alignment. Balanced focus curves.' },
    Wolf: { sleep: '1:00 AM', wake: '9:00 AM', desc: 'Night owl productivity peaks late evening.' },
    Dolphin: { sleep: '12:00 AM', wake: '6:30 AM', desc: 'Light sleep cycles with active stress alert.' }
  };

  // Circadian dots
  const pct = currentHour / 24;
  const dotX = 10 + pct * 340;
  const dotY = 40 - 30 * Math.sin(pct * 2 * Math.PI);

  // Format tracking elapsed time
  const formatElapsed = (totalSecs) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs < 10 ? '0' : ''}${hrs}h ${mins < 10 ? '0' : ''}${mins}m ${secs < 10 ? '0' : ''}${secs}s`;
  };

  // Delete session from list
  const handleDeleteSession = (id) => {
    setSleepSessions(prev => prev.filter(s => s.id !== id));
  };

  return (
    <>
      {/* Dynamic starscape */}
      <div className="space-bg">
        <div className="stars"></div>
        <div className={`nebula-purple ${isTracking ? 'pulsing' : ''}`}></div>
        <div className="nebula-cyan"></div>
      </div>

      <div className="app-container">
        
        {/* Custom Premium Logo Header */}
        <header className="header" style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg width="34" height="34" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="45" stroke="url(#logo-grad)" strokeWidth="6" />
              <path d="M 50,20 A 30,30 0 1,0 80,50 A 30,30 0 1,1 50,20 Z" fill="url(#moon-grad)" />
              <defs>
                <linearGradient id="logo-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" />
                  <stop offset="100%" stopColor="var(--color-accent)" />
                </linearGradient>
                <linearGradient id="moon-grad" x1="0.3" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--color-accent)" />
                  <stop offset="100%" stopColor="var(--color-primary)" />
                </linearGradient>
              </defs>
            </svg>
            <div>
              <h1 style={{ margin: 0, lineHeight: 1.1 }}>DeepSleep</h1>
              <div className="subtitle">Professional Sleep OS</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--glass-bg)', padding: '6px 12px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
            <Smile size={14} style={{ color: 'var(--color-accent)' }} />
            <span style={{ fontSize: '11px', fontWeight: 600 }}>{chronotype} Pattern</span>
          </div>
        </header>

        {/* --- TABS RENDERING --- */}
        
        {/* 1. DASHBOARD TAB */}
        <div style={{ display: activeTab === 'dashboard' ? 'block' : 'none' }}>
          <div>
            {/* Circadian rhythm */}
            <div className="card glow-accent">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Compass size={18} style={{ color: 'var(--color-accent)' }} />
                  Circadian Status Engine
                </h2>
                <select 
                  value={chronotype} 
                  onChange={(e) => setChronotype(e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--glass-border)', padding: '4px 8px', borderRadius: '8px', color: '#fff', outline: 'none', fontSize: '11px' }}
                >
                  <option value="Bear">Bear Cycle</option>
                  <option value="Lion">Lion Cycle</option>
                  <option value="Wolf">Wolf Cycle</option>
                  <option value="Dolphin">Dolphin Cycle</option>
                </select>
              </div>

              <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
                {chronotypes[chronotype].desc} Recommended sleep hours: 8.0.
              </p>

              {/* Simple Circadian Wave SVG */}
              <div style={{ width: '100%', height: '100px', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '10px 5px', position: 'relative' }}>
                <svg width="100%" height="80" viewBox="0 0 360 80">
                  <path 
                    d="M 10,40 Q 90,0 180,40 T 350,40" 
                    fill="none" 
                    stroke="var(--color-accent)" 
                    strokeWidth="2.5" 
                  />
                  <circle cx={dotX} cy={dotY} r="6" fill="#fff" stroke="var(--color-primary)" strokeWidth="3" />
                </svg>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                  <span>Morning Focus</span>
                  <span>Midday Recharge</span>
                  <span>Melatonin Wind-down</span>
                </div>
              </div>
            </div>

            {/* Smart Alarm Quick Setup Card */}
            <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 600 }}>Smart Alarm Sleep Phase</h3>
                <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Wakes you up gently in your light sleep window</p>
              </div>
              <button 
                onClick={() => setActiveTab('alarm')}
                className="btn-secondary" 
                style={{ padding: '8px 12px', fontSize: '12px' }}
              >
                Configure
              </button>
            </div>
            
            <AISleepCoach />
          </div>
        </div>

        {/* 2. TRACK SLEEP TAB */}
        <div style={{ display: activeTab === 'tracker' ? 'block' : 'none' }}>
          <div>
            {!isTracking ? (
              <div className="card glow-primary" style={{ textAlign: 'center', padding: '40px 20px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Active Sleep Monitor</h2>
                <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '30px', maxWidth: '300px', margin: '0 auto 30px auto' }}>
                  Place your phone on the bedside table. Sleep OS will monitor your motion levels and ambient snoring cycles to compute sleep stages.
                </p>

                {/* Session Mode Selector */}
                <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '10px 14px', borderRadius: '12px', margin: '0 auto 20px auto', maxWidth: '320px', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>Tracking Mode:</span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={isNapMode}
                      onChange={(e) => setIsNapMode(e.target.checked)}
                      style={{ cursor: 'pointer', width: '16px', height: '16px', accentColor: 'var(--color-primary)' }}
                    />
                    <span style={{ fontSize: '12px', color: isNapMode ? 'var(--color-accent)' : '#fff' }}>
                      {isNapMode ? "Daytime Nap" : "Night Sleep"}
                    </span>
                  </label>
                </div>

                {/* Info panels */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--glass-border)', margin: '0 auto 20px auto', maxWidth: '320px', textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                    <CheckCircle size={16} style={{ color: 'var(--color-accent)' }} />
                    <span>Microphone analysis active</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                    <CheckCircle size={16} style={{ color: 'var(--color-accent)' }} />
                    <span>Accelerometer motion tracking active</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                    <CheckCircle size={16} style={{ color: 'var(--color-accent)' }} />
                    <span>Smart Alarm phase trigger integrated</span>
                  </div>
                </div>

                <button 
                  className="btn-primary" 
                  onClick={startTracking} 
                  style={{
                    width: '180px', height: '180px', borderRadius: '50%', margin: '0 auto', fontSize: '18px', fontWeight: 'bold',
                    boxShadow: '0 0 30px var(--color-primary)'
                  }}
                >
                  <Moon size={28} />
                  Start Tracking
                </button>
              </div>
            ) : (
              <div className="card glow-accent" style={{ textAlign: 'center', padding: '50px 20px', background: 'rgba(5, 7, 20, 0.95)' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-accent)', animation: 'pulse 2s infinite' }}>Tracking Sleep</h2>
                <div style={{ fontSize: '32px', fontWeight: 700, fontFamily: 'monospace', margin: '20px 0' }}>
                  {formatElapsed(elapsedSeconds)}
                </div>

                {/* Sensor indicators */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', margin: '30px 0' }}>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                    <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>EST. SLEEP STAGE</span>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: '#fff', marginTop: '4px' }}>{currentStage}</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                    <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>SOUND LEVEL / MOTION</span>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: '#fff', marginTop: '4px' }}>{currentDb} dB / {motionVariance}</div>
                  </div>
                </div>

                <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '30px' }}>
                  Leave screen facing down. Alarm triggers automatically.
                </p>

                <button 
                  className="btn-secondary" 
                  onClick={stopTracking}
                  style={{ background: '#ef4444', borderColor: '#ef4444', color: '#fff', margin: '0 auto' }}
                >
                  Stop and Wake Up
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3. ANALYTICS / REPORTS TAB */}
        <div style={{ display: activeTab === 'analytics' ? 'block' : 'none' }}>
          <SleepAnalytics 
            sessions={sleepSessions} 
            onDeleteSession={handleDeleteSession} 
            onViewSession={setSelectedSessionReport} 
          />
        </div>

        {/* 4. BREATHING TAB */}
        <div style={{ display: activeTab === 'breathing' ? 'block' : 'none' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '6px' }}>Breathing & Relaxation Guide</h2>
            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '24px' }}>
              Stabilize autonomic nervous activities with paced breathing patterns
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px', textAlign: 'left' }}>
              <label style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Choose Breathing Program:</label>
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
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
              <button 
                onClick={() => setAudioCueActive(!audioCueActive)}
                style={{ background: 'none', border: 'none', color: audioCueActive ? 'var(--color-accent)' : 'var(--color-text-muted)', fontSize: '12px', cursor: 'pointer' }}
              >
                {audioCueActive ? "Sound Cues Enabled" : "Sound Cues Muted"}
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

        {/* 5. SMART ALARM TAB */}
        <div style={{ display: activeTab === 'alarm' ? 'block' : 'none' }}>
          <div>
            <div className="card">
              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Smart Alarm Window</h2>
              
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '10px', border: '1px solid var(--glass-border)', marginBottom: '18px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={alarmDemoMode}
                    onChange={(e) => setAlarmDemoMode(e.target.checked)}
                    style={{ width: '16px', height: '16px', accentColor: 'var(--color-accent)' }}
                  />
                  <div style={{ fontSize: '12px', textAlign: 'left' }}>
                    <strong>Demo Trigger Mode (30s tracking limit)</strong>
                    <div style={{ color: 'var(--color-text-muted)', fontSize: '10px' }}>Alarm sounds in 30 seconds of active sleep monitoring to verify chimes</div>
                  </div>
                </label>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '6px' }}>Alarm Target Time</label>
                  <input 
                    type="time" 
                    value={alarmTime}
                    onChange={(e) => setAlarmTime(e.target.value)}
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
                    Wakes you gently inside light sleep phase between {parseInt(alarmTime.split(':')[0]) - 1}:30 and {alarmTime}.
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
          </div>
        </div>

        {/* 6. AI COACH CHAT TAB */}
        <div style={{ display: activeTab === 'coach' ? 'block' : 'none' }}>
          <AISleepCoach />
        </div>

        {/* --- BOTTOM NAVIGATION BAR --- */}
        <nav className="navbar">
          <button className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <Compass />
            Dashboard
          </button>
          <button className={`nav-item ${activeTab === 'tracker' ? 'active' : ''}`} onClick={() => setActiveTab('tracker')}>
            <Moon />
            Sleep Monitor
          </button>
          <button className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveTab('analytics')}>
            <TrendingUp />
            Trends
          </button>
          <button className={`nav-item ${activeTab === 'breathing' ? 'active' : ''}`} onClick={() => setActiveTab('breathing')}>
            <Wind />
            Breathe
          </button>
          <button className={`nav-item ${activeTab === 'alarm' ? 'active' : ''}`} onClick={() => setActiveTab('alarm')}>
            <Bell />
            Alarm
          </button>
          <button className={`nav-item ${activeTab === 'coach' ? 'active' : ''}`} onClick={() => setActiveTab('coach')}>
            <Sparkles />
            Coach
          </button>
        </nav>

        {/* Detailed Sleep Report Overlay Modal */}
        {selectedSessionReport && (
          <SleepSessionReport 
            session={selectedSessionReport} 
            onClose={() => setSelectedSessionReport(null)} 
          />
        )}
      </div>
    </>
  );
}
