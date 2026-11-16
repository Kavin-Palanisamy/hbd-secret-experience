import React from 'react';
import { motion } from 'motion/react';
import { AlertCircle, Headphones, Sparkles, Flame, HeartCrack, Smile } from 'lucide-react';
import { globalAudio } from '../../utils/audioManager';

interface DisclaimerProps {
  onAccept: () => void;
}

export const Disclaimer: React.FC<DisclaimerProps> = ({ onAccept }) => {
  const handleStart = () => {
    globalAudio.unlockAudio();
    globalAudio.playTap();
    onAccept();
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-black relative select-none">
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30rem] h-[30rem] bg-purple-900/20 rounded-full blur-[140px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-w-lg w-full rounded-3xl bg-zinc-950/90 border border-purple-500/30 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl text-center overflow-hidden"
      >
        <div className="flex items-center justify-center gap-2 mb-4">
          <AlertCircle className="w-4 h-4 text-amber-400" />
          <span className="text-[11px] font-mono tracking-[0.3em] uppercase text-amber-400">
            A SMALL DISCLAIMER
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-white mb-4 tracking-wide">
          ATTENTION RECIPIENT
        </h1>

        <p className="text-xs sm:text-sm text-zinc-300 font-sans mb-6">
          This experience contains:
        </p>

        {/* Warning bullets */}
        <div className="space-y-3 mb-6 text-left max-w-xs mx-auto text-xs sm:text-sm font-sans">
          <div className="flex items-center gap-3 text-zinc-200 p-2 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
            <span>Unexpected surprises.</span>
          </div>
          <div className="flex items-center gap-3 text-zinc-200 p-2 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <Flame className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Personal memories.</span>
          </div>
          <div className="flex items-center gap-3 text-zinc-200 p-2 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <Smile className="w-4 h-4 text-pink-400 shrink-0" />
            <span>Some embarrassing moments.</span>
          </div>
          <div className="flex items-center gap-3 text-zinc-200 p-2 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Unlimited fun.</span>
          </div>
          <div className="flex items-center gap-3 text-zinc-200 p-2 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <HeartCrack className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Possible emotional damage.</span>
          </div>
        </div>

        {/* Headphones tip */}
        <div className="flex items-center justify-center gap-2 text-xs text-purple-300 mb-6 bg-purple-950/40 border border-purple-500/20 py-2.5 px-4 rounded-full max-w-sm mx-auto">
          <Headphones className="w-4 h-4 text-purple-400 shrink-0" />
          <span>Please stay alone or use headphones.</span>
        </div>

        <p className="text-xs text-zinc-400 font-mono tracking-widest uppercase mb-6">
          This experience contains SIX CHAPTERS.
          <br />
          <span className="text-white font-bold text-sm mt-1 inline-block">Are you ready?</span>
        </p>

        {/* Accept Button */}
        <button
          onClick={handleStart}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs sm:text-sm tracking-[0.2em] uppercase transition-all duration-300 shadow-xl shadow-purple-500/25 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          I ACCEPT THE CONSEQUENCES
        </button>
      </motion.div>
    </div>
  );
};

