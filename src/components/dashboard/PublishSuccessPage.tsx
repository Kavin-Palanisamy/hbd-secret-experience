import React, { useState, useEffect } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  PartyPopper,
  Sparkles,
  Share2,
  Gift,
  ArrowRight,
  RotateCcw,
  QrCode,
  Heart,
  MessageCircle,
  Send,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { birthdayApi } from '../../services/birthdayApi';
import { BirthdayConfig } from '../../types/birthday';

interface PublishSuccessPageProps {
  birthdayId: string;
  onNavigate: (path: string) => void;
}

export const PublishSuccessPage: React.FC<PublishSuccessPageProps> = ({
  birthdayId,
  onNavigate,
}) => {
  const [copied, setCopied] = useState(false);
  const [config, setConfig] = useState<BirthdayConfig | null>(null);

  const fullShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/birthday/${birthdayId}`
      : `/birthday/${birthdayId}`;

  useEffect(() => {
    // Fire celebratory confetti on mount
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.55 },
      colors: ['#a855f7', '#ec4899', '#f59e0b', '#3b82f6', '#10b981'],
    });

    // Attempt to load birthday details for personalized display
    birthdayApi
      .getBirthday(birthdayId)
      .then((data) => setConfig(data))
      .catch(() => {});
  }, [birthdayId]);

  const handleCopy = () => {
    navigator.clipboard.writeText(fullShareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const recipientName = config?.recipientName || 'Your Special One';
  const senderName = config?.senderName || 'You';

  const shareText = encodeURIComponent(
    `🎂 A special six-chapter birthday surprise has been prepared for ${recipientName}! Open it here: ${fullShareUrl}`
  );

  return (
    <div className="min-h-screen w-full bg-black text-white relative overflow-hidden select-none flex flex-col justify-center items-center p-4 sm:p-6">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38rem] h-[38rem] bg-gradient-to-r from-purple-900/25 via-pink-900/20 to-amber-900/20 rounded-full blur-[140px] pointer-events-none" />

      <main className="relative z-10 max-w-xl w-full text-center">
        {/* Celebration Badge */}
        <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 p-[2px] mb-6 shadow-2xl shadow-purple-500/25">
          <div className="w-full h-full bg-zinc-950 rounded-3xl flex items-center justify-center">
            <PartyPopper className="w-8 h-8 sm:w-10 sm:h-10 text-amber-400 animate-bounce" />
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-[11px] font-mono uppercase tracking-widest mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Birthday Surprise Published & Ready</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-cinzel font-black tracking-wide text-white mb-2">
          READY TO MAKE {recipientName.toUpperCase()}&apos;S DAY!
        </h1>

        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-md mx-auto mb-8">
          The interactive six-chapter experience is permanently saved and ready. Share the link below with {recipientName} on any mobile or desktop browser.
        </p>

        {/* Share Link Card */}
        <div className="p-6 rounded-3xl bg-zinc-950/85 border border-purple-500/40 backdrop-blur-xl shadow-2xl mb-6 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
              Permanent Invitation Link
            </span>
            <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Online
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl bg-zinc-900 border border-zinc-800 mb-4">
            <div className="flex-1 px-3 py-2 font-mono text-xs text-purple-300 truncate select-all">
              {fullShareUrl}
            </div>
            <button
              onClick={handleCopy}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-cinzel font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition cursor-pointer shadow-md shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Action Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => onNavigate(`/birthday/${birthdayId}`)}
              className="py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-cinzel font-bold text-xs tracking-wider uppercase transition flex items-center justify-center gap-2 cursor-pointer border border-zinc-700"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              <span>Open Experience</span>
            </button>

            <a
              href={`https://wa.me/?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-cinzel font-bold text-xs tracking-wider uppercase transition flex items-center justify-center gap-2 shadow-md"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Share via WhatsApp</span>
            </a>
          </div>

          {/* Social icons row */}
          <div className="mt-4 pt-4 border-t border-zinc-900 flex items-center justify-center gap-3 text-xs font-mono text-zinc-400">
            <span>Also share on:</span>
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(fullShareUrl)}&text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-400 transition"
            >
              Telegram
            </a>
            <span>•</span>
            <a
              href={`https://twitter.com/intent/tweet?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-sky-400 transition"
            >
              X / Twitter
            </a>
            <span>•</span>
            <a
              href={`mailto:?subject=${encodeURIComponent(`A birthday surprise for ${recipientName}!`)}&body=${shareText}`}
              className="hover:text-amber-400 transition"
            >
              Email
            </a>
          </div>
        </div>

        {/* Secondary Navigation Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => onNavigate('/create')}
            className="w-full sm:w-auto py-3 px-6 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs tracking-wider uppercase transition cursor-pointer shadow-lg hover:scale-105"
          >
            Create Another Birthday Surprise
          </button>
          <button
            onClick={() => onNavigate('/')}
            className="w-full sm:w-auto py-3 px-6 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-cinzel text-xs tracking-wider uppercase transition cursor-pointer border border-zinc-800"
          >
            Back to Home
          </button>
        </div>
      </main>
    </div>
  );
};

