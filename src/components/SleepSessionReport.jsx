import React from 'react';
import { Moon, Award, Smile, ShieldCheck, Volume2, Activity, Clock, X } from 'lucide-react';

export default function SleepSessionReport({ session, onClose }) {
  if (!session) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(4, 5, 13, 0.95)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      overflowY: 'auto'
    }}>
      <div className="card glow-primary" style={{
        width: '100%',
        maxWidth: '480px',
        margin: 'auto',
        maxHeight: '90vh',
        overflowY: 'auto',
        position: 'relative',
        padding: '24px',
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)'
      }}>
        {/* Close Button */}
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'rgba(255,255,255,0.05)',
            border: 'none',
            borderRadius: '50%',
            color: '#fff',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--color-accent)', letterSpacing: '1.5px', fontWeight: 'bold' }}>
            {session.type || 'Night Sleep'} Report
          </span>
          <h2 style={{ fontSize: '22px', fontWeight: 700, marginTop: '4px' }}>{session.date}</h2>
        </div>

        {/* Sleep Score Ring */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
          <div className="score-ring" style={{ width: '110px', height: '110px' }}>
            <svg width="110" height="110" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="55" cy="55" r="48" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
              <circle cx="55" cy="55" r="48" fill="transparent" stroke="var(--color-accent)" strokeWidth="6" 
                strokeDasharray={2 * Math.PI * 48} 
                strokeDashoffset={2 * Math.PI * 48 * (1 - session.quality / 100)} 
              />
            </svg>
            <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '28px', fontWeight: 800, color: '#fff', lineHeight: 1 }}>{session.quality}</span>
              <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginTop: '2px' }}>Score</span>
            </div>
          </div>
        </div>

        {/* General Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clock size={18} style={{ color: 'var(--color-accent)' }} />
            <div>
              <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', display: 'block' }}>SLEEP DURATION</span>
              <span style={{ fontSize: '14px', fontWeight: 600 }}>{session.duration} hours</span>
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={18} style={{ color: 'var(--color-primary)' }} />
            <div>
              <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', display: 'block' }}>EFFICIENCY</span>
              <span style={{ fontSize: '14px', fontWeight: 600 }}>{session.efficiency}%</span>
            </div>
          </div>
        </div>

        {/* Sleep Stages Split */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: 'var(--color-text-muted)' }}>Sleep Stages Breakdown</h3>
          <div style={{ display: 'flex', height: '16px', borderRadius: '4px', overflow: 'hidden', marginBottom: '10px' }}>
            <div style={{ width: `${session.deepPct || 25}%`, background: 'var(--color-primary)' }} />
            <div style={{ width: `${session.remPct || 20}%`, background: '#ec4899' }} />
            <div style={{ width: `${session.lightPct || 45}%`, background: 'var(--color-accent)' }} />
            <div style={{ width: `${session.awakePct || 10}%`, background: 'rgba(255,255,255,0.15)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '11px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--color-primary)' }} />
              <span>Deep Sleep ({session.deepPct || 25}%)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: '#ec4899' }} />
              <span>REM Sleep ({session.remPct || 20}%)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--color-accent)' }} />
              <span>Light Sleep ({session.lightPct || 45}%)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'rgba(255,255,255,0.15)' }} />
              <span>Awake ({session.awakePct || 10}%)</span>
            </div>
          </div>
        </div>

        {/* Disturbance / Noise & Movement Report */}
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '16px', border: '1px solid var(--glass-border)', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Volume2 size={16} style={{ color: 'var(--color-accent)' }} />
            Acoustic & Motion Logs
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', fontSize: '12px' }}>
            <div>
              <span style={{ color: 'var(--color-text-muted)' }}>Snoring Level:</span>
              <strong style={{ display: 'block', color: session.snoreSeverity === 'Severe' ? '#ef4444' : '#fff', marginTop: '2px' }}>
                {session.snoreSeverity || 'None'} ({session.snoreCount || 0} times)
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-muted)' }}>Restlessness Index:</span>
              <strong style={{ display: 'block', color: '#fff', marginTop: '2px' }}>
                {session.movementCount || 0} body moves
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-muted)' }}>Cough Spikes:</span>
              <strong style={{ display: 'block', color: '#fff', marginTop: '2px' }}>
                {session.coughCount || 0} times
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-muted)' }}>Sleep Talking:</span>
              <strong style={{ display: 'block', color: '#fff', marginTop: '2px' }}>
                {session.talkCount || 0} times
              </strong>
            </div>
          </div>
        </div>

        {/* Diagnostic Quality Check */}
        {session.confidence && (
          <div style={{ textAlign: 'center', fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '24px' }}>
            Prediction accuracy score: <strong>{session.confidence}%</strong> (device sensors verified)
          </div>
        )}

        {/* Action Button */}
        <button 
          onClick={onClose}
          className="btn-primary"
          style={{ width: '100%', padding: '14px' }}
        >
          Close Report
        </button>

      </div>
    </div>
  );
}
