import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, Heart, RotateCcw, Award, Gift } from 'lucide-react';
import { globalAudio } from '../../utils/audioManager';

gsap.registerPlugin(ScrollTrigger);

const VIDEO_SRC = '/assets/video_20261111_125120.mp4';

export interface ScrollThankYouAnimationProps {
  recipientName: string;
  senderName: string;
  thankYouMessage: string;
  specialThanks?: string;
  onReplay: () => void;
  onCreateForSomeone?: () => void;
}

export const ScrollThankYouAnimation: React.FC<ScrollThankYouAnimationProps> = ({
  recipientName,
  senderName,
  thankYouMessage,
  specialThanks,
  onReplay,
  onCreateForSomeone,
}) => {
  const stageRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const overlay1Ref = useRef<HTMLDivElement | null>(null);
  const overlay2Ref = useRef<HTMLDivElement | null>(null);
  const overlay3Ref = useRef<HTMLDivElement | null>(null);
  const overlay4Ref = useRef<HTMLDivElement | null>(null);

  const rafIdRef = useRef<number | null>(null);
  const latestProgressRef = useRef<number>(0);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [isVideoReady, setIsVideoReady] = useState<boolean>(false);
  const [videoError, setVideoError] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  // Seek video smoothly inside requestAnimationFrame so fast scrolling coalesces redundant seeks
  const scheduleVideoSeek = (progress: number) => {
    const clampedProgress = Math.max(0, Math.min(1, progress));
    latestProgressRef.current = clampedProgress;

    if (rafIdRef.current !== null) return;

    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const video = videoRef.current;
      if (!video || video.readyState < 1 || !Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }

      if (!video.paused) {
        video.pause();
      }

      const maxTime = Math.max(0, video.duration - 0.005);
      const desiredTime = Math.min(maxTime, Math.max(0, latestProgressRef.current * maxTime));
      if (Math.abs(video.currentTime - desiredTime) > 0.004) {
        video.currentTime = desiredTime;
      }
    });
  };

  // Sync progress bar, interactive pointer events, and throttled video timestamp
  const syncStageWithProgress = (progress: number) => {
    const clamped = Math.max(0, Math.min(1, progress));
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${clamped})`;
    }
    if (overlay4Ref.current) {
      overlay4Ref.current.style.pointerEvents = clamped >= 0.84 ? 'auto' : 'none';
    }
    scheduleVideoSeek(clamped);
  };

  // Ensure animation frame lock stays clean on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.pause();
      }
    };
  }, []);

  // Refresh ScrollTrigger calculations and seek to exact active timestamp once metadata loads
  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;

    video.pause();
    setVideoError(false);
    setIsVideoReady(true);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = Math.max(0, video.duration - 0.005);
      }
      return;
    }

    const activeProgress = scrollTriggerRef.current?.progress ?? latestProgressRef.current;
    if (Number.isFinite(video.duration) && video.duration > 0) {
      const maxTime = Math.max(0, video.duration - 0.005);
      video.currentTime = Math.min(maxTime, Math.max(0, activeProgress * maxTime));
    }

    window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  };

  const handleLoadedData = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
    setIsVideoReady(true);
  };

  const handleSeeked = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const maxTime = Math.max(0, video.duration - 0.005);
    const targetTime = Math.min(maxTime, Math.max(0, latestProgressRef.current * maxTime));
    if (Math.abs(video.currentTime - targetTime) > 0.015) {
      scheduleVideoSeek(latestProgressRef.current);
    }
  };

  // GSAP + ScrollTrigger unified timeline scrubbing HTML5 <video> + absolute text overlays
  useLayoutEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        setReducedMotion(false);
        const scrollProxy = { progress: 0 };

        // Initialize starting states at progress = 0
        gsap.set(scrollCueRef.current, { opacity: 1, y: 0 });
        gsap.set(overlay1Ref.current, { opacity: 1, y: 0 });
        gsap.set(overlay2Ref.current, { opacity: 0, y: 28 });
        gsap.set(overlay3Ref.current, { opacity: 0, y: 28 });
        gsap.set(overlay4Ref.current, { opacity: 0, y: 28 });

        if (overlay4Ref.current) {
          overlay4Ref.current.style.pointerEvents = 'none';
        }
        syncStageWithProgress(0);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stageEl,
            start: 'top top',
            end: () => (window.innerWidth >= 768 ? '+=2800' : '+=2000'),
            pin: true,
            pinSpacing: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              syncStageWithProgress(self.progress);
            },
            onLeave: () => syncStageWithProgress(1),
            onLeaveBack: () => syncStageWithProgress(0),
          },
        });

        scrollTriggerRef.current = tl.scrollTrigger ?? null;

        // Maintain exact 0.0 -> 1.0 normalized duration across the full scroll range
        tl.to(scrollProxy, { progress: 1, ease: 'none', duration: 1 }, 0);

        // Scroll prompt disappears cleanly on initial movement
        tl.to(
          scrollCueRef.current,
          { opacity: 0, y: 12, duration: 0.08, ease: 'power2.out' },
          0
        );

        // Beat 1 (0% -> 26%): Opening "AND THAT'S A WRAP!" + Name
        tl.to(
          overlay1Ref.current,
          { opacity: 0, y: -24, duration: 0.09, ease: 'power2.in' },
          0.18
        );

        // Beat 2 (26% -> 58%): Personalized Thank-You Message
        tl.fromTo(
          overlay2Ref.current,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.09, ease: 'power2.out' },
          0.26
        );
        tl.to(
          overlay2Ref.current,
          { opacity: 0, y: -20, duration: 0.08, ease: 'power2.in' },
          0.50
        );

        // Beat 3 (57% -> 84%): Birthday Salute & Credits
        tl.fromTo(
          overlay3Ref.current,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.08, ease: 'power2.out' },
          0.57
        );
        tl.to(
          overlay3Ref.current,
          { opacity: 0, y: -20, duration: 0.08, ease: 'power2.in' },
          0.77
        );

        // Beat 4 (84% -> 100%): Final Bow & Replay Experience
        tl.fromTo(
          overlay4Ref.current,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.10, ease: 'power2.out' },
          0.84
        );
      });

      // Reduced motion fallback: static final frame with manual timeline scrubber
      mm.add('(prefers-reduced-motion: reduce)', () => {
        setReducedMotion(true);
        scrollTriggerRef.current = null;
        gsap.set([overlay1Ref.current, overlay2Ref.current, overlay3Ref.current, scrollCueRef.current], {
          opacity: 0,
          pointerEvents: 'none',
        });
        gsap.set(overlay4Ref.current, { opacity: 1, y: 0, pointerEvents: 'auto' });

        const video = videoRef.current;
        if (video && video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
          video.pause();
          video.currentTime = Math.max(0, video.duration - 0.005);
        }
      });
    }, stageRef);

    // Handle case where video metadata finished before React effect mounted
    if (videoRef.current && videoRef.current.readyState >= 1) {
      handleLoadedMetadata();
      setIsVideoReady(true);
    }

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      window.clearTimeout(refreshTimer);
      scrollTriggerRef.current = null;
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={stageRef}
      aria-label="Full-Screen Thank You Scroll Experience"
      className="relative z-10 w-[100vw] max-w-full h-[100vh] supports-[height:100svh]:h-[100svh] overflow-hidden select-none bg-black m-0 p-0"
    >
      {/* Full-Viewport Scroll-Scrubbed HTML5 Video (No Autoplay, No Loop, No Controls) */}
      {!videoError ? (
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          preload="auto"
          muted
          playsInline
          disablePictureInPicture
          onLoadedMetadata={handleLoadedMetadata}
          onLoadedData={handleLoadedData}
          onCanPlay={handleLoadedData}
          onCanPlayThrough={handleLoadedData}
          onSeeked={handleSeeked}
          onPlay={(e) => e.currentTarget.pause()}
          onError={() => {
            setVideoError(true);
            setIsVideoReady(true);
          }}
          className="absolute inset-0 w-full h-full object-cover object-[44%_center] md:object-[46%_center] block pointer-events-none"
          aria-label="Full-screen scroll-controlled thank-you video"
        />
      ) : (
        <div
          className="absolute inset-0 w-full h-full bg-gradient-to-br from-purple-950 via-zinc-950 to-amber-950/60"
          role="img"
          aria-label="Thank-you backdrop fallback"
        />
      )}

      {/* Subtle Cinematic Vignette Scrims for Text Contrast */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/75 via-transparent to-black/80" />

      {/* Initial loading veil before first video frame paints */}
      {!isVideoReady && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black text-xs font-mono tracking-widest text-zinc-400 uppercase">
          Loading Finale...
        </div>
      )}

      {/* TEXT OVERLAY BEAT 1 (0% -> 26%): Opening Wrap & Name */}
      <div
        ref={overlay1Ref}
        data-overlay="beat-1"
        className="absolute top-16 sm:top-20 inset-x-0 z-30 px-4 sm:px-8 text-center pointer-events-none flex flex-col items-center"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/50 border border-purple-400/35 backdrop-blur-md text-purple-200 text-[10px] sm:text-[11px] font-mono tracking-[0.25em] uppercase mb-3 shadow-lg">
          <Award className="w-3.5 h-3.5 text-amber-400" />
          <span>CHAPTER 06 • GRAND FINALE</span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl font-cinzel font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-200 to-purple-200 uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
          AND THAT&apos;S A WRAP!
        </h1>
        <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-cinzel font-bold text-amber-400 uppercase drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)]">
          {recipientName}
        </h2>
      </div>

      {/* Scroll Down Prompt on Beat 1 — bottom edge */}
      <div
        ref={scrollCueRef}
        className="absolute bottom-8 sm:bottom-10 inset-x-0 z-30 px-4 text-center pointer-events-none flex flex-col items-center gap-1.5"
      >
        <span className="text-[11px] sm:text-xs font-mono tracking-[0.22em] uppercase text-amber-300 drop-shadow-[0_2px_10px_rgba(0,0,0,1)]">
          SCROLL TO CONTINUE
        </span>
        <ChevronDown className="w-5 h-5 text-amber-400 animate-bounce drop-shadow-[0_2px_10px_rgba(0,0,0,1)]" />
      </div>

      {/* TEXT OVERLAY BEAT 2 (26% -> 58%): Personalized Thank-You Message */}
      <div
        ref={overlay2Ref}
        data-overlay="beat-2"
        className="absolute bottom-10 sm:bottom-14 inset-x-0 z-30 px-5 sm:px-10 text-center pointer-events-none flex flex-col items-center"
      >
        <div className="max-w-2xl mx-auto">
          <p className="font-cormorant italic text-2xl sm:text-4xl md:text-5xl text-white leading-snug drop-shadow-[0_4px_24px_rgba(0,0,0,0.98)]">
            &ldquo;{thankYouMessage}&rdquo;
          </p>
          <p className="mt-3 sm:mt-4 text-[10px] sm:text-xs font-mono tracking-[0.22em] text-amber-300 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,1)]">
            SIX CHAPTERS • COUNTLESS MEMORIES • ONE SPECIAL PERSON
          </p>
        </div>
      </div>

      {/* TEXT OVERLAY BEAT 3 (57% -> 84%): Birthday Salute & Credits */}
      <div
        ref={overlay3Ref}
        data-overlay="beat-3"
        className="absolute top-16 sm:top-24 inset-x-0 z-30 px-5 sm:px-10 text-center pointer-events-none flex flex-col items-center"
      >
        <h2 className="text-2xl sm:text-4xl md:text-5xl font-cinzel font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-pink-200 to-purple-200 uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
          HAPPY BIRTHDAY, {recipientName}!
        </h2>

        <div className="mt-3 sm:mt-4 flex flex-col items-center gap-1 text-xs sm:text-sm font-mono text-zinc-100 drop-shadow-[0_2px_12px_rgba(0,0,0,1)]">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-pink-400 shrink-0" />
            <span className="text-zinc-300">Created by:</span>
            <span className="text-amber-300 font-bold">{senderName}</span>
          </div>
          {specialThanks && (
            <p className="text-[11px] sm:text-xs text-purple-200 italic max-w-lg">
              Special thanks: {specialThanks}
            </p>
          )}
        </div>
      </div>

      {/* TEXT OVERLAY BEAT 4 (84% -> 100%): Final Bow & Create for Someone Else Invitation */}
      <div
        ref={overlay4Ref}
        data-overlay="beat-4"
        className="absolute top-12 sm:top-16 inset-x-0 z-30 px-4 sm:px-8 text-center flex flex-col items-center"
      >
        <span className="text-[11px] font-mono tracking-[0.26em] uppercase text-amber-300 mb-1 drop-shadow-[0_2px_10px_rgba(0,0,0,1)]">
          THE FINAL BOW
        </span>

        <h2 className="text-2xl sm:text-4xl font-cinzel font-black text-white tracking-wide uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
          THANK YOU, {recipientName}
        </h2>

        <p className="mt-1 text-xs sm:text-sm font-mono text-zinc-200 drop-shadow-[0_2px_10px_rgba(0,0,0,1)]">
          With love from <span className="text-amber-300 font-bold">{senderName}</span>
        </p>

        {/* Heartfelt Invitation Card: Create for someone else */}
        <div className="mt-4 sm:mt-5 max-w-md w-full p-5 sm:p-6 rounded-3xl bg-zinc-950/90 border border-purple-500/40 backdrop-blur-xl shadow-2xl text-center pointer-events-auto">
          <div className="flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium text-pink-300 mb-1.5">
            <span>Someone made your day special.</span>
            <Heart className="w-4 h-4 text-pink-400 fill-pink-400 inline" />
          </div>
          <p className="text-xs sm:text-sm text-zinc-300 font-cinzel font-semibold mb-4 leading-relaxed">
            Now it&apos;s your turn to make someone else&apos;s day unforgettable.
          </p>

          <button
            type="button"
            onClick={() => {
              globalAudio.playTap();
              if (onCreateForSomeone) {
                onCreateForSomeone();
              } else {
                window.history.pushState({}, '', '/create');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
            }}
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs sm:text-sm tracking-[0.16em] uppercase transition-all duration-300 shadow-[0_8px_32px_rgba(168,85,247,0.45)] flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
          >
            <Gift className="w-4 h-4 shrink-0" />
            <span>Create a Birthday Surprise for Someone</span>
          </button>

          <button
            type="button"
            onClick={() => {
              globalAudio.playTap();
              onReplay();
            }}
            className="mt-3.5 text-xs font-mono text-zinc-400 hover:text-amber-300 transition flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay Birthday Experience</span>
          </button>
        </div>

        {!reducedMotion ? (
          <span className="mt-2 text-[10px] font-mono tracking-[0.2em] uppercase text-zinc-400/80 drop-shadow-[0_2px_8px_rgba(0,0,0,1)]">
            SCROLL UP TO REWIND
          </span>
        ) : (
          <div className="mt-3 w-full max-w-xs flex flex-col items-center gap-1">
            <input
              type="range"
              min={0}
              max={100}
              defaultValue={100}
              onChange={(e) => {
                const pct = Number(e.target.value) / 100;
                scheduleVideoSeek(pct);
              }}
              aria-label="Scrub thank-you video timeline"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <span className="text-[10px] font-mono text-zinc-300">
              Reduced motion active — drag to scrub video
            </span>
          </div>
        )}
      </div>

      {/* Minimal Bottom Edge Progress Bar (no card, zero React re-renders) */}
      {!reducedMotion && (
        <div className="absolute bottom-0 inset-x-0 z-30 h-[3px] bg-white/15 pointer-events-none">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-amber-400 via-pink-500 to-purple-500 will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      )}
    </section>
  );
};
