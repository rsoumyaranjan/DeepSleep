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
  BatteryCharging 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar 
} from 'recharts';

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

  // Smart Alarm state
  const [alarmTime, setAlarmTime] = useState('07:00');
  const [alarmWindow, setAlarmWindow] = useState(30); // 30 min light sleep window
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [simulatedAlarmTriggered, setSimulatedAlarmTriggered] = useState(false);

  // Breathing tool state
  const [breathState, setBreathState] = useState('Tap Start'); // Inhale, Hold, Exhale, Tap Start
  const [breathTimer, setBreathTimer] = useState(0);
  const breathInterval = useRef(null);

  // Save logs
  useEffect(() => {
    localStorage.setItem('sleep_logs', JSON.stringify(sleepLogs));
  }, [sleepLogs]);

  // Calculate stats based on logs
  const calculateFatigue = () => {
    if (sleepLogs.length === 0) return 50;
    const recent = sleepLogs[sleepLogs.length - 1];
    let score = 100;
    
    // Deduct for low sleep duration (optimum 8 hrs)
    const durationDebt = Math.max(0, 8 - recent.duration);
    score -= durationDebt * 12;

    // Deduct for bad sleep quality
    score -= (100 - recent.quality) * 0.4;

    // Deduct for caffeine and alcohol
    score -= recent.caffeine * 5;
    score -= recent.alcohol * 8;

    // Deduct for stress
    if (recent.stress === 'High') score -= 15;
    if (recent.stress === 'Medium') score -= 7;

    // Add back for exercise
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

  const fatigueScore = calculateFatigue();
  const recoveryScore = calculateRecovery();

  const handleAddLog = (e) => {
    e.preventDefault();
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const nextDay = days[sleepLogs.length % 7];
    const newLog = {
      date: nextDay,
      ...logForm,
      duration: parseFloat(logForm.duration),
      quality: parseInt(logForm.quality),
      caffeine: parseInt(logForm.caffeine),
      alcohol: parseInt(logForm.alcohol)
    };
    setSleepLogs([...sleepLogs, newLog]);
    alert("Sleep Log Added Successfully!");
  };

  // Breathing coach loop
  const startBreathing = () => {
    if (breathInterval.current) clearInterval(breathInterval.current);
    let stage = 'inhale';
    let count = 4;
    setBreathState('Inhale');
    setBreathTimer(4);

    breathInterval.current = setInterval(() => {
      count--;
      setBreathTimer(count);

      if (count <= 0) {
        if (stage === 'inhale') {
          stage = 'hold';
          count = 7;
          setBreathState('Hold');
        } else if (stage === 'hold') {
          stage = 'exhale';
          count = 8;
          setBreathState('Exhale');
        } else {
          stage = 'inhale';
          count = 4;
          setBreathState('Inhale');
        }
        setBreathTimer(count);
      }
    }, 1000);
  };

  const stopBreathing = () => {
    if (breathInterval.current) {
      clearInterval(breathInterval.current);
    }
    setBreathState('Tap Start');
    setBreathTimer(0);
  };

  // Chronotype sleep profiles
  const chronotypes = {
    Lion: { sleep: '9:00 PM', wake: '5:00 AM', peak: '8:00 AM', desc: 'Early bird, high morning productivity.' },
    Bear: { sleep: '11:00 PM', wake: '7:00 AM', peak: '10:00 AM', desc: 'Aligned with natural solar cycles.' },
    Wolf: { sleep: '1:00 AM', wake: '9:00 AM', peak: '2:00 PM', desc: 'Night owl, peak creativity late in day.' },
    Dolphin: { sleep: '12:00 AM', wake: '6:30 AM', peak: '11:00 AM', desc: 'Light sleeper, prone to morning anxiety.' }
  };

  // Simulated Alarm trigger
  useEffect(() => {
    let timer;
    if (isAlarmActive) {
      timer = setTimeout(() => {
        setSimulatedAlarmTriggered(true);
      }, 5000); // Simulate smart alarm waking after 5 seconds
    }
    return () => clearTimeout(timer);
  }, [isAlarmActive]);

  return (
    <div className="space-bg">
      <div className="stars"></div>
      <div className="nebula-purple"></div>
      <div className="nebula-cyan"></div>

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

        {/* --- MAIN PAGE TABS --- */}
        {activeTab === 'dashboard' && (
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

            {/* Circadian Rhythm Curve Engine */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Circadian Rhythm Engine</h2>
                <select 
                  value={chronotype} 
                  onChange={(e) => setChronotype(e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--glass-border)', padding: '4px 8px', borderRadius: '8px', color: '#fff', outline: 'none' }}
                >
                  <option value="Bear">Bear</option>
                  <option value="Lion">Lion</option>
                  <option value="Wolf">Wolf</option>
                  <option value="Dolphin">Dolphin</option>
                </select>
              </div>

              <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
                {chronotypes[chronotype].desc} Sleep recommended at <strong>{chronotypes[chronotype].sleep}</strong>, wake at <strong>{chronotypes[chronotype].wake}</strong>.
              </p>

              {/* Simple Circadian Curve SVG */}
              <div style={{ width: '100%', height: '100px', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '10px 5px', position: 'relative' }}>
                <svg width="100%" height="80">
                  <path 
                    d="M 10,40 Q 90,0 180,40 T 350,40" 
                    fill="none" 
                    stroke="var(--color-accent)" 
                    strokeWidth="2.5" 
                  />
                  <circle cx="180" cy="40" r="6" fill="#fff" stroke="var(--color-primary)" strokeWidth="3" />
                </svg>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                  <span>Morning Peak</span>
                  <span>Ideal Nap Window</span>
                  <span>Wind-Down (Melatonin)</span>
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
        )}

        {activeTab === 'tracker' && (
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
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>Add Log Entry</button>
            </form>

            {/* Charts Panel */}
            <div className="card">
              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Sleep Quality Trends</h2>
              <div style={{ width: '100%', height: '180px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sleepLogs}>
                    <defs>
                      <linearGradient id="colorQuality" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#0a0b16', border: '1px solid var(--glass-border)' }} />
                    <Area type="monotone" dataKey="quality" stroke="var(--color-accent)" fillOpacity={1} fill="url(#colorQuality)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Duration vs Caffeine Intake</h2>
              <div style={{ width: '100%', height: '180px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sleepLogs}>
                    <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#0a0b16', border: '1px solid var(--glass-border)' }} />
                    <Bar dataKey="duration" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="caffeine" fill="var(--color-warning)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sounds' && (
          <div>
            <SoundMixer />
          </div>
        )}

        {activeTab === 'breathing' && (
          <div className="card" style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '6px' }}>Breathing & Relaxation Guide</h2>
            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '24px' }}>
              Stabilize heart rate with the 4-7-8 breathing method
            </p>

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
        )}

        {activeTab === 'alarm' && (
          <div>
            <div className="card">
              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Smart Alarm Window</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '6px' }}>Alarm Time</label>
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
                    Calculates light sleep cycles between {parseInt(alarmTime.split(':')[0]) - 1}:30 and {alarmTime}.
                  </p>
                </div>
              </div>

              <button 
                className={`btn-primary ${isAlarmActive ? 'playing' : ''}`}
                style={{ width: '100%', background: isAlarmActive ? '#ff4500' : '' }}
                onClick={() => {
                  setIsAlarmActive(!isAlarmActive);
                  if (simulatedAlarmTriggered) setSimulatedAlarmTriggered(false);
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
        )}

        {activeTab === 'noise' && (
          <div>
            <NoiseTracker />
          </div>
        )}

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
    </div>
  );
}
