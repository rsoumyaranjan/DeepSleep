import React, { useState } from 'react';
import { Compass, ShieldCheck, Heart, Moon, Volume2, Sparkles, ChevronRight, Activity } from 'lucide-react';

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [selections, setSelections] = useState({
    chronotype: 'Bear',
    sleepGoal: '8.0',
    troubleFallingAsleep: 'No',
    notifyBedtime: true,
  });

  const nextStep = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      localStorage.setItem('has_completed_onboarding', 'true');
      localStorage.setItem('user_chronotype', selections.chronotype);
      localStorage.setItem('sleep_goal_duration', selections.sleepGoal);
      localStorage.setItem('notify_bedtime', selections.notifyBedtime.toString());
      onComplete(selections);
    }
  };

  const requestPermissionsPrimed = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      }
    } catch (e) {
      console.warn("Permissions dismissed during priming: ", e);
    }
    nextStep();
  };

  const steps = [
    {
      title: "Welcome to DeepSleep OS",
      subtitle: "The ultra-feature-rich, AI-powered sleep engine designed to optimize your recovery.",
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', margin: '24px 0', alignItems: 'center' }}>
          <div className="orb-wrapper" style={{ margin: '10px 0' }}>
            <div className="orb-bg-glow" style={{ background: 'var(--color-primary)' }} />
            <div className="orb-sphere">
              <Moon size={32} style={{ color: 'var(--color-accent)' }} />
            </div>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', textAlign: 'center', lineHeight: '1.5' }}>
            Compare your metrics, train with your personal AI coach, and wake up energized with smart, stage-specific alarms.
          </p>
        </div>
      )
    },
    {
      title: "Discover Your Chronotype",
      subtitle: "Your genetic sleep rhythm defines your daily peak performance times.",
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: '20px 0' }}>
          {[
            { id: 'Lion', name: 'Lion', desc: 'Early bird. Peaks early morning alert.' },
            { id: 'Bear', name: 'Bear', desc: 'Solar cycle alignment. Balanced alertness curves.' },
            { id: 'Wolf', name: 'Wolf', desc: 'Night owl productivity peaks late evening.' },
            { id: 'Dolphin', name: 'Dolphin', desc: 'Light sleep cycle with active stress alert.' }
          ].map(c => (
            <button
              key={c.id}
              onClick={() => setSelections(prev => ({ ...prev, chronotype: c.id }))}
              style={{
                width: '100%',
                padding: '14px',
                textAlign: 'left',
                background: selections.chronotype === c.id ? 'rgba(138, 43, 226, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                border: `1px solid ${selections.chronotype === c.id ? 'var(--color-primary)' : 'var(--glass-border)'}`,
                borderRadius: '12px',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'all 0.2s',
                fontFamily: 'inherit'
              }}
            >
              <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: selections.chronotype === c.id ? 'var(--color-accent)' : 'transparent',
                border: '1px solid var(--color-accent)'
              }} />
              <div>
                <strong style={{ fontSize: '13px', display: 'block' }}>{c.name} Profile</strong>
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{c.desc}</span>
              </div>
            </button>
          ))}
        </div>
      )
    },
    {
      title: "Set Sleep Targets",
      subtitle: "Customize your optimal rest boundaries.",
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', margin: '24px 0' }}>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '8px' }}>Daily Sleep Goal (Hours)</label>
            <input
              type="range"
              min="6"
              max="10"
              step="0.5"
              value={selections.sleepGoal}
              onChange={(e) => setSelections(prev => ({ ...prev, sleepGoal: e.target.value }))}
              style={{ width: '100%', accentColor: 'var(--color-primary)', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '6px' }}>
              <span>6 hrs</span>
              <strong style={{ color: 'var(--color-accent)', fontSize: '14px' }}>{selections.sleepGoal} Hours</strong>
              <span>10 hrs</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--glass-border)', marginTop: '10px' }}>
            <div>
              <strong style={{ fontSize: '13px', display: 'block' }}>Bedtime Reminders</strong>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Notify me 30 mins before target</span>
            </div>
            <input
              type="checkbox"
              checked={selections.notifyBedtime}
              onChange={(e) => setSelections(prev => ({ ...prev, notifyBedtime: e.target.checked }))}
              style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
            />
          </div>
        </div>
      )
    },
    {
      title: "Privacy & Sensor Setup",
      subtitle: "DeepSleep analyzes noise levels locally on your device.",
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', margin: '24px 0' }}>
          <div style={{ display: 'flex', gap: '12px', background: 'rgba(0, 240, 255, 0.05)', padding: '14px', borderRadius: '12px', borderLeft: '3px solid var(--color-accent)' }}>
            <ShieldCheck size={20} style={{ color: 'var(--color-accent)', flexShrink: 0 }} />
            <div style={{ textAlign: 'left' }}>
              <strong style={{ fontSize: '13px', color: '#fff', display: 'block' }}>100% Offline Processing</strong>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                Your sleep recordings and raw decibel readings never leave this device.
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', background: 'rgba(138, 43, 226, 0.05)', padding: '14px', borderRadius: '12px', borderLeft: '3px solid var(--color-primary)' }}>
            <Activity size={20} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
            <div style={{ textAlign: 'left' }}>
              <strong style={{ fontSize: '13px', color: '#fff', display: 'block' }}>Sensor Fusion Technology</strong>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                Combining gyroscope actigraphy and audio amplitude calculations.
              </span>
            </div>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', textAlign: 'center', marginTop: '10px' }}>
            We'll prompt for microphone access now so your cycles can be tracked tonight.
          </p>
        </div>
      )
    }
  ];

  const currentStep = steps[step];

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'radial-gradient(circle at 50% 50%, #0c0d24 0%, #04050d 100%)',
      zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
    }}>
      <div className="card glow-primary" style={{
        width: '100%', maxWidth: '420px', padding: '28px',
        border: '1px solid var(--glass-border)', borderRadius: '24px',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)'
      }}>
        {/* Progress Bar */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '24px' }}>
          {[0, 1, 2, 3].map(idx => (
            <div key={idx} style={{
              flexGrow: 1, height: '4px', borderRadius: '2px',
              background: idx <= step ? 'var(--color-primary)' : 'rgba(255,255,255,0.06)'
            }} />
          ))}
        </div>

        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-family-display)' }}>
          {currentStep.title}
        </h2>
        <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
          {currentStep.subtitle}
        </p>

        {currentStep.content}

        <button
          onClick={step === 3 ? requestPermissionsPrimed : nextStep}
          className="btn-primary"
          style={{ width: '100%', padding: '14px', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '16px' }}
        >
          {step === 3 ? "Enable & Finish" : "Continue"}
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
