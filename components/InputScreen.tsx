
import React, { useState, useRef, useEffect } from 'react';

interface InputScreenProps {
  onMagic: (name: string) => void;
}

const InputScreen: React.FC<InputScreenProps> = ({ onMagic }) => {
  const [name, setName] = useState('');
  const [isMagicLoading, setIsMagicLoading] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Pre-warm the AudioContext
  useEffect(() => {
    const initCtx = () => {
      const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
      if (AudioContextClass && !audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
    };
    window.addEventListener('touchstart', initCtx, { once: true });
    window.addEventListener('mousedown', initCtx, { once: true });
  }, []);

  const playInstantStartSound = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
        audioCtxRef.current = new AudioContextClass();
      }
      
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      // "Magic Whoosh" sound
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.4);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {
      console.warn("Audio unlock failed:", e);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Immediate Audio Play (First line of interaction)
    playInstantStartSound();

    if (!name.trim()) {
      alert('Please enter your name!');
      return;
    }

    // 2. Immediate UI Feedback
    setIsMagicLoading(true);

    // 3. Trigger Transition (Slight delay for the "Loading" feel and sound punch)
    // This delay is intentional to show the "Loading Magic" state and let the audio finish its swell
    setTimeout(() => {
      onMagic(name.trim());
    }, 600); // Increased slightly for better visual feedback of the "Magic" happening
  };

  return (
    <div className="relative">
      {/* Funny Loading Overlay - Dismissive and Non-blocking */}
      {isMagicLoading && (
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="bg-yellow-400 text-slate-900 px-6 py-2 rounded-full font-black text-sm shadow-xl flex items-center gap-2 whitespace-nowrap border-2 border-white/20">
            <span className="animate-pulse">✨</span> 
            Mixing Pixie Dust... 
            <span className="animate-pulse">✨</span>
          </div>
        </div>
      )}

      <div className="glass p-10 rounded-[40px] shadow-2xl text-center space-y-8 transform transition-all hover:scale-[1.01] border-white/10 relative overflow-hidden">
        {/* Subtle glow effect when loading */}
        {isMagicLoading && (
          <div className="absolute inset-0 bg-yellow-400/5 animate-pulse pointer-events-none" />
        )}

        <div className="space-y-3">
          <h2 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-lg">Create Your Magic</h2>
          <p className="text-white/50 text-base font-light">Type your name to reveal a 2026 New Year surprise</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="relative">
            <input
              type="text"
              id="userName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isMagicLoading}
              placeholder="Enter your name here..."
              className="w-full px-8 py-5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-white/20 focus:outline-none focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400/40 transition-all text-center text-2xl font-semibold shadow-inner"
              maxLength={20}
              autoComplete="off"
            />
          </div>

          <button
            type="submit"
            disabled={isMagicLoading}
            className={`btn-3d w-full bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-500 hover:from-yellow-200 hover:via-amber-300 hover:to-orange-400 text-slate-900 font-black py-5 px-8 rounded-2xl shadow-xl shadow-yellow-500/20 active:scale-95 transition-all text-2xl tracking-tight ${isMagicLoading ? 'opacity-90 grayscale-[0.5]' : ''}`}
          >
            {isMagicLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-6 w-6 text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Magic Incoming...
              </span>
            ) : (
              'See the Magic ✨'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default InputScreen;
