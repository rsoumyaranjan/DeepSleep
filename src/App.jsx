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
  CheckCircle,
  User,
  Settings,
  Download,
  Upload,
  CheckSquare,
  Square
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
        { id: '1', date: 'Jul 4', duration: 7.2, quality: 78, efficiency: 85, deepPct: 25, remPct: 20, lightPct: 45, awakePct: 10, snoreCount: 12, movementCount: 18, timeline: [], type: 'Night Sleep', confidence: 90 },
        { id: '2', date: 'Jul 5', duration: 6.5, quality: 65, efficiency: 78, deepPct: 20, remPct: 15, lightPct: 50, awakePct: 15, snoreCount: 22, movementCount: 28, timeline: [], type: 'Night Sleep', confidence: 88 },
        { id: '3', date: 'Jul 6', duration: 8.0, quality: 88, efficiency: 92, deepPct: 30, remPct: 25, lightPct: 35, awakePct: 10, snoreCount: 5,  movementCount: 12, timeline: [], type: 'Night Sleep', confidence: 95 },
        { id: '4', date: 'Jul 7', duration: 7.5, quality: 80, efficiency: 86, deepPct: 26, remPct: 22, lightPct: 42, awakePct: 10, snoreCount: 8,  movementCount: 15, timeline: [], type: 'Night Sleep', confidence: 85 },
        { id: '5', date: 'Jul 8', duration: 6.0, quality: 58, efficiency: 70, deepPct: 15, remPct: 15, lightPct: 55, awakePct: 15, snoreCount: 30, movementCount: 35, timeline: [], type: 'Night Sleep', confidence: 75 },
        { id: '6', date: 'Jul 9', duration: 8.5, quality: 92, efficiency: 95, deepPct: 35, remPct: 20, lightPct: 40, awakePct: 5,  snoreCount: 3,  movementCount: 8,  timeline: [], type: 'Night Sleep', confidence: 92 },
      ];
    } catch (e) {
      console.warn("Corrupted sleep session logs. Resetting history database.", e);
      return [];
    }
  });

  // User Profile & Sleep Goals states
  const [userAge, setUserAge] = useState(() => parseInt(localStorage.getItem('user_age')) || 25);
  const [sleepGoalEnabled, setSleepGoalEnabled] = useState(() => localStorage.getItem('sleep_goal_enabled') !== 'false');
  const [customSleepGoal, setCustomSleepGoal] = useState(() => localStorage.getItem('custom_sleep_goal') || '08h 00m');
  const [activeDays, setActiveDays] = useState(() => {
    const saved = localStorage.getItem('active_days');
    return saved ? JSON.parse(saved) : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  });

  // Reminders states
  const [bedtimeTime, setBedtimeTime] = useState(() => localStorage.getItem('bedtime_time') || '23:00');
  const [reminderOption, setReminderOption] = useState(() => localStorage.getItem('reminder_option') || '30m before');

  // Dynamic bedtime missed nudges states
  const [nudgesEnabled, setNudgesEnabled] = useState(true);
  const [phoneCharging, setPhoneCharging] = useState(false);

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

  // Track battery state for smart sleep detection
  useEffect(() => {
    if (navigator.getBattery) {
      navigator.getBattery().then(battery => {
        setPhoneCharging(battery.charging);
        battery.addEventListener('chargingchange', () => {
          setPhoneCharging(battery.charging);
        });
      });
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setCurrentHour(d.getHours() + d.getMinutes() / 60);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Sync settings with localStorage
  useEffect(() => {
    localStorage.setItem('sleep_sessions', JSON.stringify(sleepSessions));
  }, [sleepSessions]);

  useEffect(() => {
    localStorage.setItem('user_age', userAge.toString());
  }, [userAge]);

  useEffect(() => {
    localStorage.setItem('sleep_goal_enabled', sleepGoalEnabled.toString());
  }, [sleepGoalEnabled]);

  useEffect(() => {
    localStorage.setItem('custom_sleep_goal', customSleepGoal);
  }, [customSleepGoal]);

  useEffect(() => {
    localStorage.setItem('active_days', JSON.stringify(activeDays));
  }, [activeDays]);

  useEffect(() => {
    localStorage.setItem('bedtime_time', bedtimeTime);
  }, [bedtimeTime]);

  useEffect(() => {
    localStorage.setItem('reminder_option', reminderOption);
  }, [reminderOption]);

  // Accelerometer motion listener
  const handleDeviceMotion = (e) => {
    if (!detectorRef.current) return;
    const accel = e.accelerationIncludingGravity || e.acceleration || { x: 0, y: 0, z: 0 };
    detectorRef.current.addMotionSample(accel.x || 0, accel.y || 0, accel.z || 0);
  };

  const startTracking = async () => {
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

      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        const res = await DeviceMotionEvent.requestPermission();
        if (res === 'granted') {
          window.addEventListener('devicemotion', handleDeviceMotion);
        }
      } else {
        window.addEventListener('devicemotion', handleDeviceMotion);
      }

      detectorRef.current = new SleepDetector(isNapMode);
      detectorRef.current.start();

      setIsTracking(true);
      setElapsedSeconds(0);
      setCurrentStage('Awake');

      trackerIntervalRef.current = setInterval(() => {
        setElapsedSeconds(prev => {
          const nextSecs = prev + 1;
          const mins = nextSecs / 60;
          
          if (nextSecs % 10 === 0 && detectorRef.current) {
            const { stage, confidence } = detectorRef.current.estimateSleepStage(mins);
            setCurrentStage(stage);
            detectorRef.current.timeline.push({
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              stage,
              confidence
            });
            
            if (isAlarmActive) {
              checkSmartAlarmTrigger(mins, stage);
            }
          }
          return nextSecs;
        });
      }, 1000);

      audioIntervalRef.current = setInterval(() => {
        if (!analyser) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        const db = Math.round((avg / 255) * 50); 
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
    clearInterval(trackerIntervalRef.current);
    clearInterval(audioIntervalRef.current);
    window.removeEventListener('devicemotion', handleDeviceMotion);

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
        setSelectedSessionReport(summary); 
        setActiveTab('analytics'); 
      } catch (err) {
        console.warn(err);
        alert(err.message || "Failed to save sleep session.");
      }
    }

    setIsTracking(false);
  };

  const checkSmartAlarmTrigger = (elapsedMins, currentEstStage) => {
    if (alarmDemoMode) {
      if (elapsedSeconds >= 30) {
        triggerAlarmAlert();
      }
    } else {
      const now = new Date();
      const alarmHour = parseInt(alarmTime.split(':')[0]);
      const alarmMin = parseInt(alarmTime.split(':')[1]);
      
      const alarmDate = new Date();
      alarmDate.setHours(alarmHour, alarmMin, 0, 0);

      const diffMs = alarmDate - now;
      const diffMins = diffMs / 60000;

      if (diffMins > 0 && diffMins <= alarmWindow && (currentEstStage === 'Light' || currentEstStage === 'Awake')) {
        triggerAlarmAlert();
      } else if (diffMins <= 0) {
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

  // Breathing Guide Loop
  const [breathingProgram, setBreathingProgram] = useState('4-7-8');
  const [breathState, setBreathState] = useState('Tap Start');
  const [breathTimer, setBreathTimer] = useState(0);

  const breathInterval = useRef(null);
  const breathAudioCtxRef = useRef(null);
  const breathGainRef = useRef(null);
  const breathOscRef = useRef(null);

  const breathingProgramsList = {
    '4-7-8': { name: '4-7-8 Relaxing', desc: 'Promotes deep parasympathetic calm.', inhale: 4, hold1: 7, exhale: 8, hold2: 0 },
    'box': { name: 'Box Pacing (4s)', desc: 'Clears cognitive stress and focus.', inhale: 4, hold1: 4, exhale: 4, hold2: 4 },
    'coherent': { name: 'Coherent (5s)', desc: 'Maximizes heart rate variability.', inhale: 5, hold1: 0, exhale: 5, hold2: 0 },
    'relax': { name: 'Sleep Pacing (4-6)', desc: 'Vagus nerve stimulation breathing.', inhale: 4, hold1: 0, exhale: 6, hold2: 0 }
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

  // Chronotype circadian settings
  const chronotypes = {
    Lion: { sleep: '9:00 PM', wake: '5:00 AM', desc: 'Early bird. Peaks early morning alert.' },
    Bear: { sleep: '11:00 PM', wake: '7:00 AM', desc: 'Solar cycle alignment. Balanced alertness curves.' },
    Wolf: { sleep: '1:00 AM', wake: '9:00 AM', desc: 'Night owl productivity peaks late evening.' },
    Dolphin: { sleep: '12:00 AM', wake: '6:30 AM', desc: 'Light sleep cycle with active stress alert.' }
  };

  const pct = currentHour / 24;
  const dotX = 10 + pct * 340;
  const dotY = 40 - 30 * Math.sin(pct * 2 * Math.PI);

  const formatElapsed = (totalSecs) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs < 10 ? '0' : ''}${hrs}h ${mins < 10 ? '0' : ''}${mins}m ${secs < 10 ? '0' : ''}${secs}s`;
  };

  const handleDeleteSession = (id) => {
    setSleepSessions(prev => prev.filter(s => s.id !== id));
  };

  // Age based sleep recommendations
  const getRecommendedSleepGoal = () => {
    if (userAge < 13) return '09h 30m';
    if (userAge >= 13 && userAge <= 18) return '08h 30m';
    if (userAge >= 19 && userAge <= 64) return '08h 00m';
    return '07h 30m';
  };

  const recommendedGoal = getRecommendedSleepGoal();

  // Dynamic Bedtime Reminder display time calculator
  const getReminderDisplayTime = () => {
    if (reminderOption === 'none') return 'Disabled';
    const bedtimeHour = parseInt(bedtimeTime.split(':')[0]);
    const bedtimeMin = parseInt(bedtimeTime.split(':')[1]);

    let offsetMins = 0;
    if (reminderOption === '15m before') offsetMins = 15;
    if (reminderOption === '30m before') offsetMins = 30;
    if (reminderOption === '45m before') offsetMins = 45;
    if (reminderOption === '1h before') offsetMins = 60;

    let targetTotalMins = (bedtimeHour * 60 + bedtimeMin) - offsetMins;
    if (targetTotalMins < 0) targetTotalMins += 24 * 60;

    const targetHr = Math.floor(targetTotalMins / 60);
    const targetMin = targetTotalMins % 60;

    const ampm = targetHr >= 12 ? 'PM' : 'AM';
    const displayHr = targetHr % 12 || 12;
    return `${displayHr}:${targetMin < 10 ? '0' : ''}${targetMin} ${ampm}`;
  };

  // Smart sleep detection (Bedtime missed nudges calculations)
  const isBedtimeMissed = () => {
    if (!sleepGoalEnabled) return false;
    const now = new Date();
    
    // Check if today is one of the user's active days
    const currentDay = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()];
    if (!activeDays.includes(currentDay)) return false;

    const bedtimeHour = parseInt(bedtimeTime.split(':')[0]);
    const bedtimeMin = parseInt(bedtimeTime.split(':')[1]);

    const bedtimeDate = new Date();
    bedtimeDate.setHours(bedtimeHour, bedtimeMin, 0, 0);

    const diff = (now - bedtimeDate) / 60000; // minutes past bedtime
    return diff >= 15 && diff < 120; // past bedtime by 15 mins to 2 hours (while they are still awake)
  };

  const getSmartSleepConfidence = () => {
    let confidence = 30; // base
    if (phoneCharging) confidence += 30; // Charging implies bedtime/bedside placement
    if (document.hidden) confidence += 20; // Screen locked/dimmed
    return confidence;
  };

  const smartSleepConfidence = getSmartSleepConfidence();
  const bedtimeMissedAlert = isBedtimeMissed();

  // Profile aggregates computations
  const totalNights = sleepSessions.length;
  const avgQuality = totalNights 
    ? Math.round(sleepSessions.reduce((a, b) => a + (b.quality || 0), 0) / totalNights) 
    : 0;
  const avgDuration = totalNights 
    ? (sleepSessions.reduce((a, b) => a + (b.duration || 0), 0) / totalNights).toFixed(1) 
    : '0.0';
  const avgConsistency = totalNights 
    ? Math.round(sleepSessions.reduce((a, b) => a + (b.consistency || 80), 0) / totalNights) 
    : 0;

  // Cloud/Local JSON backup and recovery handlers
  const handleExportData = () => {
    const backupObj = {
      sleepSessions,
      deepsleep_chat_history: localStorage.getItem('deepsleep_chat_history') || '[]'
    };
    const dataStr = JSON.stringify(backupObj);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deepsleep_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (Array.isArray(data.sleepSessions)) {
          setSleepSessions(data.sleepSessions);
          localStorage.setItem('sleep_sessions', JSON.stringify(data.sleepSessions));
          if (data.deepsleep_chat_history) {
            localStorage.setItem('deepsleep_chat_history', data.deepsleep_chat_history);
          }
          alert("Backup data restored successfully!");
          window.location.reload();
        } else {
          alert("Invalid backup file: Missing sessions array.");
        }
      } catch (err) {
        alert("Failed to restore data: Corrupted JSON structure.");
      }
    };
    reader.readAsText(file);
  };

  // Toggle active days selection
  const handleToggleDay = (day) => {
    if (activeDays.includes(day)) {
      if (activeDays.length > 1) {
        setActiveDays(prev => prev.filter(d => d !== day));
      }
    } else {
      setActiveDays(prev => [...prev, day]);
    }
  };

  // Fetch AI summary details for Dashboard panel
  const getCoachDashboardInsight = () => {
    try {
      const history = JSON.parse(localStorage.getItem('deepsleep_chat_history')) || [];
      const aiMsgs = history.filter(m => m.role === 'ai');
      if (aiMsgs.length > 0) {
        return aiMsgs[aiMsgs.length - 1].text.slice(0, 140) + '...';
      }
    } catch(e){}
    return "Ensure you sleep in a cool, dark room, avoid blue light 1 hour before bedtime, and use our Theta soundscapes to calm brain activity.";
  };

  const latestCoachInsight = getCoachDashboardInsight();

  return (
    <>
      {/* Background space elements */}
      <div className="space-bg">
        <div className="stars"></div>
        <div className={`nebula-purple ${isTracking ? 'pulsing' : ''}`}></div>
        <div className="nebula-cyan"></div>
      </div>

      <div className="app-container">
        
        {/* Page Header */}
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
              <div className="subtitle">AI Sleep OS</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--glass-bg)', padding: '6px 12px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
            <Smile size={14} style={{ color: 'var(--color-accent)' }} />
            <span style={{ fontSize: '11px', fontWeight: 600 }}>{chronotype} Pattern</span>
          </div>
        </header>

        {/* --- TABS LAYOUT RENDERING --- */}
        
        {/* 1. DASHBOARD TAB */}
        <div style={{ display: activeTab === 'dashboard' ? 'block' : 'none' }}>
          <div>
            {/* Missed Bedtime Nudge Alert */}
            {bedtimeMissedAlert && nudgesEnabled && (
              <div className="card glow-accent" style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239,68,68,0.45)', display: 'flex', gap: '12px', padding: '16px' }}>
                <AlertCircle size={22} style={{ color: '#ef4444', flexShrink: 0 }} />
                <div style={{ textAlign: 'left' }}>
                  <strong style={{ fontSize: '13px', color: '#fca5a5', display: 'block' }}>Missed Bedtime Nudge</strong>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                    It is past your bedtime ({bedtimeTime}). Go to the "Sleep Monitor" tab to start your tracking session.
                  </span>
                </div>
              </div>
            )}

            {/* Smart Sleep Detection Diagnostics */}
            {sleepGoalEnabled && (
              <div className="card" style={{ background: 'rgba(255,255,255,0.02)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Zap size={16} style={{ color: 'var(--color-accent)' }} />
                  <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Bedside Sleep-Start Likelihood:</span>
                </div>
                <strong style={{ fontSize: '12px', color: 'var(--color-accent)' }}>
                  {smartSleepConfidence}% ({phoneCharging ? 'Charging' : 'Unplugged'})
                </strong>
              </div>
            )}

            {/* Circadian waves */}
            <div className="card glow-accent">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Compass size={18} style={{ color: 'var(--color-accent)' }} />
                  Circadian Rhythm Wave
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
              <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
                {chronotypes[chronotype].desc} Recommended target: {customSleepGoal}.
              </p>
              <div style={{ width: '100%', height: '100px', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '10px 5px', position: 'relative' }}>
                <svg width="100%" height="80" viewBox="0 0 360 80">
                  <path d="M 10,40 Q 90,0 180,40 T 350,40" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" />
                  <circle cx={dotX} cy={dotY} r="6" fill="#fff" stroke="var(--color-primary)" strokeWidth="3" />
                </svg>
              </div>
            </div>

            {/* Cleaned AI Coach Summary Widget */}
            <div className="card glow-primary" style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <Sparkles size={18} style={{ color: 'var(--color-primary)' }} />
                <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0 }}>Latest AI Coach Insight</h3>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--color-text-main)', fontStyle: 'italic', marginBottom: '14px', lineHeight: '1.4' }}>
                "{latestCoachInsight}"
              </p>
              <button 
                onClick={() => setActiveTab('coach')}
                className="btn-secondary"
                style={{ width: '100%', padding: '8px 12px', fontSize: '11px', display: 'flex', justifyContent: 'center' }}
              >
                Open Full Coach Chat
              </button>
            </div>
          </div>
        </div>

        {/* 2. SLEEP MONITOR / TRACKER TAB */}
        <div style={{ display: activeTab === 'tracker' ? 'block' : 'none' }}>
          <div>
            {!isTracking ? (
              <div className="card glow-primary" style={{ textAlign: 'center', padding: '40px 20px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Active Sleep Monitor</h2>
                <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '24px', maxWidth: '300px', margin: '0 auto 24px auto' }}>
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
                    width: '170px', height: '170px', borderRadius: '50%', margin: '0 auto', fontSize: '17px', fontWeight: 'bold',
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

        {/* 3. TRENDS / ANALYTICS TAB */}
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

        {/* 7. PROFILE & SETTINGS TAB */}
        <div style={{ display: activeTab === 'profile' ? 'block' : 'none' }}>
          <div>
            {/* User Statistics Overview */}
            <div className="card glow-primary" style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <div style={{ background: 'var(--color-primary)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justify: 'center' }}>
                  <User size={20} style={{ color: '#fff' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>Sleep Performance Report</h3>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Real-time statistics pipeline</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                  <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block' }}>NIGHTS TRACKED</span>
                  <strong style={{ fontSize: '16px' }}>{totalNights} nights</strong>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                  <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block' }}>AVG QUALITY</span>
                  <strong style={{ fontSize: '16px', color: 'var(--color-accent)' }}>{avgQuality}%</strong>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                  <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block' }}>AVG DURATION</span>
                  <strong style={{ fontSize: '16px' }}>{avgDuration}h</strong>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                  <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block' }}>CONSISTENCY</span>
                  <strong style={{ fontSize: '16px', color: 'var(--color-primary)' }}>{avgConsistency}%</strong>
                </div>
              </div>

              {/* Data Backup & Restore */}
              <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--glass-border)', paddingTop: '14px' }}>
                <button onClick={handleExportData} className="btn-secondary" style={{ flexGrow: 1, padding: '8px 10px', fontSize: '11px', gap: '4px' }}>
                  <Download size={14} /> Export Backup
                </button>
                <label className="btn-secondary" style={{ flexGrow: 1, padding: '8px 10px', fontSize: '11px', gap: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Upload size={14} /> Restore Backup
                  <input type="file" accept=".json" onChange={handleImportData} style={{ display: 'none' }} />
                </label>
              </div>
            </div>

            {/* Core Settings Configurator */}
            <div className="card" style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
                <Settings size={18} style={{ color: 'var(--color-accent)' }} />
                <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0 }}>Configure Sleep Goal</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Age Input */}
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>User Age (determines suggested goals)</label>
                  <input 
                    type="number" 
                    value={userAge}
                    onChange={(e) => setUserAge(parseInt(e.target.value) || 0)}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '8px 12px', borderRadius: '8px', color: '#fff', outline: 'none', fontSize: '13px' }}
                  />
                </div>

                {/* Enable Goal toggle */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px' }}>Enable Age-based Sleep Goal</span>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={sleepGoalEnabled}
                      onChange={(e) => setSleepGoalEnabled(e.target.checked)}
                      style={{ cursor: 'pointer', width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                    />
                  </label>
                </div>

                {sleepGoalEnabled && (
                  <>
                    {/* Suggested target information */}
                    <div style={{ background: 'rgba(0, 240, 255, 0.05)', padding: '10px 12px', borderRadius: '6px', borderLeft: '3px solid var(--color-accent)', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      Scientifically recommended duration for your age group: <strong>{recommendedGoal}</strong>
                    </div>

                    {/* Target sleep duration dropdown - Clock Style interval picker representation */}
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Manual Target Duration</label>
                      <select 
                        value={customSleepGoal}
                        onChange={(e) => setCustomSleepGoal(e.target.value)}
                        style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '8px 10px', borderRadius: '8px', color: '#fff', outline: 'none', fontSize: '13px' }}
                      >
                        {Array.from({ length: 25 }, (_, i) => {
                          const h = Math.floor(5 + i * 0.25);
                          const m = (i * 15) % 60;
                          const label = `${h < 10 ? '0' : ''}${h}h ${m < 10 ? '0' : ''}${m}m`;
                          return <option key={label} value={label}>{label}</option>;
                        })}
                      </select>
                    </div>

                    {/* Days Active configuration */}
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '6px' }}>Goal Active Days</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => {
                          const isActive = activeDays.includes(day);
                          return (
                            <button
                              key={day}
                              onClick={() => handleToggleDay(day)}
                              style={{
                                background: isActive ? 'var(--color-primary)' : 'rgba(255,255,255,0.03)',
                                border: '1px solid var(--glass-border)',
                                color: '#fff',
                                padding: '6px 10px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                fontWeight: isActive ? 'bold' : 'normal'
                              }}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Bedtime Reminders configuration card */}
            <div className="card" style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
                <Bell size={18} style={{ color: 'var(--color-accent)' }} />
                <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0 }}>Bedtime Reminders</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Bedtime Schedule</label>
                  <input 
                    type="time" 
                    value={bedtimeTime}
                    onChange={(e) => setBedtimeTime(e.target.value)}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '8px 12px', borderRadius: '8px', color: '#fff', outline: 'none', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Reminder Offset</label>
                  <select
                    value={reminderOption}
                    onChange={(e) => setReminderOption(e.target.value)}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', padding: '8px 10px', borderRadius: '8px', color: '#fff', outline: 'none', fontSize: '13px' }}
                  >
                    <option value="none">No Reminder</option>
                    <option value="at bedtime">At Bedtime</option>
                    <option value="15m before">15 minutes before</option>
                    <option value="30m before">30 minutes before</option>
                    <option value="45m before">45 minutes before</option>
                    <option value="1h before">1 hour before</option>
                  </select>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px' }}>Enable Missed Bedtime Nudges</span>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={nudgesEnabled}
                      onChange={(e) => setNudgesEnabled(e.target.checked)}
                      style={{ cursor: 'pointer', width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                    />
                  </label>
                </div>

                <div style={{ background: 'rgba(138, 43, 226, 0.05)', padding: '10px 12px', borderRadius: '6px', borderLeft: '3px solid var(--color-primary)', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                  Active notification scheduled at: <strong>{getReminderDisplayTime()}</strong>
                </div>
              </div>
            </div>
          </div>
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
          <button className={`nav-item ${activeTab === 'coach' ? 'active' : ''}`} onClick={() => setActiveTab('coach')}>
            <Sparkles />
            Coach
          </button>
          <button className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
            <User />
            Profile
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
