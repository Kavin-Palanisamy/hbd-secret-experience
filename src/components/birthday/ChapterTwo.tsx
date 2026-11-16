import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Mic, Wind, Sparkles, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { Chapter2Config } from '../../types/birthday';
import { useBlowDetection } from '../../hooks/useBlowDetection';
import { globalAudio } from '../../utils/audioManager';
import confetti from 'canvas-confetti';

interface ChapterTwoProps {
  config: Chapter2Config;
  onNext: () => void;
}

export const ChapterTwo: React.FC<ChapterTwoProps> = ({ config, onNext }) => {
  const [isExtinguished, setIsExtinguished] = useState<boolean>(false);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);

  const handleCandleBlown = () => {
    if (isExtinguished) return;
    setIsExtinguished(true);

    // Play optional celebration or default fanfare
    globalAudio.playCelebration(config.candleCelebrationSoundUrl);

    // Confetti celebration
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 },
      colors: ['#f59e0b', '#ec4899', '#8b5cf6', '#10b981'],
    });

    setTimeout(() => {
      setShowCelebration(true);
    }, 900);
  };

  const { isListening, hasPermission, errorMessage, startListening, stopListening } =
    useBlowDetection(handleCandleBlown);

  const handleManualBlow = () => {
    stopListening();
    globalAudio.playTap();
    handleCandleBlown();
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-black select-none overflow-hidden">
      {/* Background Lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] bg-amber-900/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-xl w-full text-center flex flex-col items-center">
        {/* Chapter 02 Tag */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/25 text-amber-300 text-[11px] font-mono tracking-[0.25em] uppercase mb-4"
        >
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>CHAPTER 02</span>
        </motion.div>

        {/* Display Text Required */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-1 mb-8"
        >
          <h2 className="text-xl sm:text-2xl font-cinzel font-light text-zinc-300 tracking-widest uppercase">
            CLOSE YOUR EYES.
          </h2>
          <h2 className="text-2xl sm:text-3xl font-cinzel font-bold text-amber-300 tracking-wider uppercase">
            MAKE A WISH.
          </h2>
          <h1 className="text-3xl sm:text-4xl font-cinzel font-black text-white tracking-wide uppercase drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            NOW BLOW THE CANDLE!
          </h1>
        </motion.div>

        {/* Realistic Birthday Cake Graphic */}
        <div className="relative w-64 sm:w-80 flex flex-col items-center justify-end my-6">
          {/* Glowing Candle Flame & Wick */}
          <div className="relative flex flex-col items-center mb-0 z-20">
            {!isExtinguished ? (
              <div className="relative flex flex-col items-center cursor-pointer group" onClick={handleManualBlow}>
                {/* Flame */}
                <motion.div
                  animate={{
                    scale: [1, 1.08, 0.95, 1.05, 1],
                    rotate: [-1, 2, -2, 1, 0],
                  }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                  className="relative w-5 h-8 bg-gradient-to-t from-amber-500 via-orange-400 to-yellow-100 rounded-full blur-[0.6px] shadow-[0_0_25px_rgba(251,191,36,1)] flex items-center justify-center group-hover:scale-125 transition-transform"
                >
                  <div className="w-2 h-4 bg-white rounded-full opacity-90 -translate-y-0.5" />
                </motion.div>
                {/* Wick */}
                <div className="w-[2px] h-3 bg-zinc-400 -mt-0.5" />
              </div>
            ) : (
              /* Smoke Animation rising from wick */
              <div className="flex flex-col items-center h-11 justify-end">
                <motion.div
                  initial={{ opacity: 0.8, y: 0, scale: 0.8 }}
                  animate={{ opacity: 0, y: -28, scale: 1.8 }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  className="w-2 h-4 bg-zinc-400/60 rounded-full blur-[1px]"
                />
                <div className="w-[2px] h-3 bg-zinc-600" />
              </div>
            )}

            {/* Candle Body */}
            <div className="w-4 h-16 rounded-t-sm bg-gradient-to-b from-amber-100 via-amber-200 to-amber-300 shadow-md border-x border-amber-300/40 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            </div>
          </div>

          {/* Top Cake Tier */}
          <div className="relative w-44 sm:w-52 h-16 rounded-2xl bg-gradient-to-r from-zinc-800 via-zinc-700 to-zinc-800 border border-amber-500/30 shadow-[0_4px_20px_rgba(0,0,0,0.8)] flex items-center justify-center z-10 -mt-1">
            {/* Icing frosting edge */}
            <div className="absolute top-0 inset-x-0 h-3 bg-amber-200/90 rounded-t-2xl shadow-sm" />
            <span className="font-cinzel text-xs tracking-widest text-amber-300 font-bold uppercase">
              Make A Wish
            </span>
          </div>

          {/* Bottom Cake Tier */}
          <div className="relative w-60 sm:w-72 h-20 -mt-2 rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 border border-amber-500/20 shadow-[0_12px_35px_rgba(0,0,0,0.9)] flex items-center justify-center">
            <div className="absolute top-0 inset-x-0 h-2.5 bg-amber-400/30 rounded-t-2xl" />
            {/* Cake Plate */}
            <div className="absolute -bottom-3 inset-x-[-14px] h-5 rounded-full bg-gradient-to-r from-amber-700/60 via-amber-400 to-amber-700/60 border border-amber-300/50 shadow-xl" />
          </div>
        </div>

        {/* Interaction Controls */}
        <div className="mt-8 flex flex-col items-center gap-3 w-full max-w-sm">
          {!isExtinguished ? (
            <>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {/* Microphone Button */}
                {!isListening && (
                  <button
                    onClick={startListening}
                    className="px-5 py-3 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-amber-400/50 text-amber-200 text-xs font-cinzel font-bold tracking-wider uppercase transition flex items-center gap-2 cursor-pointer shadow-lg hover:border-amber-400"
                  >
                    <Mic className="w-4 h-4 text-amber-400" />
                    <span>BLOW VIA MICROPHONE</span>
                  </button>
                )}

                {/* Manual Fallback Blow Button */}
                <button
                  onClick={handleManualBlow}
                  className="px-5 py-3 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-100 text-xs font-cinzel font-bold tracking-wider uppercase transition flex items-center gap-2 cursor-pointer shadow-lg"
                >
                  <Wind className="w-4 h-4 text-amber-400" />
                  <span>BLOW CANDLE (TAP)</span>
                </button>
              </div>

              {/* Listening feedback */}
              {isListening && (
                <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-400/40 text-amber-200 text-xs font-mono animate-pulse">
                  <Mic className="w-4 h-4 text-amber-400 animate-bounce" />
                  <span>Microphone Active — Blow into your mic!</span>
                </div>
              )}

              {/* Error feedback if denied or unavailable */}
              {errorMessage && (
                <div className="flex items-center gap-1.5 text-xs text-rose-400 font-sans max-w-xs">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMessage} (You can tap the candle or the blow button instead!)</span>
                </div>
              )}
            </>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-4 text-center"
              >
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-cinzel font-bold tracking-wider uppercase">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Wish Recorded Into The Cosmos!</span>
                </div>

                <p className="text-xs text-zinc-400">
                  The flame is extinguished and your wish has been locked in.
                </p>

                {showCelebration && (
                  <button
                    onClick={() => {
                      globalAudio.playChapterTransition();
                      onNext();
                    }}
                    className="mt-2 py-3.5 px-8 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs sm:text-sm tracking-[0.2em] uppercase transition-all duration-300 shadow-xl shadow-purple-500/30 flex items-center gap-2 cursor-pointer hover:scale-105"
                  >
                    <span>CONTINUE TO CHAPTER 03</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
};

