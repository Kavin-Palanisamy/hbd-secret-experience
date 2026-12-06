import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, SkipForward, RotateCcw, Sparkles, AlertCircle, X } from 'lucide-react';
import { StarParticleEngine } from '../../utils/starParticleEngine';
import { globalAudio } from '../../utils/audioManager';

export interface StarPortraitRevealProps {
  recipientName: string;
  photoUrl: string;
  title?: string;
  subtitle?: string;
  introMusicUrl?: string;
  titleRevealSoundUrl?: string;
  autoStart?: boolean;
  isPreviewMode?: boolean;
  onComplete: () => void;
}

const TOTAL_DURATION_SEC = 14.4;
const SCENE_2_START = 2.6;
const SCENE_3_START = 8.0;
const SCENE_4_START = 11.2;

export const StarPortraitReveal: React.FC<StarPortraitRevealProps> = ({
  recipientName,
  photoUrl,
  title,
  subtitle,
  introMusicUrl,
  titleRevealSoundUrl,
  autoStart = false,
  isPreviewMode = false,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<StarParticleEngine | null>(null);
  const animIdRef = useRef<number | null>(null);

  const introAudioRef = useRef<HTMLAudioElement | null>(null);
  const impactAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const impactFiredRef = useRef<boolean>(false);
  const finishedFiredRef = useRef<boolean>(false);

  const [phase, setPhase] = useState<'waiting' | 'loading' | 'playing' | 'finished' | 'error'>(
    autoStart ? 'loading' : 'waiting'
  );
  const [stage, setStage] = useState<1 | 2 | 3 | 4>(1);
  const [isMuted, setIsMuted] = useState<boolean>(() => globalAudio.getMuted());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [runKey, setRunKey] = useState<number>(0);

  const displayTitle = (title?.trim() || 'THE ONE AND ONLY').toUpperCase();
  const displayName = (recipientName?.trim() || 'BIRTHDAY STAR').toUpperCase();
  const displaySubtitle = (subtitle?.trim() || 'THE UNIVERSE CELEBRATES YOU.').toUpperCase();

  const stopAllIntroAudio = useCallback((immediate: boolean = false) => {
    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }

    const intro = introAudioRef.current;
    const impact = impactAudioRef.current;

    const cleanupAudioEl = (audio: HTMLAudioElement | null) => {
      if (!audio) return;
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {}
    };

    if (immediate || !intro) {
      cleanupAudioEl(intro);
      cleanupAudioEl(impact);
      introAudioRef.current = null;
      impactAudioRef.current = null;
      return;
    }

    // Smooth ~320ms fade-out before releasing audio resources
    const startVol = intro.volume;
    let step = 0;
    const steps = 8;
    fadeTimerRef.current = window.setInterval(() => {
      step++;
      if (introAudioRef.current) {
        introAudioRef.current.volume = Math.max(0, startVol * (1 - step / steps));
      }
      if (impactAudioRef.current) {
        impactAudioRef.current.volume = Math.max(0, impactAudioRef.current.volume * (1 - step / steps));
      }
      if (step >= steps) {
        if (fadeTimerRef.current) {
          clearInterval(fadeTimerRef.current);
          fadeTimerRef.current = null;
        }
        cleanupAudioEl(introAudioRef.current);
        cleanupAudioEl(impactAudioRef.current);
        introAudioRef.current = null;
        impactAudioRef.current = null;
      }
    }, 40);
  }, []);

  const fadeIntroVolumeTo = useCallback((targetVol: number, durationMs: number) => {
    const audio = introAudioRef.current;
    if (!audio) return;

    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }

    const initial = audio.volume;
    const steps = Math.max(1, Math.round(durationMs / 40));
    let count = 0;
    fadeTimerRef.current = window.setInterval(() => {
      count++;
      if (!introAudioRef.current) {
        if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
        return;
      }
      const ratio = Math.min(1, count / steps);
      introAudioRef.current.volume = Math.max(0, Math.min(1, initial + (targetVol - initial) * ratio));
      if (count >= steps && fadeTimerRef.current) {
        clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    }, 40);
  }, []);

  const handleToggleMute = () => {
    const nextMuted = globalAudio.toggleMute();
    setIsMuted(nextMuted);
    if (introAudioRef.current) {
      introAudioRef.current.muted = nextMuted;
    }
    if (impactAudioRef.current) {
      impactAudioRef.current.muted = nextMuted;
    }
  };

  const handleSkipOrFinish = useCallback(() => {
    globalAudio.playTap();
    stopAllIntroAudio(false);
    if (animIdRef.current) {
      cancelAnimationFrame(animIdRef.current);
      animIdRef.current = null;
    }
    onComplete();
  }, [onComplete, stopAllIntroAudio]);

  const handleReplay = useCallback(() => {
    globalAudio.playTap();
    stopAllIntroAudio(true);
    impactFiredRef.current = false;
    finishedFiredRef.current = false;
    setStage(1);
    setPhase('loading');
    setRunKey((k) => k + 1);
  }, [stopAllIntroAudio]);

  const handleBeginAfterInteraction = () => {
    globalAudio.unlockAudio();
    globalAudio.playTap();
    impactFiredRef.current = false;
    finishedFiredRef.current = false;
    setStage(1);
    setPhase('loading');
    setRunKey((k) => k + 1);
  };

  // Main Canvas + Image Sampling + Timeline Animation Loop
  useEffect(() => {
    if (phase === 'waiting') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    setErrorMessage(null);

    if (!photoUrl) {
      setErrorMessage('Star Portrait photograph URL is missing.');
      setPhase('error');
      return;
    }

    let engine: StarParticleEngine;
    try {
      engine = new StarParticleEngine(canvas);
      engineRef.current = engine;
    } catch {
      setErrorMessage('Canvas rendering could not be initialized on this device.');
      setPhase('error');
      return;
    }

    const handleResize = () => {
      engine.resize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    // Prepare sender-uploaded audio elements (no procedural substitution)
    if (introMusicUrl) {
      const music = new Audio(introMusicUrl);
      music.loop = true;
      music.volume = 0;
      music.muted = globalAudio.getMuted();
      introAudioRef.current = music;
    }

    if (titleRevealSoundUrl) {
      const revealSfx = new Audio(titleRevealSoundUrl);
      revealSfx.volume = 0.9;
      revealSfx.muted = globalAudio.getMuted();
      revealSfx.preload = 'auto';
      impactAudioRef.current = revealSfx;
    }

    const img = new Image();
    if (!photoUrl.startsWith('/') && !photoUrl.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      if (cancelled) return;
      engine.sampleFromImage(img);
      engine.resetParticles();

      impactFiredRef.current = false;
      finishedFiredRef.current = false;
      setStage(1);
      setPhase('playing');

      // Start sender-uploaded intro background music with smooth fade-in
      if (introAudioRef.current) {
        introAudioRef.current
          .play()
          .then(() => {
            fadeIntroVolumeTo(0.72, 1400);
          })
          .catch(() => {
            // Browser blocked autoplay until explicit user interaction
          });
      }

      const startTime = performance.now();
      let lastTime = startTime;
      let currentStageLocal: 1 | 2 | 3 | 4 = 1;

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsedSec = (now - startTime) / 1000;
        const dtSec = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        engine.renderFrame(elapsedSec, dtSec);

        // Update React stage only at scene transitions (4 total updates over ~14s)
        let nextStage: 1 | 2 | 3 | 4 = 1;
        if (elapsedSec >= SCENE_4_START) {
          nextStage = 4;
        } else if (elapsedSec >= SCENE_3_START) {
          nextStage = 3;
        } else if (elapsedSec >= SCENE_2_START) {
          nextStage = 2;
        }

        if (nextStage !== currentStageLocal) {
          currentStageLocal = nextStage;
          setStage(nextStage);
        }

        // Trigger title reveal sound effect cleanly at Scene 3 impact
        if (elapsedSec >= SCENE_3_START && !impactFiredRef.current) {
          impactFiredRef.current = true;
          if (impactAudioRef.current) {
            if (introAudioRef.current) {
              fadeIntroVolumeTo(0.32, 350);
            }
            impactAudioRef.current.currentTime = 0;
            impactAudioRef.current.play().catch(() => {});
          }
        }

        if (elapsedSec >= TOTAL_DURATION_SEC && !finishedFiredRef.current) {
          finishedFiredRef.current = true;
          setPhase('finished');
          stopAllIntroAudio(false);

          if (!isPreviewMode) {
            // Smoothly transition into Chapter 1 after final impact hold
            window.setTimeout(() => {
              if (!cancelled) {
                onComplete();
              }
            }, 650);
            return;
          }
        }

        // In preview mode keep cosmic embers gently twinkling after completion
        animIdRef.current = requestAnimationFrame(tick);
      };

      animIdRef.current = requestAnimationFrame(tick);
    };

    img.onerror = () => {
      if (cancelled) return;
      setErrorMessage('Could not load the birthday portrait photograph.');
      setPhase('error');
    };

    img.src = photoUrl;

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      if (animIdRef.current) {
        cancelAnimationFrame(animIdRef.current);
        animIdRef.current = null;
      }
      stopAllIntroAudio(true);
    };
  }, [
    phase === 'waiting',
    runKey,
    photoUrl,
    introMusicUrl,
    titleRevealSoundUrl,
    isPreviewMode,
    fadeIntroVolumeTo,
    stopAllIntroAudio,
    onComplete,
  ]);

  return (
    <div className="fixed inset-0 z-50 w-full h-[100svh] bg-black text-white overflow-hidden select-none">
      {/* Full-Screen HTML5 Canvas Star Particle Engine */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />

      {/* Cinematic Letterbox Subtle Top & Bottom Vignettes */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/85 to-transparent z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 to-transparent z-10" />

      {/* Top Controls Bar */}
      <div className="absolute top-0 inset-x-0 z-30 p-4 sm:p-6 flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-950/70 border border-amber-400/25 text-amber-300 text-[10px] font-mono tracking-[0.25em] uppercase backdrop-blur-md">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>{isPreviewMode ? 'LIVE INTRO PREVIEW' : 'STARLIGHT OPENING'}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleMute}
            className="p-2.5 rounded-full bg-zinc-950/75 hover:bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white backdrop-blur-md transition cursor-pointer"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            aria-label="Toggle Mute"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            )}
          </button>

          {(phase === 'playing' || phase === 'finished') && (
            <button
              type="button"
              onClick={handleReplay}
              className="px-3.5 py-2 rounded-full bg-zinc-950/75 hover:bg-zinc-900 border border-zinc-800 text-zinc-200 hover:text-amber-300 text-[11px] font-mono tracking-wider uppercase backdrop-blur-md flex items-center gap-1.5 transition cursor-pointer"
              title="Replay Star Introduction"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSkipOrFinish}
            className="px-4 py-2 rounded-full bg-zinc-950/80 hover:bg-zinc-900 border border-amber-400/40 text-amber-200 hover:text-white text-[11px] font-mono tracking-widest uppercase backdrop-blur-md flex items-center gap-1.5 transition cursor-pointer shadow-lg"
          >
            <span>{isPreviewMode ? 'Close Preview' : 'Skip Intro'}</span>
            {isPreviewMode ? (
              <X className="w-3.5 h-3.5" />
            ) : (
              <SkipForward className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Waiting for Interaction Curtain (Ensures Browser Audio Unlocks Cleanly) */}
      <AnimatePresence>
        {phase === 'waiting' && (
          <motion.div
            key="waiting-curtain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.7 } }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.10),rgba(0,0,0,0.98))]"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-md space-y-6"
            >
              <p className="text-[11px] font-mono tracking-[0.4em] text-amber-300/80 uppercase">
                A CELESTIAL BIRTHDAY PREMIERE
              </p>

              <h2 className="text-2xl sm:text-4xl font-cinzel font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-amber-600 uppercase">
                THE STARS HAVE SOMETHING TO REVEAL
              </h2>

              <button
                type="button"
                onClick={handleBeginAfterInteraction}
                className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-zinc-950 font-cinzel font-black text-xs sm:text-sm tracking-[0.25em] uppercase shadow-[0_0_45px_rgba(251,191,36,0.45)] hover:shadow-[0_0_65px_rgba(251,191,36,0.7)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>AWAKEN THE UNIVERSE</span>
              </button>

              <p className="text-[11px] text-zinc-400 font-mono">
                Best experienced with sound on
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scene 3 & Scene 4: MASS METALLIC TITLE REVEAL */}
      <AnimatePresence>
        {(phase === 'playing' || phase === 'finished') && stage >= 3 && (
          <motion.div
            key="mass-title-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-4 text-center"
          >
            {/* Volumetric Anamorphic Lighting Behind Title */}
            <motion.div
              initial={{ opacity: 0, scaleX: 0.3 }}
              animate={{ opacity: stage === 4 ? 0.85 : 1, scaleX: 1 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-4xl h-44 bg-[radial-gradient(ellipse_at_center,rgba(255,230,150,0.34)_0%,rgba(251,191,36,0.14)_40%,rgba(0,0,0,0)_75%)] blur-2xl"
            />
            <motion.div
              initial={{ opacity: 0, scaleX: 0.1 }}
              animate={{ opacity: 0.9, scaleX: 1.1 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[85vw] max-w-3xl h-[2px] bg-gradient-to-r from-transparent via-amber-200 to-transparent shadow-[0_0_24px_rgba(253,224,71,0.9)]"
            />

            {/* Lead Title Tag */}
            <motion.div
              initial={{ opacity: 0, y: -16, letterSpacing: '0.5em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.36em' }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="relative text-xs sm:text-base font-cinzel font-bold text-transparent bg-clip-text bg-gradient-to-r from-zinc-300 via-white to-zinc-300 uppercase mb-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
            >
              {displayTitle}
            </motion.div>

            {/* Giant Hero Metallic Name + Scene 4 Light Sweep */}
            <motion.div
              initial={{ opacity: 0, scale: 1.65, filter: 'blur(8px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative inline-block overflow-hidden py-1"
            >
              <h1
                className="font-cinzel font-black text-4xl sm:text-6xl md:text-8xl tracking-[0.12em] uppercase text-transparent bg-clip-text bg-gradient-to-b from-[#fffce8] via-[#fbbf24] to-[#9a5b0c] drop-shadow-[0_10px_35px_rgba(251,191,36,0.55)]"
                style={{ WebkitTextStroke: '1px rgba(255,243,196,0.22)' }}
              >
                {displayName}
              </h1>

              {/* Diagonal Metallic Light Sweep across the Name in Scene 4 */}
              {stage >= 4 && (
                <motion.div
                  initial={{ x: '-120%', opacity: 0.9 }}
                  animate={{ x: '220%', opacity: 0 }}
                  transition={{ duration: 1.35, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-25 bg-gradient-to-r from-transparent via-white/75 to-transparent blur-[2px]"
                />
              )}
            </motion.div>

            {/* Subtitle / Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative mt-4 text-[11px] sm:text-sm font-mono tracking-[0.28em] text-amber-100/90 uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
            >
              {displaySubtitle}
            </motion.p>

            {/* Preview / Finished Action Row */}
            {phase === 'finished' && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="pointer-events-auto mt-10 flex flex-wrap items-center justify-center gap-3"
              >
                <button
                  type="button"
                  onClick={handleReplay}
                  className="px-5 py-2.5 rounded-full bg-zinc-900/90 hover:bg-zinc-800 border border-amber-400/40 text-amber-200 text-xs font-cinzel font-bold tracking-wider uppercase flex items-center gap-2 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay Intro</span>
                </button>
                <button
                  type="button"
                  onClick={handleSkipOrFinish}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-zinc-950 text-xs font-cinzel font-black tracking-wider uppercase transition cursor-pointer hover:scale-105"
                >
                  {isPreviewMode ? 'Close Preview' : 'Enter Chapter 01 →'}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error State Fallback */}
      {phase === 'error' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-6 bg-black/95 text-center">
          <div className="max-w-md w-full p-6 rounded-3xl bg-zinc-950 border border-rose-500/30 space-y-4">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
            <p className="text-xs text-zinc-300">{errorMessage}</p>
            <button
              type="button"
              onClick={handleSkipOrFinish}
              className="px-6 py-2.5 rounded-full bg-amber-500 text-zinc-950 font-cinzel font-bold text-xs uppercase tracking-wider cursor-pointer"
            >
              {isPreviewMode ? 'Close Preview' : 'Continue to Chapter 01'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
