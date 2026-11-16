import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { Chapter1Config } from '../../types/birthday';
import { globalAudio } from '../../utils/audioManager';
import { Fireworks } from '../effects/Fireworks';
import confetti from 'canvas-confetti';

interface ChapterOneProps {
  config: Chapter1Config;
  recipientName: string;
  birthdayWish: string;
  onNext: () => void;
}

export const ChapterOne: React.FC<ChapterOneProps> = ({
  config,
  recipientName,
  birthdayWish,
  onNext,
}) => {
  const [progress, setProgress] = useState<number>(0);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [isHolding, setIsHolding] = useState<boolean>(false);
  const [showFireworks, setShowFireworks] = useState<boolean>(false);

  const holdIntervalRef = useRef<number | null>(null);
  const celebrationFiredRef = useRef<boolean>(false);

  const finalName = config.recipientName || recipientName || 'Birthday Legend';
  const finalWish = config.birthdayWish || birthdayWish;

  const startHold = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (isUnlocked) return;

    setIsHolding(true);
    globalAudio.playTap();

    const startTime = Date.now();
    const duration = 2200; // 2.2 seconds to charge 0 -> 100%

    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);

    holdIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const current = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(current);

      if (current >= 100) {
        clearInterval(holdIntervalRef.current!);
        holdIntervalRef.current = null;
        triggerUnlock();
      }
    }, 20);
  };

  const endHold = () => {
    if (isUnlocked) return;
    setIsHolding(false);
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    // Reset progress smoothly
    setProgress(0);
  };

  const triggerUnlock = () => {
    if (celebrationFiredRef.current) return;
    celebrationFiredRef.current = true;

    setIsHolding(false);
    setIsUnlocked(true);
    setShowFireworks(true);

    // Play celebration sound: sender uploaded or fallback
    globalAudio.playCelebration(config.celebrationSoundUrl);

    // Confetti burst
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.5 },
      colors: ['#f59e0b', '#ec4899', '#a855f7', '#6366f1', '#10b981'],
    });
  };

  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-black select-none overflow-hidden">
      {/* Visual Fireworks */}
      <Fireworks active={showFireworks} />

      {/* Ambient Radial Gradient */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[34rem] h-[34rem] bg-gradient-to-r from-purple-900/25 via-pink-900/20 to-amber-900/20 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-xl w-full text-center">
        {/* Step Indicator */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/25 text-amber-300 text-[11px] font-mono tracking-[0.25em] uppercase mb-4"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>CHAPTER 01</span>
        </motion.div>

        {/* Identity Confirmed Tag */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="flex items-center justify-center gap-1.5 text-xs text-emerald-400 font-mono tracking-widest uppercase mb-2"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>IDENTITY CONFIRMED</span>
        </motion.div>

        {/* Happy Birthday Name */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25 }}
          className="text-3xl sm:text-5xl font-cinzel font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-200 to-purple-200 uppercase mb-4"
        >
          HAPPY BIRTHDAY
          <br />
          <span className="text-amber-400 drop-shadow-[0_0_25px_rgba(251,191,36,0.5)]">
            {finalName}
          </span>
        </motion.h1>

        {/* Main Content Area: Locked vs Unlocked */}
        <AnimatePresence mode="wait">
          {!isUnlocked ? (
            <motion.div
              key="locked-state"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center mt-6"
            >
              <p className="text-xs sm:text-sm text-zinc-400 font-mono tracking-wider uppercase mb-8">
                Your birthday wish is locked.
                <br />
                <span className="text-zinc-200 font-bold">PRESS AND HOLD TO UNLOCK.</span>
              </p>

              {/* Large Interactive Hold Button */}
              <div
                onMouseDown={startHold}
                onMouseUp={endHold}
                onMouseLeave={endHold}
                onTouchStart={startHold}
                onTouchEnd={endHold}
                onTouchCancel={endHold}
                className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full flex items-center justify-center cursor-pointer touch-none"
              >
                {/* Outer Ring Progress SVG */}
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="44%"
                    className="stroke-zinc-800"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="44%"
                    className="stroke-amber-400 transition-all duration-75"
                    strokeWidth="8"
                    strokeDasharray="276"
                    strokeDashoffset={276 - (276 * progress) / 100}
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>

                {/* Glowing Core */}
                <div
                  className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center transition-all duration-300 ${
                    isHolding
                      ? 'bg-amber-500/30 scale-105 shadow-[0_0_50px_rgba(251,191,36,0.6)]'
                      : 'bg-zinc-900/90 hover:bg-zinc-800 shadow-[0_0_30px_rgba(0,0,0,0.8)]'
                  } border border-amber-500/40`}
                >
                  <Lock className={`w-8 h-8 sm:w-10 sm:h-10 mb-2 ${isHolding ? 'text-amber-300 animate-pulse' : 'text-zinc-400'}`} />
                  <span className="font-mono text-xs font-bold tracking-widest text-white">
                    {progress > 0 ? `${progress}%` : 'HOLD'}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-sans mt-0.5">
                    {isHolding ? 'CHARGING...' : 'TAP & HOLD'}
                  </span>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="unlocked-state"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mt-6 flex flex-col items-center"
            >
              {/* Unlocked message card */}
              <div className="w-full rounded-3xl bg-zinc-950/80 border border-amber-400/40 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-amber-500/10 mb-6 text-left">
                <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-3 uppercase tracking-widest">
                  <Unlock className="w-4 h-4 text-amber-400" />
                  <span>Personalized Birthday Wish Unlocked</span>
                </div>

                <div className="font-cormorant text-xl sm:text-2xl text-amber-50 leading-relaxed italic mb-4 font-light">
                  "{finalWish}"
                </div>

                {config.additionalMessage && (
                  <p className="text-xs text-zinc-400 font-sans border-t border-zinc-800/80 pt-3">
                    <span className="text-zinc-300 font-medium">Note:</span> {config.additionalMessage}
                  </p>
                )}
              </div>

              {/* Next Chapter Button */}
              <button
                onClick={() => {
                  globalAudio.playChapterTransition();
                  onNext();
                }}
                className="py-3.5 px-8 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs sm:text-sm tracking-[0.2em] uppercase transition-all duration-300 shadow-xl shadow-purple-500/30 flex items-center gap-2 cursor-pointer hover:scale-105"
              >
                <span>CONTINUE TO CHAPTER 02</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

