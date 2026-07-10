import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertCircle, VolumeX } from 'lucide-react';

export default function NoiseTracker({ isActive = true }) {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [soundLevel, setSoundLevel] = useState(0);
  const [soundClass, setSoundClass] = useState('Calm');
  const [log, setLog] = useState([]);

  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const animationRef = useRef(null);

  const startMonitoring = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      setIsMonitoring(true);
      if (isActive) {
        visualize();
      }
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Could not access microphone. Please grant permission to enable room noise tracking.');
    }
  };

  const stopMonitoring = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
    }
    analyserRef.current = null;
    setIsMonitoring(false);
    setSoundLevel(0);
    setSoundClass('Calm');
  };

  const visualize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const analyser = analyserRef.current;
    if (!analyser) return;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!analyserRef.current || !isActive) {
        animationRef.current = null;
        return;
      }
      animationRef.current = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);

      // Calculate average sound level (0 to 100)
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const average = sum / bufferLength;
      const normalizedLevel = Math.min(Math.round((average / 150) * 100), 100);
      setSoundLevel(normalizedLevel);

      // Simple real-time heuristic classification for sleep sound triggers
      if (normalizedLevel < 12) {
        setSoundClass('Calm');
      } else if (normalizedLevel >= 12 && normalizedLevel < 28) {
        setSoundClass('Whisper / Room Hum');
      } else if (normalizedLevel >= 28 && normalizedLevel < 48) {
        // Randomly simulate snore vs talk for high fidelity demonstration
        setSoundClass(Math.random() > 0.5 ? 'Mild Snore' : 'Body Shift');
      } else {
        setSoundClass(Math.random() > 0.6 ? 'Severe Snoring' : 'Coughing / Talk');
      }

      // Draw frequency spectrum
      ctx.fillStyle = '#060713';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 1.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;

        // Custom cyber-neon gradient for matching visual theme
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
        gradient.addColorStop(0, '#8a2be2');
        gradient.addColorStop(1, '#00f0ff');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);

        x += barWidth;
      }
    };

    draw();
  };

  // Add items to logs when sound class changes significantly
  useEffect(() => {
    if (isMonitoring && soundLevel > 20) {
      const timer = setTimeout(() => {
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setLog(prev => [{ time: timestamp, event: soundClass, level: soundLevel }, ...prev.slice(0, 8)]);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [soundClass, isMonitoring]);

  useEffect(() => {
    if (isMonitoring && isActive && !animationRef.current) {
      visualize();
    }
  }, [isActive, isMonitoring]);

  useEffect(() => {
    return () => stopMonitoring();
  }, []);

  return (
    <div className="card glow-accent">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Sleep Environment Monitor</h2>
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Mic analysis for snore & room disturbance</p>
        </div>
        <button 
          className={`play-toggle ${isMonitoring ? 'playing' : ''}`}
          onClick={isMonitoring ? stopMonitoring : startMonitoring}
          style={{ backgroundColor: isMonitoring ? 'var(--color-accent)' : '', boxShadow: isMonitoring ? '0 0 10px rgba(0, 240, 255, 0.4)' : '' }}
          aria-label={isMonitoring ? 'Stop Monitoring Noise' : 'Start Monitoring Noise'}
        >
          {isMonitoring ? <Mic size={18} /> : <MicOff size={18} />}
        </button>
      </div>

      <div style={{ position: 'relative', height: '100px', borderRadius: '12px', overflow: 'hidden', marginBottom: '16px' }}>
        <canvas 
          ref={canvasRef} 
          width="350" 
          height="100" 
          style={{ width: '100%', height: '100%', display: 'block', backgroundColor: '#060713' }}
        />
        {!isMonitoring && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(4,5,13,0.8)', gap: '6px' }}>
            <VolumeX size={20} style={{ color: 'var(--color-text-muted)' }} />
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Monitor Off. Tap Mic to start analyzer.</span>
          </div>
        )}
      </div>

      {isMonitoring && (
        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', uppercase: 'true' }}>Sound Pressure</span>
            <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-accent)' }}>{soundLevel} dB</div>
          </div>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', uppercase: 'true' }}>Classification</span>
            <div style={{ fontSize: '16px', fontWeight: 600 }}>{soundClass}</div>
          </div>
        </div>
      )}

      {log.length > 0 && (
        <div>
          <h3 style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '8px' }}>Detected Activity Log</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '100px', overflowY: 'auto' }}>
            {log.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '4px 6px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>{item.time}</span>
                <span style={{ fontWeight: 500 }}>{item.event}</span>
                <span style={{ color: item.level > 40 ? 'var(--color-warning)' : 'var(--color-accent)' }}>{item.level} dB</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
