import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, Pause, Video, Mic, Images, Eye, Sparkles, Volume2, ShieldCheck } from 'lucide-react';
import { BirthdayConfig } from '../../types/birthday';

interface DashboardPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: BirthdayConfig;
  onProceedToPublish: () => void;
}

export const DashboardPreviewModal: React.FC<DashboardPreviewModalProps> = ({
  isOpen,
  onClose,
  config,
  onProceedToPublish,
}) => {
  const [activeTab, setActiveTab] = useState<number>(config.starIntro?.photoUrl ? 0 : 1);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);

  if (!isOpen) return null;

  const playPreviewAudio = (url: string) => {
    if (playingAudio === url) {
      setPlayingAudio(null);
    } else {
      setPlayingAudio(url);
      const audio = new Audio(url);
      audio.onended = () => setPlayingAudio(null);
      audio.play().catch(() => setPlayingAudio(null));
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-4xl max-h-[90vh] rounded-3xl bg-zinc-950 border border-purple-500/40 shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
            <div className="flex items-center gap-2.5">
              <Eye className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="text-sm sm:text-base font-cinzel font-bold text-white tracking-wide">
                  Experience Preview & Verification
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Inspect the six chapters and media before sharing with {config.recipientName || 'recipient'}.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chapter Tabs */}
          <div className="flex border-b border-zinc-800 bg-zinc-950 px-4 overflow-x-auto gap-2 py-2">
            <button
              key="ch-tab-0"
              onClick={() => setActiveTab(0)}
              className={`px-3 py-1.5 rounded-xl text-xs font-cinzel font-semibold whitespace-nowrap transition cursor-pointer ${
                activeTab === 0
                  ? 'bg-amber-500 text-zinc-950 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              ★ Star Intro
            </button>
            {[1, 2, 3, 4, 5, 6].map((ch) => (
              <button
                key={`ch-tab-${ch}`}
                onClick={() => setActiveTab(ch)}
                className={`px-3 py-1.5 rounded-xl text-xs font-cinzel font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeTab === ch
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                }`}
              >
                Chapter 0{ch}
              </button>
            ))}
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {/* Star Portrait Intro Preview */}
            {activeTab === 0 && (
              <div className="space-y-4 max-w-xl mx-auto text-center py-4">
                <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase">
                  OPENING SEQUENCE • STAR PORTRAIT REVEAL
                </span>
                <h2 className="text-xl sm:text-2xl font-cinzel text-white uppercase tracking-wider">
                  {config.starIntro?.title || 'THE ONE AND ONLY'} —{' '}
                  <span className="text-amber-400">
                    {config.starIntro?.recipientName || config.recipientName || '[RECIPIENT]'}
                  </span>
                </h2>
                <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                  {config.starIntro?.subtitle || 'THE UNIVERSE CELEBRATES YOU.'}
                </p>

                {config.starIntro?.photoUrl ? (
                  <div className="mx-auto w-44 h-56 rounded-2xl overflow-hidden border border-amber-400/40 bg-black shadow-xl">
                    <img
                      src={config.starIntro.photoUrl}
                      alt="Star Portrait"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-zinc-900/40 border border-dashed border-rose-500/40 text-xs text-rose-300">
                    Portrait photograph missing. Upload a photo in Birthday Star Intro before publishing.
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2">
                  {config.starIntro?.introMusicUrl && (
                    <button
                      onClick={() => playPreviewAudio(config.starIntro!.introMusicUrl!)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-mono cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Test Intro Music</span>
                    </button>
                  )}
                  {config.starIntro?.titleRevealSoundUrl && (
                    <button
                      onClick={() => playPreviewAudio(config.starIntro!.titleRevealSoundUrl!)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-mono cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Test Title Reveal SFX</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Chapter 1 Preview */}
            {activeTab === 1 && (
              <div className="space-y-4 max-w-xl mx-auto text-center py-4">
                <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase">
                  CHAPTER 01 • THE REVEAL
                </span>
                <h2 className="text-2xl sm:text-3xl font-cinzel text-white">
                  HAPPY BIRTHDAY, {config.recipientName || '[RECIPIENT]'}!
                </h2>
                <div className="p-5 rounded-2xl bg-zinc-900/80 border border-amber-500/30 text-amber-100 text-sm leading-relaxed">
                  "{config.birthdayWish || config.chapter1.birthdayWish || 'Personalized wish goes here...'}"
                </div>
                {config.chapter1.additionalMessage && (
                  <p className="text-xs text-zinc-400 italic">
                    Note: "{config.chapter1.additionalMessage}"
                  </p>
                )}
                {config.chapter1.celebrationSoundUrl && (
                  <button
                    onClick={() => playPreviewAudio(config.chapter1.celebrationSoundUrl!)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-mono"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Test Chapter 1 Celebration Sound</span>
                  </button>
                )}
              </div>
            )}

            {/* Chapter 2 Preview */}
            {activeTab === 2 && (
              <div className="space-y-4 max-w-xl mx-auto text-center py-4">
                <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase">
                  CHAPTER 02 • MAKE A WISH
                </span>
                <h2 className="text-2xl font-cormorant text-white">
                  "Close your eyes. Make a wish. Now blow the candle!"
                </h2>
                <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-300 space-y-2">
                  <p>✨ 3D Birthday Cake with realistic flickering flame</p>
                  <p>🎙️ Real-time microphone breath detection active</p>
                  <p>💨 Smoke animations upon blowing or manual tap</p>
                </div>
                {config.chapter2.candleCelebrationSoundUrl && (
                  <button
                    onClick={() => playPreviewAudio(config.chapter2.candleCelebrationSoundUrl!)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-mono"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Test Candle Extinguish Audio</span>
                  </button>
                )}
              </div>
            )}

            {/* Chapter 3 Preview */}
            {activeTab === 3 && (
              <div className="space-y-4 max-w-2xl mx-auto">
                <div className="text-center">
                  <span className="text-[11px] font-mono tracking-widest text-pink-400 uppercase">
                    CHAPTER 03 • THE SURPRISE VIDEO
                  </span>
                  <h2 className="text-xl sm:text-2xl font-cinzel text-white mt-1">
                    Wait... Somebody has a message for you.
                  </h2>
                </div>

                {config.chapter3.videoUrl ? (
                  <div className="rounded-2xl overflow-hidden bg-black border border-zinc-800 shadow-xl">
                    <video
                      src={config.chapter3.videoUrl}
                      controls
                      className="w-full max-h-72 object-contain"
                    />
                    {config.chapter3.caption && (
                      <p className="p-3 text-xs text-zinc-300 text-center bg-zinc-900 border-t border-zinc-800">
                        {config.chapter3.caption}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl bg-zinc-900/40 border border-dashed border-rose-500/40 text-center text-xs text-rose-300">
                    No video uploaded yet. Please upload a surprise video before publishing!
                  </div>
                )}
              </div>
            )}

            {/* Chapter 4 Preview */}
            {activeTab === 4 && (
              <div className="space-y-4 max-w-xl mx-auto text-center py-4">
                <span className="text-[11px] font-mono tracking-widest text-purple-400 uppercase">
                  CHAPTER 04 • A VOICE FROM THE HEART
                </span>
                <h2 className="text-xl sm:text-2xl font-cinzel text-white">
                  Some words are better heard.
                </h2>

                {config.chapter4.audioUrl ? (
                  <div className="p-6 rounded-2xl bg-zinc-900/80 border border-purple-500/30 space-y-4">
                    <audio src={config.chapter4.audioUrl} controls className="w-full" />
                    {config.chapter4.caption && (
                      <p className="text-xs text-purple-300 font-sans italic">
                        "{config.chapter4.caption}"
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl bg-zinc-900/40 border border-dashed border-rose-500/40 text-center text-xs text-rose-300">
                    No voice recording uploaded yet. Please upload Chapter 4 audio!
                  </div>
                )}
              </div>
            )}

            {/* Chapter 5 Preview */}
            {activeTab === 5 && (
              <div className="space-y-4">
                <div className="text-center">
                  <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase">
                    CHAPTER 05 • OUR MEMORIES
                  </span>
                  <h2 className="text-xl sm:text-2xl font-cinzel text-white mt-1">
                    Six Defining Moments
                  </h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {config.chapter5.memories.map((mem, i) => (
                    <div
                      key={`preview-mem-${i}`}
                      className="rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 flex flex-col"
                    >
                      <div className="h-32 bg-zinc-950 flex items-center justify-center overflow-hidden">
                        {mem.imageUrl ? (
                          <img
                            src={mem.imageUrl}
                            alt={mem.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[11px] text-zinc-400">Photo missing</span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <div className="flex items-center justify-between text-[10px] text-amber-400 font-mono mb-0.5">
                          <span>0{i + 1}</span>
                          <span>{mem.date}</span>
                        </div>
                        <h4 className="text-xs font-semibold text-white truncate">
                          {mem.title || 'Untitled Memory'}
                        </h4>
                        <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5">
                          {mem.description || 'No description provided'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Chapter 6 Preview */}
            {activeTab === 6 && (
              <div className="space-y-4 max-w-xl mx-auto text-center py-4">
                <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase">
                  CHAPTER 06 • THE FINAL THANK YOU
                </span>
                <h2 className="text-2xl font-cinzel text-white">
                  AND THAT'S A WRAP!
                </h2>
                <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 text-zinc-200 text-sm leading-relaxed">
                  "{config.thankYouMessage || config.chapter6.thankYouMessage || 'Thank you message...'}"
                </div>
                <div className="text-xs text-zinc-400 font-mono space-y-1">
                  <p>CREATED BY: <span className="text-amber-400 font-bold">{config.senderName || config.chapter6.senderName}</span></p>
                  {config.chapter6.specialThanks && (
                    <p>SPECIAL THANKS: <span className="text-purple-300">{config.chapter6.specialThanks}</span></p>
                  )}
                </div>
                {config.chapter6.finalMusicUrl && (
                  <button
                    onClick={() => playPreviewAudio(config.chapter6.finalMusicUrl!)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-mono"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Test Finale Soundtrack</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Footer Controls */}
          <div className="p-4 border-t border-zinc-800 bg-zinc-900/70 flex items-center justify-between">
            <span className="text-xs text-zinc-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Preview mode verified</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition cursor-pointer"
              >
                Close Preview
              </button>
              <button
                onClick={onProceedToPublish}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs tracking-wider uppercase transition cursor-pointer shadow-lg"
              >
                Publish Experience
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

