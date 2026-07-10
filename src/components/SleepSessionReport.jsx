import React from 'react';
import { Moon, Award, Smile, ShieldCheck, Volume2, Activity, Clock, X, Zap, AlertTriangle } from 'lucide-react';

export default function SleepSessionReport({ session, onClose }) {
  if (!session) return null;

  // Derive scores
  const latency = session.sleepLatency || 12;
  const fragmentation = session.sleepFragmentation || 24;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(3, 4, 11, 0.96)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      overflowY: 'auto'
    }}>
      <div className="card glow-primary" style={{
        width: '100%',
        maxWidth: '460px',
        margin: 'auto',
        maxHeight: '92vh',
        overflowY: 'auto',
        position: 'relative',
        padding: '24px',
        background: 'linear-gradient(185deg, rgba(138,43,226,0.06) 0%, rgba(3,4,11,0.95) 100%)',
        border: '1px solid var(--glass-border)',
        borderRadius: '24px',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(138, 43, 226, 0.15)'
      }}>
        {/* Close Button */}
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            background: 'rgba(255,255,255,0.04)',
            border: 'none',
            borderRadius: '50%',
            color: '#fff',
            width: '34px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'background 0.2s'
          }}
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <span className="luxury-badge luxury-badge-accent" style={{ fontSize: '9px', padding: '3px 8px' }}>
            {session.type || 'Night Sleep'} Analytics
          </span>
          <h2 style={{ fontSize: '24px', fontWeight: 800, marginTop: '8px', color: '#fff', fontFamily: 'var(--font-family-display)' }}>
            {session.date}
          </h2>
        </div>

        {/* Immersive 3D Sleep Orb Visualizer */}
        <div className="orb-wrapper" style={{ marginBottom: '24px' }}>
          <div className="orb-bg-glow" />
          <div className="orb-wave-layer" />
          <div className="orb-sphere">
            <span style={{ fontSize: '32px', fontWeight: 900, color: '#fff', lineHeight: 1, fontFamily: 'var(--font-family-display)' }}>
              {session.quality}%
            </span>
            <span style={{ fontSize: '8px', color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '4px', fontWeight: 'bold' }}>
              Sleep Quality
            </span>
          </div>
        </div>

        {/* General Stats Grid */}
        <div className="luxury-grid" style={{ marginBottom: '16px' }}>
          <div className="luxury-metric-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} style={{ color: 'var(--color-accent)' }} />
              <div>
                <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block' }}>DURATION</span>
                <strong style={{ fontSize: '13px', color: '#fff' }}>{session.duration} hrs</strong>
              </div>
            </div>
          </div>
          <div className="luxury-metric-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={16} style={{ color: 'var(--color-primary)' }} />
              <div>
                <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block' }}>EFFICIENCY</span>
                <strong style={{ fontSize: '13px', color: '#fff' }}>{session.efficiency}%</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Whoop-style Recovery Telemetry */}
        <div className="luxury-grid" style={{ marginBottom: '20px' }}>
          <div className="luxury-metric-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={16} style={{ color: 'var(--color-accent)' }} />
              <div>
                <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block' }}>LATENCY</span>
                <strong style={{ fontSize: '13px', color: '#fff' }}>{latency} mins</strong>
              </div>
            </div>
          </div>
          <div className="luxury-metric-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={16} style={{ color: 'var(--color-warning-glow)' }} />
              <div>
                <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block' }}>FRAGMENTATION</span>
                <strong style={{ fontSize: '13px', color: '#fff' }}>{fragmentation}%</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Sleep Stages Split */}
        <div style={{ marginBottom: '22px' }}>
          <h3 style={{ fontSize: '12px', fontWeight: 700, marginBottom: '8px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Sleep Stages Split
          </h3>
          <div style={{ display: 'flex', height: '14px', borderRadius: '4px', overflow: 'hidden', marginBottom: '10px' }}>
            <div style={{ width: `${session.deepPct || 25}%`, background: 'var(--color-primary)' }} />
            <div style={{ width: `${session.remPct || 20}%`, background: '#ec4899' }} />
            <div style={{ width: `${session.lightPct || 45}%`, background: 'var(--color-accent)' }} />
            <div style={{ width: `${session.awakePct || 10}%`, background: 'rgba(255,255,255,0.15)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '11px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--color-primary)' }} />
              <span>Deep ({session.deepPct || 25}%)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: '#ec4899' }} />
              <span>REM ({session.remPct || 20}%)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--color-accent)' }} />
              <span>Light ({session.lightPct || 45}%)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'rgba(255,255,255,0.15)' }} />
              <span>Awake ({session.awakePct || 10}%)</span>
            </div>
          </div>
        </div>

        {/* Acoustic & Sound analysis */}
        <div style={{ background: 'rgba(255,255,255,0.01)', padding: '16px', borderRadius: '16px', border: '1px solid var(--glass-border)', marginBottom: '22px' }}>
          <h3 style={{ fontSize: '12px', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            <Volume2 size={15} style={{ color: 'var(--color-accent)' }} />
            Disturbance & Noise Logs
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', fontSize: '12px' }}>
            <div>
              <span style={{ color: 'var(--color-text-muted)' }}>Snoring:</span>
              <strong style={{ display: 'block', color: '#fff', marginTop: '2px' }}>
                {session.snoreSeverity || 'None'} ({session.snoreCount || 0} times)
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-muted)' }}>Body Moves:</span>
              <strong style={{ display: 'block', color: '#fff', marginTop: '2px' }}>
                {session.movementCount || 0} times
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-muted)' }}>Coughs:</span>
              <strong style={{ display: 'block', color: '#fff', marginTop: '2px' }}>
                {session.coughCount || 0} times
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-muted)' }}>Vocalizations:</span>
              <strong style={{ display: 'block', color: '#fff', marginTop: '2px' }}>
                {session.talkCount || 0} times
              </strong>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button 
          onClick={onClose}
          className="btn-primary"
          style={{ width: '100%', padding: '14px', borderRadius: '14px', fontWeight: 'bold' }}
        >
          Dismiss Summary
        </button>

      </div>
    </div>
  );
}
