import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BirthdayConfig } from '../../types/birthday';
import { birthdayApi } from '../../services/birthdayApi';
import { globalAudio } from '../../utils/audioManager';
import { HeaderControls } from '../shared/HeaderControls';
import { Disclaimer } from './Disclaimer';
import { StarPortraitReveal } from './StarPortraitReveal';
import { ChapterOne } from './ChapterOne';
import { ChapterTwo } from './ChapterTwo';
import { ChapterThree } from './ChapterThree';
import { ChapterFour } from './ChapterFour';
import { ChapterFive } from './ChapterFive';
import { ChapterSix } from './ChapterSix';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface BirthdayExperienceProps {
  birthdayId?: string;
  draftConfig?: BirthdayConfig;
  onNavigate?: (path: string) => void;
}

export const BirthdayExperience: React.FC<BirthdayExperienceProps> = ({
  birthdayId,
  draftConfig,
  onNavigate,
}) => {
  const [config, setConfig] = useState<BirthdayConfig | null>(draftConfig || null);
  const [isLoading, setIsLoading] = useState<boolean>(!draftConfig);
  const [error, setError] = useState<string | null>(null);
  const [currentChapter, setCurrentChapter] = useState<number>(
    draftConfig?.starIntro?.photoUrl ? -1 : 0
  ); // -1 = Star Portrait Intro, 0 = legacy disclaimer, 1..6 = chapters

  const fetchConfig = async () => {
    if (draftConfig) {
      setConfig(draftConfig);
      setCurrentChapter(draftConfig.starIntro?.photoUrl ? -1 : 0);
      if (draftConfig.globalSounds) {
        globalAudio.setSounds(draftConfig.globalSounds);
      }
      globalAudio.attachGlobalListeners();
      setIsLoading(false);
      return;
    }

    if (!birthdayId) {
      setIsLoading(false);
      setError('No birthday ID provided.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await birthdayApi.getBirthday(birthdayId);
      setConfig(data);
      setCurrentChapter(data.starIntro?.photoUrl ? -1 : 0);
      if (data.globalSounds) {
        globalAudio.setSounds(data.globalSounds);
      }
      globalAudio.attachGlobalListeners();
      setIsLoading(false);
    } catch (err: unknown) {
      setIsLoading(false);
      setError(
        err instanceof Error
          ? err.message
          : `The birthday experience "${birthdayId}" could not be found or loaded.`
      );
    }
  };

  useEffect(() => {
    fetchConfig();
    return () => {
      globalAudio.cleanup();
    };
  }, [birthdayId, draftConfig]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentChapter]);

  const handleCreateForSomeone = () => {
    if (onNavigate) {
      onNavigate('/create');
    } else {
      window.history.pushState({}, '', '/create');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-black text-white select-none">
        <div className="w-12 h-12 rounded-full border-2 border-purple-500/20 border-t-amber-400 animate-spin mb-4" />
        <span className="text-xs font-cinzel tracking-[0.25em] text-zinc-400 uppercase">
          Initializing Birthday Experience...
        </span>
      </div>
    );
  }

  // Error State
  if (error || !config) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-black text-white select-none text-center">
        <div className="max-w-md w-full p-8 rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-cinzel font-bold text-white mb-2">
            Experience Not Found
          </h2>
          <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
            {error || `No birthday configuration exists for ID: ${birthdayId}`}
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchConfig}
              className="px-6 py-2.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-mono flex items-center gap-2 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Connection</span>
            </button>
            {onNavigate && (
              <button
                onClick={() => onNavigate('/')}
                className="px-6 py-2.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-cinzel uppercase tracking-wider transition cursor-pointer"
              >
                Back to Home
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-black text-white overflow-x-clip selection:bg-purple-500/30 selection:text-purple-200">
      {/* Header controls (mute, progress) — hidden during full-screen Star Intro */}
      {currentChapter >= 0 && (
        <HeaderControls
          currentChapter={currentChapter}
          totalChapters={6}
          onReplayIntro={
            config.starIntro?.photoUrl ? () => setCurrentChapter(-1) : undefined
          }
        />
      )}

      <main className="relative z-10 w-full min-h-screen">
        <AnimatePresence mode="wait">
          {currentChapter === -1 && config.starIntro?.photoUrl && (
            <motion.div
              key="star-portrait-intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <StarPortraitReveal
                recipientName={config.starIntro.recipientName || config.recipientName}
                photoUrl={config.starIntro.photoUrl}
                title={config.starIntro.title}
                subtitle={config.starIntro.subtitle}
                introMusicUrl={config.starIntro.introMusicUrl}
                titleRevealSoundUrl={config.starIntro.titleRevealSoundUrl}
                autoStart={Boolean(draftConfig)}
                onComplete={() => setCurrentChapter(1)}
              />
            </motion.div>
          )}

          {currentChapter === 0 && (
            <motion.div
              key="disclaimer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Disclaimer onAccept={() => setCurrentChapter(1)} />
            </motion.div>
          )}

          {currentChapter === 1 && (
            <motion.div
              key="chapter-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <ChapterOne
                config={config.chapter1}
                recipientName={config.recipientName}
                birthdayWish={config.birthdayWish}
                onNext={() => setCurrentChapter(2)}
              />
            </motion.div>
          )}

          {currentChapter === 2 && (
            <motion.div
              key="chapter-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <ChapterTwo
                config={config.chapter2}
                onNext={() => setCurrentChapter(3)}
              />
            </motion.div>
          )}

          {currentChapter === 3 && (
            <motion.div
              key="chapter-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <ChapterThree
                config={config.chapter3}
                onNext={() => setCurrentChapter(4)}
              />
            </motion.div>
          )}

          {currentChapter === 4 && (
            <motion.div
              key="chapter-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <ChapterFour
                config={config.chapter4}
                onNext={() => setCurrentChapter(5)}
              />
            </motion.div>
          )}

          {currentChapter === 5 && (
            <motion.div
              key="chapter-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <ChapterFive
                config={config.chapter5}
                onNext={() => setCurrentChapter(6)}
              />
            </motion.div>
          )}

          {currentChapter === 6 && (
            <motion.div
              key="chapter-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <ChapterSix
                config={config.chapter6}
                recipientName={config.recipientName}
                senderName={config.senderName}
                thankYouMessage={config.thankYouMessage}
                onReplay={() => setCurrentChapter(config.starIntro?.photoUrl ? -1 : 1)}
                onCreateForSomeone={handleCreateForSomeone}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};
