import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  Unlock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Orbit,
  Star,
  Eye,
  EyeOff,
  Wand2,
} from 'lucide-react';
import { Chapter1Config } from '../../types/birthday';
import { globalAudio } from '../../utils/audioManager';
import { audioEngine } from '../../utils/audioEngine';
import {
  birthdayApi,
  Chapter1Manifest,
  CelestialStarNode,
} from '../../services/birthdayApi';
import { Fireworks } from '../effects/Fireworks';
import { ChapterOne3DScene } from './ChapterOne3DScene';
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
  const [starBonus, setStarBonus] = useState<number>(0);
  const [caughtStarIds, setCaughtStarIds] = useState<number[]>([]);
  const [capturedToast, setCapturedToast] = useState<string | null>(null);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [isHolding, setIsHolding] = useState<boolean>(false);
  const [showFireworks, setShowFireworks] = useState<boolean>(false);
  const [burstTrigger, setBurstTrigger] = useState<number>(0);
  const [inspectSceneOnly, setInspectSceneOnly] = useState<boolean>(false);
  const [manifest, setManifest] = useState<Chapter1Manifest | null>(null);

  const holdIntervalRef = useRef<number | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const celebrationFiredRef = useRef<boolean>(false);
  const starBonusRef = useRef<number>(0);

  starBonusRef.current = starBonus;

  const finalName = config.recipientName || recipientName || 'Birthday Legend';
  const finalWish = config.birthdayWish || birthdayWish;

  // Detect birthdayId from route (/birthday/:id) without needing parent prop changes
  const birthdayId = useMemo(() => {
    if (typeof window === 'undefined') return undefined;
    const match = window.location.pathname.match(/^\/birthday\/([^/]+)/);
    return match ? decodeURIComponent(match[1]) : undefined;
  }, []);

  // Load Node.js Celestial Manifest (3D constellation coordinates, seal code, resonance)
  useEffect(() => {
    let active = true;
    birthdayApi
      .getChapter1Manifest(finalName, birthdayId)
      .then((data) => {
        if (active) setManifest(data);
      })
      .catch(() => {
        // Offline / fallback graceful handling — 3D scene still renders default constellation
      });
    return () => {
      active = false;
    };
  }, [finalName, birthdayId]);

  const showStarToast = useCallback((message: string) => {
    setCapturedToast(message);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => {
      setCapturedToast(null);
    }, 2200);
  }, []);

  const triggerUnlock = useCallback(() => {
    if (celebrationFiredRef.current) return;
    celebrationFiredRef.current = true;

    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }

    setIsHolding(false);
    setProgress(100);
    setIsUnlocked(true);
    setShowFireworks(true);
    setBurstTrigger((prev) => prev + 1);

    // Rich Web Audio + custom sound celebration
    audioEngine.stopWishHum();
    audioEngine.playGiftOpen();
    audioEngine.playWishExplosion();
    globalAudio.playCelebration(config.celebrationSoundUrl);

    // Multi-angle confetti eruption
    confetti({
      particleCount: 110,
      spread: 95,
      origin: { y: 0.52 },
      colors: ['#f59e0b', '#ec4899', '#a855f7', '#6366f1', '#10b981'],
    });

    // Persist unlock milestone in Node.js backend
    birthdayApi
      .recordChapter1Spark({
        birthdayId,
        recipientName: finalName,
        eventType: 'unlock_seal',
      })
      .then((telemetry) => {
        setManifest((prev) => (prev ? { ...prev, telemetry } : prev));
      })
      .catch(() => {});
  }, [birthdayId, config.celebrationSoundUrl, finalName]);

  const startHold = useCallback(
    (e?: React.SyntheticEvent) => {
      if (e) e.preventDefault();
      if (celebrationFiredRef.current || isUnlocked) return;

      setIsHolding(true);
      globalAudio.unlockAudio();
      globalAudio.playTap();
      audioEngine.startWishHum();

      const startProgress = starBonusRef.current;
      const startTime = Date.now();
      const remaining = Math.max(5, 100 - startProgress);
      const duration = Math.max(350, (remaining / 100) * 2100);

      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);

      holdIntervalRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startTime;
        const gained = (elapsed / duration) * remaining;
        const current = Math.min(100, Math.floor(startProgress + gained));
        setProgress(current);
        audioEngine.updateWishHum(current / 100);

        if (current >= 100) {
          clearInterval(holdIntervalRef.current!);
          holdIntervalRef.current = null;
          triggerUnlock();
        }
      }, 20);
    },
    [isUnlocked, triggerUnlock]
  );

  const endHold = useCallback(() => {
    if (celebrationFiredRef.current || isUnlocked) return;
    setIsHolding(false);
    audioEngine.stopWishHum();
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    // Keep star bonus charge earned from caught 3D Wish Stars!
    setProgress(starBonusRef.current);
  }, [isUnlocked]);

  const handleStarCatch = useCallback(
    (node: CelestialStarNode) => {
      if (caughtStarIds.includes(node.id)) return;

      globalAudio.unlockAudio();
      audioEngine.playStarCatch();

      setCaughtStarIds((prev) => (prev.includes(node.id) ? prev : [...prev, node.id]));
      showStarToast(`✦ ${node.wishTag} Captured (+20%)`);

      const nextBonus = Math.min(100, starBonusRef.current + 20);
      setStarBonus(nextBonus);
      starBonusRef.current = nextBonus;
      setProgress((prev) => Math.max(prev, nextBonus));

      // Small confetti sparkle at burst moment
      confetti({
        particleCount: 28,
        spread: 55,
        origin: { y: 0.45 },
        colors: [node.colorHex, '#fbbf24', '#ffffff'],
      });

      // Record star catch in Node.js backend
      birthdayApi
        .recordChapter1Spark({
          birthdayId,
          recipientName: finalName,
          eventType: 'star_catch',
        })
        .then((telemetry) => {
          setManifest((prev) => (prev ? { ...prev, telemetry } : prev));
        })
        .catch(() => {});

      if (nextBonus >= 100) {
        triggerUnlock();
      }
    },
    [birthdayId, caughtStarIds, finalName, showStarToast, triggerUnlock]
  );

  const handleExtraSupernova = () => {
    globalAudio.playTap();
    audioEngine.playStarCatch();
    setBurstTrigger((prev) => prev + 1);

    confetti({
      particleCount: 75,
      spread: 100,
      origin: { y: 0.48 },
      colors: ['#fbbf24', '#ec4899', '#a855f7', '#38bdf8', '#ffffff'],
    });

    birthdayApi
      .recordChapter1Spark({
        birthdayId,
        recipientName: finalName,
        eventType: 'firework_burst',
      })
      .then((telemetry) => {
        setManifest((prev) => (prev ? { ...prev, telemetry } : prev));
      })
      .catch(() => {});
  };

  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      audioEngine.stopWishHum();
    };
  }, []);

  const sealCode = manifest?.telemetry.sealCode || 'HBD-CELESTIAL';
  const resonanceHz = manifest?.telemetry.resonanceHz || 528;
  const sparkCount = manifest?.telemetry.sparkCount || 0;
  const blessingTier = manifest?.telemetry.blessingTier || 'Sealed Starlight';

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-black select-none overflow-hidden">
      {/* Real-Time Interactive Three.js 3D Birthday Universe */}
      <ChapterOne3DScene
        progress={progress}
        isHolding={isHolding}
        isUnlocked={isUnlocked}
        constellationNodes={manifest?.constellationNodes || []}
        palette={manifest?.palette}
        burstTrigger={burstTrigger}
        caughtStarIds={caughtStarIds}
        onStarCatch={handleStarCatch}
        onBoxHoldStart={() => startHold()}
        onBoxHoldEnd={endHold}
      />

      {/* Celebratory 2D Overlay Fireworks on Unlock */}
      <Fireworks active={showFireworks} />

      {/* Top Overlay Header (Pointer-events-none wrapper so 3D drag/stars stay clickable) */}
      <div className="relative z-10 pt-16 sm:pt-20 px-4 sm:px-6 text-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1 rounded-full bg-zinc-950/75 border border-amber-400/30 text-amber-300 text-[10px] sm:text-[11px] font-mono tracking-[0.22em] uppercase backdrop-blur-md mb-3"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>CHAPTER 01</span>
          <span className="text-zinc-600">•</span>
          <span className="text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            {sealCode}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="text-3xl sm:text-5xl font-cinzel font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-200 to-purple-200 uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]"
        >
          HAPPY BIRTHDAY{' '}
          <span className="block sm:inline text-amber-400 drop-shadow-[0_0_25px_rgba(251,191,36,0.55)]">
            {finalName}
          </span>
        </motion.h1>

        {/* Live Star Catch Toast / Node.js Resonance Pill */}
        <div className="mt-2.5 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {capturedToast ? (
              <motion.div
                key={capturedToast}
                initial={{ opacity: 0, y: 6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                className="px-4 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-mono tracking-wider backdrop-blur-md shadow-lg"
              >
                {capturedToast}
              </motion.div>
            ) : (
              <motion.div
                key="telemetry"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-zinc-950/60 border border-zinc-800/80 text-[10px] sm:text-xs font-mono text-zinc-400 backdrop-blur-md"
              >
                <span className="flex items-center gap-1 text-purple-300">
                  <Orbit className="w-3 h-3" />
                  {resonanceHz} Hz
                </span>
                <span className="text-zinc-700">|</span>
                <span className="flex items-center gap-1 text-amber-300">
                  <Star className="w-3 h-3" />
                  {sparkCount} {sparkCount === 1 ? 'Spark' : 'Sparks'}
                </span>
                <span className="text-zinc-700">|</span>
                <span className="text-zinc-300">{blessingTier}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Interactive HUD / Unlocked Wish Card */}
      <div className="relative z-20 pb-6 sm:pb-8 px-4 sm:px-6 flex flex-col items-center pointer-events-none">
        <AnimatePresence mode="wait">
          {!isUnlocked ? (
            <motion.div
              key="locked-hud"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="pointer-events-auto max-w-md w-full flex flex-col items-center text-center"
            >
              {/* Interactive 3D Hints */}
              <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-zinc-300">
                <span className="px-2.5 py-1 rounded-full bg-zinc-950/75 border border-zinc-800 backdrop-blur-md">
                  Drag Space to Orbit 3D
                </span>
                <span className="px-2.5 py-1 rounded-full bg-zinc-950/75 border border-amber-500/30 text-amber-300 backdrop-blur-md">
                  Tap 3D Stars ({caughtStarIds.length}/5 Boosted)
                </span>
              </div>

              {/* Hold-to-Unseal Interactive Vault Trigger */}
              <button
                type="button"
                onMouseDown={startHold}
                onMouseUp={endHold}
                onMouseLeave={endHold}
                onTouchStart={startHold}
                onTouchEnd={endHold}
                onTouchCancel={endHold}
                onKeyDown={(e) => {
                  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                    startHold(e);
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    endHold();
                  }
                }}
                className={`relative w-full overflow-hidden rounded-2xl border p-4 sm:p-4.5 backdrop-blur-xl transition-all duration-200 cursor-pointer touch-none ${
                  isHolding
                    ? 'bg-amber-500/20 border-amber-400 shadow-[0_0_45px_rgba(251,191,36,0.45)] scale-[1.02]'
                    : 'bg-zinc-950/80 border-amber-500/35 hover:border-amber-400/70 shadow-2xl'
                }`}
              >
                {/* Live Charge Bar */}
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-500/30 via-pink-500/25 to-purple-500/30 transition-all duration-75 pointer-events-none"
                  style={{ width: `${progress}%` }}
                />

                <div className="relative z-10 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-left">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-colors ${
                        isHolding
                          ? 'bg-amber-400/25 border-amber-300 text-amber-200'
                          : 'bg-zinc-900 border-zinc-700 text-amber-400'
                      }`}
                    >
                      <Lock className={`w-5 h-5 ${isHolding ? 'animate-pulse' : ''}`} />
                    </div>
                    <div>
                      <div className="font-cinzel font-bold text-xs sm:text-sm tracking-[0.16em] text-white uppercase">
                        {isHolding
                          ? 'UNSEALING 3D GIFT VAULT...'
                          : 'PRESS & HOLD TO OPEN GIFT'}
                      </div>
                      <div className="text-[11px] font-sans text-zinc-400 mt-0.5">
                        Or hold directly on the 3D Gift Box above
                      </div>
                    </div>
                  </div>

                  <div className="font-mono text-sm sm:text-base font-bold text-amber-300 tabular-nums shrink-0">
                    {progress}%
                  </div>
                </div>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="unlocked-hud"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto max-w-xl w-full flex flex-col items-center"
            >
              {/* Toggle to admire full unobstructed 3D Crystal Scene */}
              <div className="w-full flex items-center justify-end gap-2 mb-2.5">
                <button
                  type="button"
                  onClick={handleExtraSupernova}
                  className="px-3.5 py-1.5 rounded-full bg-zinc-950/80 hover:bg-zinc-900 border border-amber-400/40 text-amber-300 text-[11px] font-mono tracking-wider uppercase backdrop-blur-md flex items-center gap-1.5 transition cursor-pointer shadow-lg hover:scale-105"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>3D Supernova</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    globalAudio.playTap();
                    setInspectSceneOnly((v) => !v);
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-[11px] font-mono tracking-wider uppercase backdrop-blur-md flex items-center gap-1.5 transition cursor-pointer shadow-lg"
                >
                  {inspectSceneOnly ? (
                    <>
                      <Eye className="w-3.5 h-3.5 text-amber-300" />
                      <span>Show Wish Card</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Admire 3D</span>
                    </>
                  )}
                </button>
              </div>

              {!inspectSceneOnly && (
                <div className="w-full rounded-3xl bg-zinc-950/80 border border-amber-400/40 p-5 sm:p-7 backdrop-blur-2xl shadow-[0_0_50px_rgba(251,191,36,0.14)] mb-4 text-left">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-amber-400 mb-2.5 uppercase tracking-widest">
                    <span className="flex items-center gap-2">
                      <Unlock className="w-4 h-4 text-amber-400" />
                      Birthday Wish Unsealed
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-200 text-[10px]">
                      {blessingTier}
                    </span>
                  </div>

                  <div className="font-cormorant text-xl sm:text-2xl text-amber-50 leading-relaxed italic mb-3 font-light">
                    "{finalWish}"
                  </div>

                  {config.additionalMessage && (
                    <p className="text-xs text-zinc-300 font-sans border-t border-zinc-800/80 pt-3">
                      <span className="text-amber-300 font-medium">Note:</span>{' '}
                      {config.additionalMessage}
                    </p>
                  )}
                </div>
              )}

              {/* Next Chapter Button */}
              <button
                type="button"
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
