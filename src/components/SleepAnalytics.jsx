import React, { useState } from 'react';
import { TrendingUp, BarChart2, Calendar, ShieldAlert, CheckCircle, Award } from 'lucide-react';

export default function SleepAnalytics({ sessions = [], onDeleteSession, onViewSession }) {
  const [timeframe, setTimeframe] = useState('weekly'); // weekly / monthly

  if (!sessions || sessions.length === 0) {
    return (
      <div className="card" style={{ padding: '40px 20px', textAlign: 'center', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px dashed var(--glass-border)' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>
          No sleep sessions recorded yet. Start tracking sleep to view detailed analytics.
        </p>
      </div>
    );
  }

  const filteredSessions = timeframe === 'weekly' 
    ? sessions.slice(-7) 
    : sessions.slice(-30);

  const validSessions = filteredSessions.filter(s => s && typeof s.quality === 'number' && typeof s.duration === 'number');

  if (validSessions.length === 0) {
    return (
      <div className="card" style={{ padding: '40px 20px', textAlign: 'center', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px dashed var(--glass-border)' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>
          No sleep sessions recorded yet. Start tracking sleep to view detailed analytics.
        </p>
      </div>
    );
  }

  // Aggregated calculations
  const avgQuality = Math.round(validSessions.reduce((acc, s) => acc + s.quality, 0) / validSessions.length);
  const avgDuration = (validSessions.reduce((acc, s) => acc + s.duration, 0) / validSessions.length).toFixed(1);
  const avgEfficiency = Math.round(validSessions.reduce((acc, s) => acc + (s.efficiency || 80), 0) / validSessions.length);
  const totalSnores = validSessions.reduce((acc, s) => acc + (s.snoreCount || 0), 0);

  // Generate automated trend text
  const getTrendReport = () => {
    if (filteredSessions.length < 2) return "Record more nights to calculate trends.";
    const recent = filteredSessions[filteredSessions.length - 1];
    const previous = filteredSessions[filteredSessions.length - 2];
    const diff = recent.quality - previous.quality;
    
    if (diff > 5) {
      return `Your sleep quality improved by +${diff}% compared to the previous night. Nice progress!`;
    } else if (diff < -5) {
      return `Your sleep quality fell by ${diff}% compared to the previous night. Try reducing caffeine.`;
    }
    return "Your sleep quality remains highly stable. Keep maintaining your schedule!";
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* Timeframe Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
          <TrendingUp size={18} style={{ color: 'var(--color-accent)' }} />
          Sleep Analytics
        </h2>
        <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.05)', padding: '2px', borderRadius: '8px' }}>
          <button 
            onClick={() => setTimeframe('weekly')}
            style={{
              background: timeframe === 'weekly' ? 'var(--color-primary)' : 'none',
              border: 'none', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 600, cursor: 'pointer'
            }}
          >
            Weekly
          </button>
          <button 
            onClick={() => setTimeframe('monthly')}
            style={{
              background: timeframe === 'monthly' ? 'var(--color-primary)' : 'none',
              border: 'none', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 600, cursor: 'pointer'
            }}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* General Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div className="luxury-metric-card" style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block', textTransform: 'uppercase' }}>AVG QUALITY</span>
          <strong style={{ fontSize: '20px', color: 'var(--color-accent)', display: 'block', marginTop: '4px' }}>{avgQuality}%</strong>
        </div>
        <div className="luxury-metric-card" style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block', textTransform: 'uppercase' }}>AVG DURATION</span>
          <strong style={{ fontSize: '20px', color: '#fff', display: 'block', marginTop: '4px' }}>{avgDuration}h</strong>
        </div>
        <div className="luxury-metric-card" style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block', textTransform: 'uppercase' }}>AVG LATENCY</span>
          <strong style={{ fontSize: '20px', color: 'var(--color-primary)', display: 'block', marginTop: '4px' }}>
            {validSessions.length ? Math.round(validSessions.reduce((a, b) => a + (b.sleepLatency || 12), 0) / validSessions.length) : 12}m
          </strong>
        </div>
        <div className="luxury-metric-card" style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', display: 'block', textTransform: 'uppercase' }}>AVG FRAGMENTATION</span>
          <strong style={{ fontSize: '20px', color: 'var(--color-warning-glow)', display: 'block', marginTop: '4px' }}>
            {validSessions.length ? Math.round(validSessions.reduce((a, b) => a + (b.sleepFragmentation || 20), 0) / validSessions.length) : 20}%
          </strong>
        </div>
      </div>

      {/* Trend Alert Panel */}
      <div style={{ background: 'rgba(138, 43, 226, 0.08)', borderLeft: '3px solid var(--color-primary)', padding: '12px 14px', borderRadius: '8px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Award size={16} style={{ color: 'var(--color-accent)', flexShrink: 0 }} />
        <span>{getTrendReport()}</span>
      </div>

      {/* Sleep Stages Pie/Bar chart breakdown */}
      <div className="card">
        <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '14px' }}>Average Sleep Stage Split</h3>
        {(() => {
          const avgDeep = Math.round(filteredSessions.reduce((acc, s) => acc + (s.deepPct || 25), 0) / filteredSessions.length);
          const avgRem = Math.round(filteredSessions.reduce((acc, s) => acc + (s.remPct || 20), 0) / filteredSessions.length);
          const avgLight = Math.round(filteredSessions.reduce((acc, s) => acc + (s.lightPct || 45), 0) / filteredSessions.length);
          const avgAwake = Math.round(filteredSessions.reduce((acc, s) => acc + (s.awakePct || 10), 0) / filteredSessions.length);

          return (
            <div>
              {/* Stacked bar representing sleep cycles */}
              <div style={{ display: 'flex', height: '24px', borderRadius: '6px', overflow: 'hidden', marginBottom: '16px' }}>
                <div style={{ width: `${avgDeep}%`, background: 'var(--color-primary)' }} title={`Deep Sleep: ${avgDeep}%`} />
                <div style={{ width: `${avgRem}%`, background: '#ec4899' }} title={`REM Sleep: ${avgRem}%`} />
                <div style={{ width: `${avgLight}%`, background: 'var(--color-accent)' }} title={`Light Sleep: ${avgLight}%`} />
                <div style={{ width: `${avgAwake}%`, background: 'rgba(255,255,255,0.15)' }} title={`Awake: ${avgAwake}%`} />
              </div>

              {/* Legends */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--color-primary)' }} />
                  <span>Deep Sleep ({avgDeep}%)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: '#ec4899' }} />
                  <span>REM Sleep ({avgRem}%)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--color-accent)' }} />
                  <span>Light Sleep ({avgLight}%)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'rgba(255,255,255,0.15)' }} />
                  <span>Awake ({avgAwake}%)</span>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Quality Trend Sparkline */}
      <div className="card">
        <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '14px' }}>Sleep Quality Trends</h3>
        <div style={{ width: '100%', height: '100px', position: 'relative' }}>
          {filteredSessions.length > 1 ? (
            <svg width="100%" height="80" viewBox="0 0 300 80" preserveAspectRatio="none">
              <path
                d={`M ${filteredSessions.map((s, idx) => {
                  const x = (idx / (filteredSessions.length - 1)) * 300;
                  const y = 80 - (s.quality / 100) * 70;
                  return `${x},${y}`;
                }).join(' L ')}`}
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="2"
              />
              {filteredSessions.map((s, idx) => {
                const x = (idx / (filteredSessions.length - 1)) * 300;
                const y = 80 - (s.quality / 100) * 70;
                return <circle key={idx} cx={x} cy={y} r="3.5" fill="#fff" stroke="var(--color-accent)" strokeWidth="1.5" />;
              })}
            </svg>
          ) : (
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', textAlign: 'center', paddingTop: '30px' }}>
              More data points required to render sparkline trends.
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
            <span>{filteredSessions[0].date}</span>
            <span>{filteredSessions[filteredSessions.length - 1].date}</span>
          </div>
        </div>
      </div>

      {/* Sleep Logs List Table */}
      <div className="card">
        <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Sessions Log</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
          {filteredSessions.map((session, idx) => (
            <div 
              key={session.id} 
              onClick={() => onViewSession(session)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px',
                background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--glass-border)',
                cursor: 'pointer', transition: 'background 0.2s'
              }}
              className="log-row-interactive"
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>{session.date}</span>
                  <span style={{ fontSize: '9px', background: session.type === 'Nap' ? 'rgba(0, 240, 255, 0.15)' : 'rgba(138, 43, 226, 0.15)', color: session.type === 'Nap' ? 'var(--color-accent)' : 'var(--color-primary)', padding: '1px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                    {session.type || 'Night Sleep'}
                  </span>
                  {session.confidence && (
                    <span style={{ fontSize: '9px', color: 'var(--color-text-muted)' }}>
                      {session.confidence}% Confidence
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                  Duration: {session.duration} hrs | Quality: {session.quality}% | Snore: {session.snoreSeverity || 'None'} ({session.snoreCount || 0})
                </div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id); }}
                style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '11px', cursor: 'pointer', padding: '6px' }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
