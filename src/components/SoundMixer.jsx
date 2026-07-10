import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Play, Pause, Waves, Flame, CloudRain, Trees, Wind, Radio } from 'lucide-react';

export default function SoundMixer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volumes, setVolumes] = useState({
    white: 0,
    pink: 0,
    brown: 0,
    binaural: 0,
    rain: 0.3,
    ocean: 0.2,
  });

  const audioCtxRef = useRef(null);
  const nodesRef = useRef({});

  // Initialize Web Audio Context
  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  // Sound generator functions using Web Audio API
  const createNoiseNode = (type) => {
    const ctx = audioCtxRef.current;
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0; // for brown filter
    // Paul Kellet's refined pink noise filter state
    let b0 = 0.0, b1 = 0.0, b2 = 0.0, b3 = 0.0, b4 = 0.0, b5 = 0.0, b6 = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'white') {
        output[i] = white;
      } else if (type === 'pink') {
        // Paul Kellet's refined pink noise filter
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        output[i] = pink * 0.11; // compensation/normalization
      } else if (type === 'brown') {
        // Brown noise (red noise) integration filter
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5; // compensation
      }
    }

    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;
    return noiseNode;
  };

  const startSound = (key) => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;

    // Create gain node for individual volume
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(volumes[key], ctx.currentTime);
    gainNode.connect(ctx.destination);

    let sourceNode;

    if (key === 'white' || key === 'pink' || key === 'brown') {
      sourceNode = createNoiseNode(key);
      sourceNode.connect(gainNode);
      sourceNode.start();
    } else if (key === 'binaural') {
      // Binaural beats: 2 oscillators (left and right channel)
      const merger = ctx.createChannelMerger(2);
      
      const oscL = ctx.createOscillator();
      oscL.frequency.value = 100; // Carrier frequency Left (100Hz)
      const gainL = ctx.createGain();
      
      const oscR = ctx.createOscillator();
      oscR.frequency.value = 104; // Carrier frequency Right (104Hz -> 4Hz Theta beat)
      const gainR = ctx.createGain();

      oscL.connect(gainL).connect(merger, 0, 0);
      oscR.connect(gainR).connect(merger, 0, 1);
      merger.connect(gainNode);

      oscL.start();
      oscR.start();

      sourceNode = {
        stop: () => {
          oscL.stop();
          oscR.stop();
        }
      };
    } else if (key === 'rain' || key === 'ocean') {
      // Synthesizing rain/ocean using filtered noise and auto-modulation LFOs
      const noise = createNoiseNode('pink');
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      
      if (key === 'rain') {
        filter.frequency.value = 800;
        noise.connect(filter).connect(gainNode);
        noise.start();
        sourceNode = noise;
      } else {
        // Ocean: LFO modulating the filter frequency to simulate waves
        filter.frequency.value = 400;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.08; // Wave cycle: 12 seconds
        
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 300; // Modulation depth
        
        lfo.connect(lfoGain).connect(filter.frequency);
        noise.connect(filter).connect(gainNode);
        
        noise.start();
        lfo.start();
        
        sourceNode = {
          stop: () => {
            noise.stop();
            lfo.stop();
          }
        };
      }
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
      // Stop all playing nodes
      Object.keys(volumes).forEach(key => stopSound(key));
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      // Start nodes for non-zero volumes
      Object.entries(volumes).forEach(([key, vol]) => {
        if (vol > 0) {
          startSound(key);
        }
      });
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      Object.keys(volumes).forEach(key => stopSound(key));
    };
  }, []);

  const soundsList = [
    { key: 'white', name: 'White Noise', icon: <Radio size={18} /> },
    { key: 'pink', name: 'Pink Noise', icon: <Radio size={18} style={{ opacity: 0.7 }} /> },
    { key: 'brown', name: 'Brown Noise', icon: <Radio size={18} style={{ opacity: 0.5 }} /> },
    { key: 'binaural', name: 'Binaural Beats (Theta)', icon: <Waves size={18} /> },
    { key: 'rain', name: 'Simulated Rain', icon: <CloudRain size={18} /> },
    { key: 'ocean', name: 'Ocean Waves', icon: <Waves size={18} /> },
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {soundsList.map(sound => (
          <div key={sound.key} className="sound-row">
            <div className="sound-info">
              <span style={{ color: volumes[sound.key] > 0 ? 'var(--color-accent)' : 'inherit' }}>
                {sound.icon}
              </span>
              <span style={{ fontSize: '14px', fontWeight: 500 }}>{sound.name}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Volume2 size={14} style={{ color: 'var(--color-text-muted)' }} />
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
