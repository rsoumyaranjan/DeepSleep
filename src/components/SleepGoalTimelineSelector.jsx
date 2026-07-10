import React, { useRef, useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function SleepGoalTimelineSelector({ bedtime, wakeTime, onChange }) {
  const svgRef = useRef(null);
  const [activeHandle, setActiveHandle] = useState(null); // 'bedtime' | 'wake' | null

  // Parse "HH:MM" to decimal hours (0-24)
  const timeToDecimal = (timeStr) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h + m / 60;
  };

  // Format decimal hours to "HH:MM"
  const decimalToTime = (dec) => {
    let hours = Math.floor(dec) % 24;
    if (hours < 0) hours += 24;
    let mins = Math.round((dec - Math.floor(dec)) * 60) % 60;
    if (mins < 0) mins += 60;
    // Round to nearest 15 minutes
    mins = Math.round(mins / 15) * 15;
    if (mins === 60) {
      mins = 0;
      hours = (hours + 1) % 24;
    }
    return `${hours < 10 ? '0' : ''}${hours}:${mins < 10 ? '0' : ''}${mins}`;
  };

  const decBedtime = timeToDecimal(bedtime);
  const decWake = timeToDecimal(wakeTime);

  // Compute angle (radians) for a decimal hour (0-24) where 0h is at the top
  const getAngle = (dec) => {
    return (dec / 24) * 2 * Math.PI - Math.PI / 2;
  };

  // Compute coordinate for a decimal hour
  const getCoords = (dec, radius = 75) => {
    const angle = getAngle(dec);
    return {
      x: 100 + radius * Math.cos(angle),
      y: 100 + radius * Math.sin(angle)
    };
  };

  const handlePointerDown = (handle, e) => {
    e.preventDefault();
    setActiveHandle(handle);
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!activeHandle || !svgRef.current) return;

      const rect = svgRef.current.getBoundingClientRect();
      const clientX = e.clientX || (e.touches && e.touches[0].clientX);
      const clientY = e.clientY || (e.touches && e.touches[0].clientY);

      if (clientX === undefined || clientY === undefined) return;

      // Center coordinates
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // Calculate angle relative to center
      let angle = Math.atan2(clientY - cy, clientX - cx);
      // Align so top (12 o'clock) is decimal hour 0
      let dec = ((angle + Math.PI / 2) / (2 * Math.PI)) * 24;
      if (dec < 0) dec += 24;

      // Round to nearest 0.25 (15 minutes)
      dec = Math.round(dec * 4) / 4;
      if (dec === 24) dec = 0;

      const newTimeStr = decimalToTime(dec);
      if (activeHandle === 'bedtime') {
        onChange(newTimeStr, wakeTime);
      } else {
        onChange(bedtime, newTimeStr);
      }
    };

    const handlePointerUp = () => {
      setActiveHandle(null);
    };

    if (activeHandle) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('touchmove', handlePointerMove, { passive: false });
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('touchend', handlePointerUp);
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, [activeHandle, bedtime, wakeTime, onChange]);

  const pBedtime = getCoords(decBedtime, 72);
  const pWake = getCoords(decWake, 72);

  // Compute sleep target duration string
  const getDuration = () => {
    let diff = decWake - decBedtime;
    if (diff < 0) diff += 24;
    const h = Math.floor(diff);
    const m = Math.round((diff - h) * 60);
    return `${h}h ${m > 0 ? `${m}m` : '00m'}`;
  };

  return (
    <div style={{ textAlign: 'center', margin: '20px auto', width: '230px' }}>
      <div style={{ position: 'relative', width: '220px', height: '220px' }}>
        <svg 
          ref={svgRef} 
          viewBox="0 0 200 200" 
          style={{ width: '100%', height: '100%', overflow: 'visible', cursor: 'grab' }}
        >
          {/* Subtle Outer Dial Ring */}
          <circle cx="100" cy="100" r="85" fill="transparent" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="8" />
          <circle cx="100" cy="100" r="72" fill="transparent" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="3" />

          {/* Hour markers */}
          {[0, 6, 12, 18].map((h) => {
            const p = getCoords(h, 88);
            const label = h === 0 ? '12 AM' : h === 12 ? '12 PM' : h === 6 ? '6 AM' : '6 PM';
            return (
              <text
                key={h}
                x={p.x}
                y={p.y + 3}
                fill="rgba(255,255,255,0.3)"
                fontSize="8"
                fontWeight="bold"
                textAnchor="middle"
              >
                {label}
              </text>
            );
          })}

          {/* Bedtime Arc (from bedtime to wake time) */}
          <path
            d={`M ${pBedtime.x} ${pBedtime.y} A 72 72 0 ${decWake < decBedtime ? 1 : 0} 1 ${pWake.x} ${pWake.y}`}
            fill="transparent"
            stroke="var(--color-primary-glow)"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.8"
          />

          {/* Bedtime crescent moon handle */}
          <g 
            onPointerDown={(e) => handlePointerDown('bedtime', e)}
            onTouchStart={(e) => handlePointerDown('bedtime', e)}
            style={{ cursor: 'pointer' }}
          >
            <circle cx={pBedtime.x} cy={pBedtime.y} r="14" fill="#0b0c16" stroke="var(--color-primary)" strokeWidth="2.5" />
            <path 
              d="M -3 -3 A 6 6 0 1 0 3 3 A 6 6 0 1 1 -3 -3 Z" 
              transform={`translate(${pBedtime.x}, ${pBedtime.y}) scale(1.1)`} 
              fill="#fff" 
            />
          </g>

          {/* Wake time sun handle */}
          <g 
            onPointerDown={(e) => handlePointerDown('wake', e)}
            onTouchStart={(e) => handlePointerDown('wake', e)}
            style={{ cursor: 'pointer' }}
          >
            <circle cx={pWake.x} cy={pWake.y} r="14" fill="#0b0c16" stroke="var(--color-accent)" strokeWidth="2.5" />
            <circle cx={pWake.x} cy={pWake.y} r="4" fill="#fff" />
            {/* simple sun rays */}
            {Array.from({ length: 6 }).map((_, idx) => {
              const angle = (idx * Math.PI) / 3;
              const x1 = pWake.x + 6 * Math.cos(angle);
              const y1 = pWake.y + 6 * Math.sin(angle);
              const x2 = pWake.x + 8 * Math.cos(angle);
              const y2 = pWake.y + 8 * Math.sin(angle);
              return <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth="1" />;
            })}
          </g>
        </svg>

        {/* Center Readout Display */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pointerEvents: 'none'
        }}>
          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Sleep Target</span>
          <span style={{ fontSize: '20px', fontWeight: 800, color: '#fff', marginTop: '2px' }}>{getDuration()}</span>
        </div>
      </div>

      {/* Target details indicators */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px', fontSize: '11px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', background: 'rgba(255,255,255,0.02)', padding: '6px', borderRadius: '8px' }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-primary)' }} />
          <span>Bed: <strong>{bedtime}</strong></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', background: 'rgba(255,255,255,0.02)', padding: '6px', borderRadius: '8px' }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-accent)' }} />
          <span>Wake: <strong>{wakeTime}</strong></span>
        </div>
      </div>
    </div>
  );
}
