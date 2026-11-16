import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, ExternalLink, Sparkles, X, PartyPopper } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  birthdayId: string;
  shareableUrl: string;
  recipientName: string;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  isOpen,
  onClose,
  birthdayId,
  shareableUrl,
  recipientName,
}) => {
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      // Trigger festive confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#a855f7', '#ec4899', '#f59e0b', '#3b82f6'],
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const fullShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${shareableUrl}`
      : shareableUrl;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullShareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenExperience = () => {
    window.open(shareableUrl, '_blank');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg rounded-3xl bg-zinc-950 border border-purple-500/40 p-6 sm:p-8 text-center shadow-2xl overflow-hidden"
        >
          {/* Background Ambient Glow */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-gradient-to-b from-purple-500/20 via-pink-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-white bg-zinc-900/60 hover:bg-zinc-800 transition"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Icon Badge */}
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 p-[2px] mb-5 shadow-lg shadow-purple-500/20">
            <div className="w-full h-full bg-zinc-950 rounded-2xl flex items-center justify-center">
              <PartyPopper className="w-8 h-8 text-amber-400 animate-bounce" />
            </div>
          </div>

          <span className="inline-block px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-[11px] font-mono uppercase tracking-widest text-amber-300 mb-3">
            Published Successfully
          </span>

          <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white tracking-wide mb-2">
            YOUR BIRTHDAY EXPERIENCE IS READY!
          </h2>

          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto mb-6">
            A unique cinematic celebration has been permanently prepared for{' '}
            <span className="text-amber-300 font-semibold">{recipientName}</span>. Share the link below on any device!
          </p>

          {/* Link box */}
          <div className="flex items-center gap-2 p-2 rounded-xl bg-zinc-900 border border-zinc-800 mb-6 text-left">
            <div className="flex-1 px-3 py-1 font-mono text-xs text-purple-300 truncate select-all">
              {fullShareUrl}
            </div>
            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shrink-0 cursor-pointer shadow-md"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'COPIED!' : 'COPY'}</span>
            </button>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handleCopy}
              className="w-full py-3 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-zinc-500 text-white text-xs font-cinzel font-bold tracking-wider uppercase transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Copy className="w-4 h-4 text-amber-400" />
              <span>COPY SHAREABLE LINK</span>
            </button>

            <button
              onClick={handleOpenExperience}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs tracking-wider uppercase transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-500/25"
            >
              <ExternalLink className="w-4 h-4" />
              <span>PREVIEW EXPERIENCE</span>
            </button>
          </div>

          <p className="mt-5 text-[11px] text-zinc-400 font-mono">
            Unique Experience ID: <span className="text-zinc-300">{birthdayId}</span>
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

