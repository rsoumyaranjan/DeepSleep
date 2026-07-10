import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Play, Pause, Waves, Flame, CloudRain, Trees, Wind, Radio, Moon, Clock, Sparkles } from 'lucide-react';

export default function SoundMixer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.8);
  const [sleepTimer, setSleepTimer] = useState(null); // in minutes
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(0);

  const [volumes, setVolumes] = useState({
    white: 0,
    pink: 0,
    brown: 0,
    binaural: 0,
    rain: 0.3,
    ocean: 0.2,
    cosmo: 0,
    crickets: 0,
    singingbowl: 0,
    chimes: 0,
  });

  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  const nodesRef = useRef({});
  const timerIntervalRef = useRef(null);
  const chimeIntervalRef = useRef(null);

  // Initialize Web Audio Context and Master Gain Node
  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
      
      const masterGain = audioCtxRef.current.createGain();
      masterGain.gain.setValueAtTime(masterVolume, audioCtxRef.current.currentTime);
      masterGain.connect(audioCtxRef.current.destination);
      masterGainRef.current = masterGain;
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  // Update master volume
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setValueAtTime(masterVolume, audioCtxRef.current.currentTime);
    }
  }, [masterVolume]);

  // Handle countdown sleep timer
  useEffect(() => {
    if (sleepTimer !== null) {
      setTimerSecondsLeft(Math.round(sleepTimer * 60));
    } else {
      setTimerSecondsLeft(0);
    }
  }, [sleepTimer]);

  useEffect(() => {
    if (timerSecondsLeft > 0 && isPlaying) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSecondsLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            triggerFadeOutAndStop();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerIntervalRef.current);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [timerSecondsLeft, isPlaying]);

  // Smoothly fade out master volume and stop
  const triggerFadeOutAndStop = () => {
    if (!audioCtxRef.current || !masterGainRef.current) {
      stopAll();
      return;
    }
    const ctx = audioCtxRef.current;
    const masterGain = masterGainRef.current;
    const fadeDuration = 4; // 4 seconds fade out

    masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + fadeDuration);

    setTimeout(() => {
      stopAll();
      // Restore master volume level on gain node for next play
      if (masterGainRef.current) {
        masterGainRef.current.gain.setValueAtTime(masterVolume, ctx.currentTime);
      }
    }, fadeDuration * 1000);
  };

  const stopAll = () => {
    Object.keys(volumes).forEach(key => stopSound(key));
    setIsPlaying(false);
    setSleepTimer(null);
    if (chimeIntervalRef.current) {
      clearInterval(chimeIntervalRef.current);
      chimeIntervalRef.current = null;
    }
  };

  // Sound generator functions using Web Audio API
  const createNoiseNode = (type) => {
    const ctx = audioCtxRef.current;
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    let b0 = 0.0, b1 = 0.0, b2 = 0.0, b3 = 0.0, b4 = 0.0, b5 = 0.0, b6 = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'white') {
        output[i] = white;
      } else if (type === 'pink') {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        output[i] = pink * 0.11;
      } else if (type === 'brown') {
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      }
    }

    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;
    return noiseNode;
  };

  const startSound = (key) => {
    if (!audioCtxRef.current || !masterGainRef.current) return;
    const ctx = audioCtxRef.current;

    // Create individual gain node
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(volumes[key], ctx.currentTime);
    gainNode.connect(masterGainRef.current);

    let sourceNode;

    if (key === 'white' || key === 'pink' || key === 'brown') {
      sourceNode = createNoiseNode(key);
      sourceNode.connect(gainNode);
      sourceNode.start();
    } else if (key === 'binaural') {
      const merger = ctx.createChannelMerger(2);
      
      const oscL = ctx.createOscillator();
      oscL.frequency.value = 100; // Carrier Left
      const gainL = ctx.createGain();
      
      const oscR = ctx.createOscillator();
      oscR.frequency.value = 104; // 4Hz Theta beat
      const gainR = ctx.createGain();

      oscL.connect(gainL).connect(merger, 0, 0);
      oscR.connect(gainR).connect(merger, 0, 1);
      merger.connect(gainNode);

      oscL.start();
      oscR.start();

      sourceNode = {
        stop: () => {
          try { oscL.stop(); } catch(e){}
          try { oscR.stop(); } catch(e){}
        }
      };
    } else if (key === 'rain' || key === 'ocean') {
      const noise = createNoiseNode('pink');
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      
      if (key === 'rain') {
        filter.frequency.value = 800;
        noise.connect(filter).connect(gainNode);
        noise.start();
        sourceNode = noise;
      } else {
        filter.frequency.value = 400;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.08; // Wave cycle: 12 seconds
        
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 300;
        
        lfo.connect(lfoGain).connect(filter.frequency);
        noise.connect(filter).connect(gainNode);
        
        noise.start();
        lfo.start();
        
        sourceNode = {
          stop: () => {
            try { noise.stop(); } catch(e){}
            try { lfo.stop(); } catch(e){}
          }
        };
      }
    } else if (key === 'cosmo') {
      // Cosmo Deep Space ambient synthesizer
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = 60; // low G
      
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = 60.5; // detune for slow beat

      const noise = createNoiseNode('brown');
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 120;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.4;

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      noise.connect(filter).connect(noiseGain).connect(gainNode);

      osc1.start();
      osc2.start();
      noise.start();

      sourceNode = {
        stop: () => {
          try { osc1.stop(); } catch(e){}
          try { osc2.stop(); } catch(e){}
          try { noise.stop(); } catch(e){}
        }
      };
    } else if (key === 'crickets') {
      // Crickets synthesizer
      // Fast pitch carrier modulated by a fast pulse and repeating envelope
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 4200;
      filter.Q.value = 15;

      const noise = createNoiseNode('white');
      
      // Fast volume pulse (50Hz) for crickets chirping texture
      const modFast = ctx.createGain();
      modFast.gain.value = 0.5;
      
      const modOsc = ctx.createOscillator();
      modOsc.type = 'triangle';
      modOsc.frequency.value = 55;

      // Slow pulse for repeating chirp cycle (0.75Hz)
      const modSlow = ctx.createOscillator();
      modSlow.type = 'sine';
      modSlow.frequency.value = 0.7; // Every ~1.4 seconds

      const slowGain = ctx.createGain();
      slowGain.gain.value = 0.4;

      // Connect modulator nodes
      modOsc.connect(modFast.gain);
      modSlow.connect(slowGain).connect(gainNode.gain);

      noise.connect(filter).connect(modFast).connect(gainNode);

      noise.start();
      modOsc.start();
      modSlow.start();

      sourceNode = {
        stop: () => {
          try { noise.stop(); } catch(e){}
          try { modOsc.stop(); } catch(e){}
          try { modSlow.stop(); } catch(e){}
        }
      };
    } else if (key === 'singingbowl') {
      // Tibetan Singing Bowl Synthesizer
      const fundamental = 168.0;
      const partials = [fundamental, fundamental * 2.01, fundamental * 3.02, fundamental * 4.04];
      const gains = [0.6, 0.3, 0.15, 0.08];
      
      const oscillators = [];
      const lfos = [];

      partials.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;

        const partialGain = ctx.createGain();
        partialGain.gain.value = gains[i];

        // LFO for organic beating
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.08 + i * 0.04;
        
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = gains[i] * 0.25;

        lfo.connect(lfoGain).connect(partialGain.gain);
        osc.connect(partialGain).connect(gainNode);

        osc.start();
        lfo.start();

        oscillators.push(osc);
        lfos.push(lfo);
      });

      sourceNode = {
        stop: () => {
          oscillators.forEach(o => { try{ o.stop(); }catch(e){} });
          lfos.forEach(l => { try{ l.stop(); }catch(e){} });
        }
      };
    } else if (key === 'chimes') {
      // Generative Wind Chimes scheduling
      const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]; // Pentatonic C5 - C6
      
      const triggerChime = () => {
        if (!audioCtxRef.current || !isPlaying) return;
        const chimeFreq = scale[Math.floor(Math.random() * scale.length)];
        const chimeGain = ctx.createGain();
        
        chimeGain.gain.setValueAtTime(0, ctx.currentTime);
        chimeGain.gain.linearRampToValueAtTime(volumes.chimes * 0.15, ctx.currentTime + 0.02);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4.5);
        
        // Two slightly detuned oscillators for chime metallic vibration
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        
        osc1.type = 'sine';
        osc1.frequency.value = chimeFreq;
        
        osc2.type = 'sine';
        osc2.frequency.value = chimeFreq + 1.8; // detuned

        osc1.connect(chimeGain);
        osc2.connect(chimeGain);
        chimeGain.connect(masterGainRef.current);

        osc1.start();
        osc2.start();
        
        osc1.stop(ctx.currentTime + 5.0);
        osc2.stop(ctx.currentTime + 5.0);
      };

      // Set up random interval timer for chimes
      const interval = setInterval(() => {
        if (Math.random() > 0.45) {
          triggerChime();
        }
      }, 2500);

      chimeIntervalRef.current = interval;

      sourceNode = {
        stop: () => {
          if (chimeIntervalRef.current) {
            clearInterval(chimeIntervalRef.current);
            chimeIntervalRef.current = null;
          }
        }
      };
    }

    nodesRef.current[key] = { source: sourceNode, gain: gainNode };
  };

  const stopSound = (key) => {
    if (nodesRef.current[key]) {
      try {
        nodesRef.current[key].source.stop();
      } catch (e) {}
      delete nodesRef.current[key];
    }
  };

  const handleVolumeChange = (key, val) => {
    initAudio();
    const numericVolume = parseFloat(val);
    setVolumes(prev => ({ ...prev, [key]: numericVolume }));

    if (isPlaying) {
      if (numericVolume > 0 && !nodesRef.current[key]) {
        startSound(key);
      } else if (numericVolume === 0 && nodesRef.current[key]) {
        stopSound(key);
      } else if (nodesRef.current[key]) {
        nodesRef.current[key].gain.gain.setValueAtTime(numericVolume, audioCtxRef.current.currentTime);
      }
    }
  };

  const togglePlayback = () => {
    initAudio();
    if (isPlaying) {
      Object.keys(volumes).forEach(key => stopSound(key));
      setIsPlaying(false);
      setSleepTimer(null);
      if (chimeIntervalRef.current) {
        clearInterval(chimeIntervalRef.current);
        chimeIntervalRef.current = null;
      }
    } else {
      setIsPlaying(true);
      Object.entries(volumes).forEach(([key, vol]) => {
        if (vol > 0) {
          startSound(key);
        }
      });
    }
  };

  // Format sleep timer display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const soundsList = [
    { key: 'white', name: 'White Noise', icon: <Radio size={16} /> },
    { key: 'pink', name: 'Pink Noise', icon: <Radio size={16} style={{ opacity: 0.7 }} /> },
    { key: 'brown', name: 'Brown Noise', icon: <Radio size={16} style={{ opacity: 0.5 }} /> },
    { key: 'binaural', name: 'Binaural Beats (Theta)', icon: <Waves size={16} style={{ color: '#a855f7' }} /> },
    { key: 'rain', name: 'Simulated Rain', icon: <CloudRain size={16} style={{ color: '#00f0ff' }} /> },
    { key: 'ocean', name: 'Ocean Waves', icon: <Waves size={16} style={{ color: '#00f0ff' }} /> },
    { key: 'cosmo', name: 'Deep Space Cosmo', icon: <Moon size={16} style={{ color: '#d8b4fe' }} /> },
    { key: 'crickets', name: 'Forest Night Crickets', icon: <Trees size={16} style={{ color: '#39ff14' }} /> },
    { key: 'singingbowl', name: 'Tibetan Singing Bowl', icon: <Sparkles size={16} style={{ color: '#fbbf24' }} /> },
    { key: 'chimes', name: 'Generative Wind Chimes', icon: <Wind size={16} style={{ color: '#fb7185' }} /> },
  ];

  return (
    <div className="card glow-primary">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Ambient Sound Mixer</h2>
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Mix synthesized loops for deep sleep</p>
        </div>
        <button 
          className={`play-toggle ${isPlaying ? 'playing' : ''}`}
          onClick={togglePlayback}
          aria-label={isPlaying ? 'Pause Ambient Mixer' : 'Play Ambient Mixer'}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
        </button>
      </div>

      {/* Timer & Master Volume controls */}
      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '14px', marginBottom: '18px', border: '1px solid var(--glass-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Volume2 size={16} style={{ color: 'var(--color-text-muted)' }} />
            <span style={{ fontSize: '12px', fontWeight: 500 }}>Master Volume</span>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--color-accent)', fontWeight: 600 }}>{Math.round(masterVolume * 100)}%</span>
        </div>
        <input 
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={masterVolume}
          onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
          style={{ width: '100%', marginBottom: '16px', accentColor: 'var(--color-accent)' }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={16} style={{ color: 'var(--color-text-muted)' }} />
            <span style={{ fontSize: '12px', fontWeight: 500 }}>Sleep Timer</span>
          </div>
          {timerSecondsLeft > 0 && (
            <span style={{ fontSize: '12px', color: '#ff4500', fontWeight: 'bold', animation: 'pulse 1s infinite' }}>
              {formatTime(timerSecondsLeft)} left
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '6px', marginTop: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          {[0.1, 15, 30, 45, 60, 90].map(mins => (
            <button
              key={mins}
              onClick={() => {
                initAudio();
                setSleepTimer(sleepTimer === mins ? null : mins);
              }}
              style={{
                background: sleepTimer === mins ? 'var(--color-primary)' : 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                padding: '6px 10px',
                fontSize: '11px',
                color: '#fff',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                fontWeight: sleepTimer === mins ? 'bold' : 'normal'
              }}
            >
              {mins === 0.1 ? '6s Test' : `${mins} min`}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {soundsList.map(sound => (
          <div key={sound.key} className="sound-row">
            <div className="sound-info">
              <span style={{ color: volumes[sound.key] > 0 ? 'var(--color-accent)' : 'inherit' }}>
                {sound.icon}
              </span>
              <span style={{ fontSize: '13px', fontWeight: 500 }}>{sound.name}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Volume2 size={13} style={{ color: 'var(--color-text-muted)' }} />
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volumes[sound.key]}
                onChange={(e) => handleVolumeChange(sound.key, e.target.value)}
                className="sound-slider"
              />
              <span style={{ fontSize: '11px', width: '24px', textAlign: 'right', color: 'var(--color-text-muted)' }}>
                {Math.round(volumes[sound.key] * 100)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
