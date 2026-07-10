import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, Key, Sparkles, Wand2, Download, Trash } from 'lucide-react';

export default function AISleepCoach() {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('deepsleep_chat_history');
      return saved ? JSON.parse(saved) : [
        { role: 'ai', text: "Hello! I am your DeepSleep AI Coach. I have analyzed your recent sleep stage splits, movement tracking, and snore events. Ask me about your sleep analytics or dictate your Dream Journal!" }
      ];
    } catch (e) {
      console.warn("Corrupted chat history. Resetting history logs.", e);
      return [
        { role: 'ai', text: "Hello! I am your DeepSleep AI Coach. I have analyzed your recent sleep stage splits, movement tracking, and snore events. Ask me about your sleep analytics or dictate your Dream Journal!" }
      ];
    }
  });
  const [inputText, setInputText] = useState('');
  const [apiKey, setApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(!localStorage.getItem('gemini_api_key'));
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Persist chat messages
  useEffect(() => {
    localStorage.setItem('deepsleep_chat_history', JSON.stringify(messages));
  }, [messages]);

  // Initialize Web Speech API for voice transcribing
  useEffect(() => {
    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'en-US';

        rec.onstart = () => setIsRecording(true);
        rec.onend = () => setIsRecording(false);
        rec.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          setInputText(prev => prev + ' ' + transcript);
        };
        recognitionRef.current = rec;
      }
    } catch (err) {
      console.warn("Speech recognition not supported or blocked in this webview:", err);
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Try using Chrome.");
      return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const saveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
    setShowKeyInput(false);
  };

  const handleSend = async (textToSend = inputText) => {
    if (!textToSend.trim()) return;

    // Add user message
    const userMsg = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    // Read local history sessions for context injection
    const sessionsRaw = localStorage.getItem('sleep_sessions') || '[]';
    let sessionsSummary = '';
    try {
      const sessions = JSON.parse(sessionsRaw);
      const validSessions = Array.isArray(sessions) 
        ? sessions.filter(s => s && typeof s.duration === 'number' && typeof s.quality === 'number') 
        : [];

      if (validSessions.length > 0) {
        const avgDur = (validSessions.reduce((a, b) => a + b.duration, 0) / validSessions.length).toFixed(1);
        const avgScore = Math.round(validSessions.reduce((a, b) => a + b.quality, 0) / validSessions.length);
        const avgEff = Math.round(validSessions.reduce((a, b) => a + (b.efficiency || 80), 0) / validSessions.length);
        const totalSnores = validSessions.reduce((a, b) => a + (b.snoreCount || 0), 0);
        sessionsSummary = `User Sleep Context: Calculated from ${validSessions.length} nights. Average Sleep Duration: ${avgDur}h, Average Sleep Score: ${avgScore}%, Sleep Efficiency: ${avgEff}%. Total snoring events detected: ${totalSnores}. Deep sleep percentage: ${validSessions[validSessions.length-1]?.deepPct || 25}%.`;
      } else {
        sessionsSummary = 'User has not tracked any active sleep sessions yet.';
      }
    } catch(e) {
      sessionsSummary = 'User sleep sessions data is unavailable.';
    }

    // Call Gemini API or fallback
    if (apiKey.trim()) {
      try {
        // Filter messages to build the contents array, starting only from the first user message
        const historyMessages = messages.filter((msg, idx) => {
          if (idx === 0 && msg.role === 'ai') return false;
          return true;
        });

        const contents = historyMessages.map(msg => ({
          role: msg.role === 'ai' ? 'model' : 'user',
          parts: [{ text: msg.text }]
        }));

        contents.push({
          role: 'user',
          parts: [{ text: textToSend }]
        });

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: contents,
              systemInstruction: {
                parts: [{
                  text: `You are DeepSleep AI, an elite sleep doctor, psychologist, and health coach. Provide concise, premium advice. Help with: sleep quality, fatigue score improvements, sleep stage ratios, and sound snoring issues. Here is the user sleep statistics history: ${sessionsSummary}`
                }]
              }
            })
          }
        );
        const data = await response.json();
        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I was unable to retrieve a response. Please check your API key.";
        setMessages(prev => [...prev, { role: 'ai', text: aiText }]);
      } catch (err) {
        console.error(err);
        setMessages(prev => [...prev, { role: 'ai', text: "Error connecting to Gemini API. Make sure your internet connection is active and your API Key is correct." }]);
      }
    } else {
      // Simulate local heuristic responses using the actual user stats summary when no key is set
      setTimeout(() => {
        let reply = "I'm running in demo mode. Add your free Gemini API key above for custom advice! Analyzing your sleep stats: ";
        const text = textToSend.toLowerCase();
        
        reply += sessionsSummary + " ";
        
        if (text.includes('coffee') || text.includes('caffeine')) {
          reply += "Caffeine cutoff should be strictly set 10 hours before bed. Your deep sleep levels are directly impacted.";
        } else if (text.includes('dream') || text.includes('dreamt')) {
          reply += "Dreams usually happen during REM sleep. Your average REM duration indicates healthy cognitive processing.";
        } else if (text.includes('snore') || text.includes('snoring')) {
          reply += "Snore tracking indicates active throat vibrations. Sleeping on your side and raising the pillow can significantly reduce snoring.";
        } else {
          reply += "Your stats show regular sleep cycles. Ensure a cold, dark room environment to optimize sleep scores.";
        }
        
        setMessages(prev => [...prev, { role: 'ai', text: reply }]);
      }, 800);
    }
    setIsLoading(false);
  };

  const exportChat = () => {
    const text = messages.map(msg => `[${msg.role.toUpperCase()}]: ${msg.text}\n\n`).join('');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deepsleep_journal_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearChat = () => {
    if (confirm("Are you sure you want to clear your AI conversation?")) {
      setMessages([
        { role: 'ai', text: "Hello! I am your DeepSleep AI Coach. I have analyzed your recent sleep stage splits, movement tracking, and snore events. Ask me about your sleep analytics or dictate your Dream Journal!" }
      ]);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="card glow-primary" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={18} style={{ color: 'var(--color-accent)' }} />
            AI Sleep Coach & Insights
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Gemini-powered sleep doctor and transcriber</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={exportChat}
            style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
            title="Export Dream Journal"
          >
            <Download size={18} />
          </button>
          <button 
            onClick={clearChat}
            style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
            title="Clear Chat Logs"
          >
            <Trash size={18} />
          </button>
          <button 
            onClick={() => setShowKeyInput(!showKeyInput)}
            style={{ background: 'none', border: 'none', color: apiKey ? 'var(--color-accent)' : 'var(--color-text-muted)', cursor: 'pointer' }}
            title="Configure API Key"
          >
            <Key size={18} />
          </button>
        </div>
      </div>

      {showKeyInput && (
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <input
            type="password"
            placeholder="Paste Free Gemini API Key..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            style={{ flexGrow: 1, background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '12px', outline: 'none' }}
          />
          <button 
            className="btn-primary" 
            style={{ padding: '8px 14px', fontSize: '12px' }}
            onClick={() => saveApiKey(apiKey)}
          >
            Save
          </button>
        </div>
      )}

      <div className="chat-container">
        <div className="chat-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-bubble ${msg.role}`}>
              {msg.text}
            </div>
          ))}
          {isLoading && (
            <div className="chat-bubble ai" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Wand2 size={14} className="spinning" style={{ animation: 'spin 1.5s linear infinite' }} />
              Thinking...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="chat-input-row">
          <button 
            onClick={toggleRecording}
            style={{
              background: isRecording ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--glass-border)',
              borderRadius: '12px',
              width: '46px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: isRecording ? '#ef4444' : 'var(--color-text-main)',
              boxShadow: isRecording ? '0 0 10px rgba(239, 68, 68, 0.3)' : 'none'
            }}
            title="Dictate Dream"
          >
            {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          <input
            type="text"
            className="chat-input"
            placeholder={isRecording ? "Listening..." : "Ask AI or tell your dream..."}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
          />
          <button 
            className="btn-primary" 
            style={{ padding: '0 16px', borderRadius: '12px' }}
            onClick={() => handleSend()}
            disabled={isLoading}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
