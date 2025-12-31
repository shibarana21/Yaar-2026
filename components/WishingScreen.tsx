
import { GoogleGenAI } from "@google/genai";
import React, { useEffect, useCallback, useState, useRef } from 'react';

// Declaration for canvas-confetti which is loaded via CDN in index.html
declare var confetti: any;

interface WishingScreenProps {
  name: string;
  onReset: () => void;
}

const WishingScreen: React.FC<WishingScreenProps> = ({ name, onReset }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isMuted, setIsMuted] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [showCopyToast, setShowCopyToast] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const musicGainNodeRef = useRef<GainNode | null>(null);
  const audioLoopTimeoutRef = useRef<number | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);

  // Countdown Logic
  useEffect(() => {
    const target = new Date('2026-01-01T00:00:00');
    const timer = setInterval(() => {
      const now = new Date();
      const diff = target.getTime() - now.getTime();
      
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60)
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Periodic Shake Logic
  useEffect(() => {
    const shakeInterval = setInterval(() => {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 2000); 
    }, 5000);
    return () => clearInterval(shakeInterval);
  }, []);

  // Festive Chime Synthesis
  const playCelebrationChime = useCallback(() => {
    if (!audioContextRef.current || isMuted) return;
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 arpeggio

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);
      
      g.gain.setValueAtTime(0, now + i * 0.1);
      g.gain.linearRampToValueAtTime(0.3, now + i * 0.1 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.6);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.7);
    });
  }, [isMuted]);

  // Optimized Fireworks Sound Synthesis using preloaded buffer
  const playFireworksSound = useCallback(() => {
    if (!audioContextRef.current || isMuted || !noiseBufferRef.current) return;
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    
    const buffer = noiseBufferRef.current;

    const playCrackle = (delay: number, volume: number) => {
      if (!audioContextRef.current) return;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const g = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2500, ctx.currentTime + delay);
      filter.Q.setValueAtTime(1, ctx.currentTime + delay);

      g.gain.setValueAtTime(0, ctx.currentTime + delay);
      g.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.3);
      
      noise.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      noise.start(ctx.currentTime + delay);
      noise.stop(ctx.currentTime + delay + 0.4);
    };

    // Trigger explosive bursts
    for (let i = 0; i < 30; i++) {
      playCrackle(Math.random() * 1.5, 0.5 + Math.random() * 0.5);
    }
  }, [isMuted]);

  // High-Energy EDM Party Track Synthesis
  const initAudio = useCallback(() => {
    if (audioContextRef.current) {
        if (audioContextRef.current.state === 'suspended') {
            audioContextRef.current.resume();
        }
        return;
    };
    
    try {
      const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
      if (!AudioContextClass) return;
      
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      // Pre-load white noise buffer for fireworks
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBufferRef.current = buffer;

      const musicGain = ctx.createGain();
      musicGain.gain.setValueAtTime(0.15, ctx.currentTime);
      musicGain.connect(ctx.destination);
      musicGainNodeRef.current = musicGain;

      const playKick = (time: number) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.frequency.setValueAtTime(180, time);
        osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.4);
        g.gain.setValueAtTime(1.5, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.4);
        osc.connect(g);
        g.connect(musicGain);
        osc.start(time);
        osc.stop(time + 0.4);
      };

      const playClap = (time: number) => {
        const noise = ctx.createBufferSource();
        const b = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
        const d = b.getChannelData(0);
        for(let i=0; i<d.length; i++) d[i] = Math.random()*2-1;
        noise.buffer = b;
        const g = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1200, time);
        g.gain.setValueAtTime(0.6, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
        noise.connect(filter);
        filter.connect(g);
        g.connect(musicGain);
        noise.start(time);
        noise.stop(time + 0.1);
      };

      const playHat = (time: number) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(10000, time);
        g.gain.setValueAtTime(0.06, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
        osc.connect(g);
        g.connect(musicGain);
        osc.start(time);
        osc.stop(time + 0.05);
      };

      const playSynth = (freq: number, time: number, type: OscillatorType = 'sawtooth') => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, time);
        g.gain.setValueAtTime(0.18, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
        osc.connect(g);
        g.connect(musicGain);
        osc.start(time);
        osc.stop(time + 0.3);
      };

      const bpm = 128;
      const step = 60 / bpm / 2; // 1/8th notes
      let startTime = ctx.currentTime + 0.1;
      
      const schedule = () => {
        if (!audioContextRef.current || audioContextRef.current.state === 'closed') return;
        
        for (let i = 0; i < 16; i++) {
          const time = startTime + i * step;
          if (i % 4 === 0) playKick(time);
          if (i % 8 === 4) playClap(time);
          if (i % 2 === 1) playHat(time);
          
          const melody = [329.63, 392.00, 440.00, 523.25, 587.33, 523.25, 440.00, 392.00, 
                          329.63, 329.63, 392.00, 440.00, 523.25, 659.25, 587.33, 523.25];
          
          if (i % 2 === 0 || i % 3 === 0) {
            playSynth(melody[i], time, i % 4 === 0 ? 'square' : 'sawtooth');
          }
        }
        
        startTime += 16 * step;
        audioLoopTimeoutRef.current = window.setTimeout(schedule, 16 * step * 1000 - 50);
      };
      
      schedule();
    } catch (e) {
      console.warn("Audio Context setup failed:", e);
    }
  }, []);

  const triggerMainConfetti = useCallback(() => {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 200,
        spread: 120,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#f59e0b', '#3b82f6', '#ec4899', '#ffffff', '#22d3ee']
      });
      playFireworksSound();
    }
  }, [playFireworksSound]);

  useEffect(() => {
    initAudio();
    // Play the specific festive entry chime
    playCelebrationChime();
    triggerMainConfetti();

    const handleInteraction = () => {
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
      triggerMainConfetti();
      document.removeEventListener('click', handleInteraction);
    };
    document.addEventListener('click', handleInteraction);
    
    const timer = setTimeout(triggerMainConfetti, 1200);

    return () => {
      document.removeEventListener('click', handleInteraction);
      clearTimeout(timer);
      if (audioLoopTimeoutRef.current) clearTimeout(audioLoopTimeoutRef.current);
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    };
  }, [initAudio, triggerMainConfetti, playCelebrationChime]);

  const toggleMute = () => {
    const newMuteState = !isMuted;
    setIsMuted(newMuteState);
    
    const funnySilence = [
      "Neighbors are calling the cops! 🚔 Silence Mode: ON! 🤐",
      "DJ is taking a break to eat samosas! 🥟 Music: PAUSED.",
      "Speaker exploded! 💥 Just kidding, just muted it.",
      "The vibe check failed. Re-calibrating silence... 🤫"
    ];
    
    const funnyParty = [
      `DJ ${name} just dropped the hottest beat of 2026! 🎧🔥`,
      "Vibe level: 1000%! 🚀 Let's gooooo! 🕺💃",
      "Warning: This music is too fire for normal humans! 🔥🔥",
      "Party mode unlocked! Even the aliens are dancing now! 👽🛸"
    ];

    const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

    if (newMuteState) {
      alert(pick(funnySilence));
    } else {
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume().catch(() => {});
      }
      alert(pick(funnyParty));
    }
  };

  useEffect(() => {
    if (musicGainNodeRef.current && audioContextRef.current) {
      const ctx = audioContextRef.current;
      musicGainNodeRef.current.gain.setTargetAtTime(isMuted ? 0 : 0.15, ctx.currentTime, 0.1);
    }
  }, [isMuted]);

  const getShareData = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?n=${encodeURIComponent(name)}`;
    const title = `Happy New Year 2026 from ${name}!`;
    const text = `Hey! 🎊 See the special 2026 New Year surprise from ${name}! Click here 👇\n\n${shareUrl}`;
    return { shareUrl, text, title };
  };

  const handleNativeShare = async () => {
    const { title, text, shareUrl } = getShareData();
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        triggerMainConfetti();
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.debug("Share API handled interaction");
        }
      }
    } else {
      handleWhatsAppShare();
    }
  };

  const handleWhatsAppShare = () => {
    triggerMainConfetti();
    const { text } = getShareData();
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleFacebookShare = () => {
    const { shareUrl } = getShareData();
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(facebookUrl, '_blank');
  };

  const handleInstagramInstruction = () => {
    alert("📸 Insta Magic: Screenshot this screen and tag your best friends in your story! 🥳");
  };

  const handleCopyLink = () => {
    const { shareUrl } = getShareData();
    navigator.clipboard.writeText(shareUrl).then(() => {
      setShowCopyToast(true);
      setTimeout(() => setShowCopyToast(false), 2000);
    }).catch(() => {
      alert("Magic Link: " + shareUrl);
    });
  };

  return (
    <div className="relative">
      {/* DJ Toggle Button */}
      <button 
        onClick={toggleMute}
        aria-label={isMuted ? "Turn On Music" : "Turn Off Music"}
        className="fixed top-6 right-6 z-50 flex items-center gap-2 py-2 px-4 rounded-full glass border border-white/20 shadow-lg hover:bg-white/10 active:scale-90 transition-all group"
      >
        <div className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-all ${isMuted ? 'bg-slate-700' : 'bg-yellow-500 animate-spin-slow'}`}>
          {isMuted ? (
            <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
          ) : (
            <svg className="w-5 h-5 fill-slate-900" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5s2.01-4.5 4.5-4.5 4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"/></svg>
          )}
        </div>
        <span className="text-xs font-bold text-white tracking-widest uppercase group-hover:text-yellow-400 transition-colors">
          {isMuted ? 'DJ Off' : 'DJ On'}
        </span>
      </button>

      {/* Copied Toast */}
      {showCopyToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-yellow-400 text-slate-900 font-bold px-6 py-2 rounded-full shadow-xl animate-bounce z-50">
          Link Copied! 📋
        </div>
      )}

      <div className="glass p-8 md:p-12 rounded-[40px] shadow-2xl text-center space-y-8 animate-in fade-in zoom-in duration-700">
        <div className="space-y-4">
          <p className="text-xl md:text-2xl font-light text-white/70">
            To You and Your Family
          </p>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-indigo-300 to-emerald-300 drop-shadow-sm">
            HAPPY NEW YEAR
          </h1>
        </div>

        <div className="py-6 flex flex-col items-center">
          <p className="cursive text-2xl md:text-3xl text-yellow-200/90 mb-2 opacity-80">
            A Special Message for
          </p>
          <div className="inline-block relative">
            <div className="absolute inset-0 bg-yellow-500/20 blur-3xl rounded-full scale-150 animate-pulse"></div>
            <h2 className="gold-text text-6xl md:text-8xl font-black tracking-wide break-words px-4 leading-tight relative z-10">
              {name}
            </h2>
          </div>
          <div className="mt-6">
            <h3 className="text-7xl md:text-9xl font-black text-cyan-400 drop-shadow-[0_0_25px_rgba(34,211,238,0.7)]">
              2026
            </h3>
          </div>
        </div>

        <div className="space-y-8">
          <p className="text-xl md:text-2xl font-semibold text-white/90 italic">
            Party Mode: ON! 🕺🔥
          </p>

          <div className="flex flex-col gap-6">
            <div className="space-y-3">
              <button
                onClick={handleNativeShare}
                className={`btn-3d w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-300 hover:to-orange-400 text-slate-900 font-black py-5 px-6 rounded-2xl shadow-lg shadow-yellow-500/30 text-xl flex items-center justify-center gap-2 group ${isShaking ? 'animate-shake' : ''}`}
              >
                <span className="group-hover:scale-110 transition-transform">Invite Friends 🎁</span>
              </button>
              <p className="text-sm font-bold text-yellow-400 animate-pulse">
                शेयर करें वरना 2026 में फोन गर्म होगा! 😂🔥
              </p>
            </div>

            <div className="flex items-center justify-center gap-6">
              <button 
                onClick={handleWhatsAppShare}
                className="w-14 h-14 rounded-full bg-[#25D366] flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all animate-pulse-icon border-2 border-white/20"
                title="Share on WhatsApp"
              >
                <svg className="w-7 h-7 fill-white" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.187-2.59-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793 0-.853.448-1.271.607-1.444.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.088.275.073.376-.043.101-.116.433-.506.548-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z"/></svg>
              </button>

              <button 
                onClick={handleInstagramInstruction}
                className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all border-2 border-white/20"
                title="Instagram Tip"
              >
                <svg className="w-7 h-7 fill-white" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.334 3.608 1.308.975.975 1.247 2.242 1.308 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.334 2.633-1.308 3.608-.975.975-2.242 1.247-3.608 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.334-3.608-1.308-.975-.975-1.247-2.242-1.308-3.608-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.062-1.366.334-2.633 1.308-3.608.975-.975 2.242-1.247 3.608-1.308 1.266-.058 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948s.014 3.667.072 4.947c.2 4.337 2.617 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072s3.667-.014 4.947-.072c4.337-.2 6.78-2.617 6.98-6.98.058-1.281.072-1.689.072-4.948s-.014-3.667-.072-4.947c-.2-4.338-2.617-6.78-6.98-6.98-1.281-.059-1.689-.073-4.948-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.791-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.209-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </button>

              <button 
                onClick={handleFacebookShare}
                className="w-14 h-14 rounded-full bg-[#1877F2] flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all border-2 border-white/20"
                title="Share on Facebook"
              >
                <svg className="w-7 h-7 fill-white" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12.073-12-12.073s-12 5.446-12 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385h-3.047v-3.469h3.047v-2.642c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953h-1.514c-1.491 0-1.95.925-1.95 1.874v2.249h3.328l-.532 3.469h-2.796v8.385c5.737-.9 10.125-5.864 10.125-11.854z"/></svg>
              </button>

              <button 
                onClick={handleCopyLink}
                className="w-14 h-14 rounded-full bg-slate-700 flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all border-2 border-white/20"
                title="Copy Magic Link"
              >
                <svg className="w-7 h-7 fill-white" viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
              </button>
            </div>

            <button
              onClick={onReset}
              className="w-full bg-white/5 hover:bg-white/10 text-white/50 font-medium py-3 px-8 rounded-xl border border-white/10 active:scale-95 transition-all text-sm mt-4"
            >
              Create Your Own New Year Magic
            </button>
          </div>
        </div>

        {/* Live Countdown */}
        <div className="pt-6 border-t border-white/10">
          <p className="text-xs uppercase tracking-widest text-white/40 mb-3 font-semibold">Counting down to 2026</p>
          <div className="flex justify-center gap-4 text-white/80">
            <div className="flex flex-col">
              <span className="text-xl font-bold">{timeLeft.days}</span>
              <span className="text-[10px] uppercase opacity-50">Days</span>
            </div>
            <div className="text-xl font-bold opacity-30">:</div>
            <div className="flex flex-col">
              <span className="text-xl font-bold">{timeLeft.hours}</span>
              <span className="text-[10px] uppercase opacity-50">Hours</span>
            </div>
            <div className="text-xl font-bold opacity-30">:</div>
            <div className="flex flex-col">
              <span className="text-xl font-bold">{timeLeft.minutes}</span>
              <span className="text-[10px] uppercase opacity-50">Mins</span>
            </div>
            <div className="text-xl font-bold opacity-30">:</div>
            <div className="flex flex-col">
              <span className="text-xl font-bold">{timeLeft.seconds}</span>
              <span className="text-[10px] uppercase opacity-50">Secs</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WishingScreen;
