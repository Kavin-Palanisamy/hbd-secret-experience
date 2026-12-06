import React from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Gift, Sparkles } from 'lucide-react';
import { globalAudio } from '../../utils/audioManager';

export interface CreditsOutroProps {
  onReplay: () => void;
  onCreateForSomeone?: () => void;
  reducedMotion?: boolean;
}

export const CreditsOutro: React.FC<CreditsOutroProps> = ({
  onReplay,
  onCreateForSomeone,
  reducedMotion = false,
}) => {
  const handleReplay = () => {
    globalAudio.playTap();
    onReplay();
  };

  const handleCreate = () => {
    globalAudio.playTap();
    if (onCreateForSomeone) {
      onCreateForSomeone();
    } else {
      window.history.pushState({}, '', '/create');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const inner = (
    <div className="w-full max-w-2xl mx-auto px-6 pt-10 pb-20 sm:pt-12 sm:pb-24 text-center flex flex-col items-center">
      <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent mb-5" />

      <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/25 text-amber-300 text-[10px] font-mono tracking-[0.28em] uppercase mb-3">
        <Sparkles className="w-3 h-3 text-amber-400" />
        <span>POST-CREDITS</span>
      </div>

      <h2 className="font-cinzel font-semibold text-xl sm:text-3xl tracking-[0.24em] text-zinc-300 uppercase mb-1.5">
        THE STORY ENDS HERE...
      </h2>

      <p className="font-cinzel font-black text-2xl sm:text-4xl tracking-[0.16em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100 drop-shadow-[0_0_28px_rgba(251,191,36,0.35)] mb-7">
        BUT THE MEMORIES STAY FOREVER.
      </p>

      <div className="w-full max-w-md flex flex-col gap-3.5">
        <button
          type="button"
          onClick={handleReplay}
          className="w-full py-4 px-6 rounded-full bg-zinc-950 hover:bg-zinc-900 border border-amber-400/45 hover:border-amber-300 text-amber-200 hover:text-white font-cinzel font-bold text-xs sm:text-sm tracking-[0.18em] uppercase transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer shadow-lg"
        >
          <RotateCcw className="w-4 h-4 text-amber-400" />
          <span>REPLAY THE BIRTHDAY EXPERIENCE</span>
        </button>

        <button
          type="button"
          onClick={handleCreate}
          className="w-full py-4 px-6 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-zinc-950 font-cinzel font-black text-xs sm:text-sm tracking-[0.18em] uppercase transition-all duration-300 shadow-[0_0_35px_rgba(251,191,36,0.3)] hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Gift className="w-4 h-4" />
          <span>CREATE A BIRTHDAY SURPRISE FOR SOMEONE ELSE</span>
        </button>
      </div>
    </div>
  );

  if (reducedMotion) {
    return inner;
  }

  return (
    <motion.section
      initial={{ opacity: 0.7 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="w-full"
    >
      {inner}
    </motion.section>
  );
};
