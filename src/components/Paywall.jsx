import React from 'react';
import { Sparkles, Check, X, Shield, Star, Zap } from 'lucide-react';

export default function Paywall({ onClose }) {
  const premiumPerks = [
    "Full Sound Event Recordings (Snore/Talk clips)",
    "Unlimited Stateful AI Sleep Coach Sessions",
    "Advanced Sleep Debt & Weekend Catch-Up Metrics",
    "Premium Orchestral Fade-In Alarms",
    "Comprehensive Health Connect & Wearable Exports",
    "Offline-first secure local SQLite data backup"
  ];

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(3, 4, 11, 0.97)', zIndex: 1999,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
      backdropFilter: 'blur(25px)', WebkitBackdropFilter: 'blur(25px)'
    }}>
      <div className="card glow-accent" style={{
        width: '100%', maxWidth: '440px', padding: '28px',
        border: '1px solid var(--glass-border)', borderRadius: '24px',
        background: 'linear-gradient(180deg, rgba(0, 240, 255, 0.04) 0%, rgba(3, 4, 11, 0.98) 100%)',
        position: 'relative'
      }}>
        {/* Close Button */}
        <button 
          onClick={onClose}
          style={{
            position: 'absolute', top: '16px', right: '16px',
            background: 'rgba(255, 255, 255, 0.03)', border: 'none',
            borderRadius: '50%', color: 'var(--color-text-muted)', width: '32px', height: '32px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
          }}
        >
          <X size={16} />
        </button>

        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: '20px', marginTop: '8px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(0, 240, 255, 0.1)', padding: '6px 12px', borderRadius: '20px', border: '1px solid rgba(0, 240, 255, 0.2)', marginBottom: '10px' }}>
            <Sparkles size={14} style={{ color: 'var(--color-accent)' }} />
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '1px' }}>DeepSleep Premium</span>
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-family-display)' }}>Unlock Sleep Intelligence</h2>
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '4px' }}>Analyze, optimize, and master your biological cycles.</p>
        </div>

        {/* Perks list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
          {premiumPerks.map((perk, i) => (
            <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'start' }}>
              <div style={{ background: 'rgba(0, 240, 255, 0.15)', borderRadius: '50%', padding: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '2px' }}>
                <Check size={12} style={{ color: 'var(--color-accent)' }} />
              </div>
              <span style={{ fontSize: '12px', color: 'var(--color-text-main)', lineHeight: '1.4' }}>{perk}</span>
            </div>
          ))}
        </div>

        {/* Offer Selection Box */}
        <div style={{
          background: 'rgba(138, 43, 226, 0.12)', border: '1px solid var(--color-primary)',
          borderRadius: '16px', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: '20px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <strong style={{ fontSize: '14px', color: '#fff' }}>Yearly Access Plan</strong>
              <span style={{ background: 'var(--color-primary)', fontSize: '8px', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold' }}>SAVE 60%</span>
            </div>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginTop: '2px' }}>7-day free trial, then $39.99/yr</span>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '18px', fontWeight: 900, color: 'var(--color-accent)' }}>$3.33</span>
            <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', display: 'block' }}>/ month</span>
          </div>
        </div>

        {/* Action Button */}
        <button 
          onClick={() => {
            localStorage.setItem('deepsleep_premium_unlocked', 'true');
            alert("Subscription activated! Premium features unlocked.");
            onClose();
          }}
          className="btn-primary" 
          style={{ width: '100%', padding: '14px', fontSize: '13px', fontWeight: 'bold', borderRadius: '14px' }}
        >
          Start 7-Day Free Trial
        </button>

        <p style={{ fontSize: '9px', color: 'var(--color-text-muted)', textAlign: 'center', marginTop: '12px' }}>
          No commitment. Cancel anytime in App Store / Google Play subscriptions settings.
        </p>
      </div>
    </div>
  );
}
