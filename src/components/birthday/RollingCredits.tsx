import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { globalAudio } from '../../utils/audioManager';
import { CreditSection } from './CreditSection';
import { CreditsOutro } from './CreditsOutro';

const VIDEO_SRC = '/assets/video_20261111_125120.mp4';

export interface RollingCreditsProps {
  recipientName: string;
  senderName: string;
  thankYouMessage: string;
  specialThanks?: string;
  musicCredit?: string;
  onReplay: () => void;
  onCreateForSomeone?: () => void;
}

interface BgStar {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  alpha: number;
  phase: number;
  isGold: boolean;
}

interface GoldOrb {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
}

export const RollingCredits: React.FC<RollingCreditsProps> = ({
  recipientName,
  senderName,
  thankYouMessage,
  specialThanks,
  musicCredit,
  onReplay,
  onCreateForSomeone,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Single-instance auto-scroll & video-scrub control refs (zero per-frame React re-renders)
  const autoScrollRafRef = useRef<number | null>(null);
  const videoScrubRafRef = useRef<number | null>(null);
  const latestProgressRef = useRef<number>(0);
  const bgRafRef = useRef<number | null>(null);
  const autoScrollStartedRef = useRef<boolean>(false);
  const autoScrollCancelledRef = useRef<boolean>(false);
  const virtualScrollYRef = useRef<number>(0);
  const lastProgrammaticYRef = useRef<number>(0);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const [entryPhase, setEntryPhase] = useState<'wrap' | 'rolling'>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'rolling'
      : 'wrap'
  );
  const [isAutoScrolling, setIsAutoScrolling] = useState<boolean>(false);

  // Synchronize full-screen background MP4 video frame with current scroll progress
  const syncVideoWithScroll = useCallback(() => {
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    latestProgressRef.current = progress;

    if (videoScrubRafRef.current !== null) return;
    videoScrubRafRef.current = requestAnimationFrame(() => {
      videoScrubRafRef.current = null;
      const video = videoRef.current;
      if (
        !video ||
        video.readyState < 1 ||
        !Number.isFinite(video.duration) ||
        video.duration <= 0 ||
        video.seeking
      ) {
        return;
      }
      if (!video.paused) {
        video.pause();
      }
      const maxTime = Math.max(0, video.duration - 0.005);
      const targetTime = Math.min(maxTime, Math.max(0, latestProgressRef.current * maxTime));
      if (Math.abs(video.currentTime - targetTime) > 0.035) {
        video.currentTime = targetTime;
      }
    });
  }, []);

  const handleVideoLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    if (prefersReducedMotion && Number.isFinite(video.duration) && video.duration > 0) {
      video.currentTime = Math.max(0, video.duration - 0.005);
      return;
    }
    syncVideoWithScroll();
  }, [prefersReducedMotion, syncVideoWithScroll]);

  useEffect(() => {
    return () => {
      if (videoScrubRafRef.current !== null) {
        cancelAnimationFrame(videoScrubRafRef.current);
        videoScrubRafRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.pause();
      }
    };
  }, []);

  // Watch prefers-reduced-motion changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) {
        autoScrollCancelledRef.current = true;
        if (autoScrollRafRef.current !== null) {
          cancelAnimationFrame(autoScrollRafRef.current);
          autoScrollRafRef.current = null;
        }
        setEntryPhase('rolling');
        setIsAutoScrolling(false);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Subtle Moving Stars & Soft Golden Lights Background Canvas
  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const stars: BgStar[] = [];
    const orbs: GoldOrb[] = [];

    const initParticles = () => {
      stars.length = 0;
      orbs.length = 0;
      const starCount = width < 640 ? 48 : 85;
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 6,
          vy: -(4 + Math.random() * 10),
          r: 0.6 + Math.random() * 1.4,
          alpha: 0.2 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          isGold: i % 4 === 0,
        });
      }
      for (let i = 0; i < 5; i++) {
        orbs.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 90 + Math.random() * 140,
          vx: (Math.random() - 0.5) * 10,
          vy: -(3 + Math.random() * 6),
          alpha: 0.03 + Math.random() * 0.035,
        });
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      initParticles();
    };

    resize();
    window.addEventListener('resize', resize);

    let lastTime = performance.now();
    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const tSec = now / 1000;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Soft golden ambient lights
      for (let i = 0; i < orbs.length; i++) {
        const orb = orbs[i];
        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
        if (orb.y < -orb.radius) orb.y = height + orb.radius;
        if (orb.x < -orb.radius) orb.x = width + orb.radius;
        if (orb.x > width + orb.radius) orb.x = -orb.radius;

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
        grad.addColorStop(0, `rgba(251, 191, 36, ${orb.alpha})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle drifting stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.y < -5) s.y = height + 5;
        if (s.x < -5) s.x = width + 5;
        if (s.x > width + 5) s.x = -5;

        const twinkle = 0.6 + 0.4 * Math.sin(tSec * 1.8 + s.phase);
        const a = s.alpha * twinkle;
        ctx.fillStyle = s.isGold
          ? `rgba(253, 224, 130, ${a.toFixed(3)})`
          : `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      bgRafRef.current = requestAnimationFrame(render);
    };

    bgRafRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      if (bgRafRef.current !== null) {
        cancelAnimationFrame(bgRafRef.current);
        bgRafRef.current = null;
      }
    };
  }, [prefersReducedMotion]);

  // Cancel automatic scrolling immediately when user interacts
  const stopAutoScroll = useCallback(() => {
    if (autoScrollCancelledRef.current) return;
    autoScrollCancelledRef.current = true;
    if (autoScrollRafRef.current !== null) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = null;
    }
    setIsAutoScrolling(false);
  }, []);

  // Entry Animation Sequence: "AND THAT'S A WRAP..." -> Rolling Credits (which opens with "THE END")
  useEffect(() => {
    if (prefersReducedMotion) return;

    window.scrollTo({ top: 0, behavior: 'auto' });
    virtualScrollYRef.current = 0;
    lastProgrammaticYRef.current = 0;

    const timerRoll = window.setTimeout(() => {
      globalAudio.playChapterTransition();
      setEntryPhase('rolling');
    }, 2100);

    return () => {
      clearTimeout(timerRoll);
    };
  }, [prefersReducedMotion]);

  // Attach manual interruption listeners (wheel, touch, keyboard, scrollbar drag)
  useEffect(() => {
    if (prefersReducedMotion) return;

    const onWheel = () => stopAutoScroll();
    const onTouch = () => stopAutoScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      const scrollKeys = [
        'ArrowDown',
        'ArrowUp',
        'PageDown',
        'PageUp',
        'Space',
        ' ',
        'Home',
        'End',
      ];
      if (scrollKeys.includes(e.key)) {
        stopAutoScroll();
      }
    };
    const onScroll = () => {
      syncVideoWithScroll();
      if (!autoScrollStartedRef.current || autoScrollCancelledRef.current) return;
      // Detect scrollbar drag or browser jump differing from our programmatic scroll
      if (Math.abs(window.scrollY - lastProgrammaticYRef.current) > 10) {
        stopAutoScroll();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [prefersReducedMotion, stopAutoScroll, syncVideoWithScroll]);

  // Single requestAnimationFrame Auto-Scroll Loop when 'rolling' begins
  useEffect(() => {
    if (prefersReducedMotion || entryPhase !== 'rolling') return;
    if (autoScrollStartedRef.current || autoScrollCancelledRef.current) return;

    autoScrollStartedRef.current = true;
    setIsAutoScrolling(true);

    virtualScrollYRef.current = window.scrollY;
    lastProgrammaticYRef.current = window.scrollY;

    const startTime = performance.now();
    let lastTime = startTime;

    const step = (now: number) => {
      if (autoScrollCancelledRef.current) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const elapsed = (now - startTime) / 1000;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );

      // Smooth ease-in start + gentle ease-out settle onto the final card without stalling
      const baseSpeed = window.innerWidth < 640 ? 120 : 140; // px per second
      const rampIn = Math.min(1, elapsed / 0.9);
      const easedIn = rampIn * rampIn * (3 - 2 * rampIn);
      const distRemaining = Math.max(0, maxScroll - virtualScrollYRef.current);
      const slowDownZone = 120;
      const settleFactor =
        distRemaining < slowDownZone
          ? Math.max(0.45, distRemaining / slowDownZone)
          : 1;
      const currentSpeed = baseSpeed * easedIn * settleFactor;

      const nextY = Math.min(maxScroll, virtualScrollYRef.current + currentSpeed * dt);
      virtualScrollYRef.current = nextY;
      lastProgrammaticYRef.current = nextY;

      window.scrollTo({ top: nextY, behavior: 'auto' });
      syncVideoWithScroll();

      if (nextY >= maxScroll - 0.5) {
        // Reached the bottom cleanly — stop auto-scroll permanently & hand over full control
        autoScrollCancelledRef.current = true;
        autoScrollRafRef.current = null;
        setIsAutoScrolling(false);
        return;
      }

      autoScrollRafRef.current = requestAnimationFrame(step);
    };

    autoScrollRafRef.current = requestAnimationFrame(step);

    return () => {
      if (autoScrollRafRef.current !== null) {
        cancelAnimationFrame(autoScrollRafRef.current);
        autoScrollRafRef.current = null;
      }
    };
  }, [entryPhase, prefersReducedMotion, syncVideoWithScroll]);

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-screen bg-black text-white overflow-x-clip"
    >
      {/* Full-Screen Scroll-Driven Background MP4 Video (zero autoplay, scrubbed by scroll) */}
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={handleVideoLoadedMetadata}
        onLoadedData={() => videoRef.current?.pause()}
        aria-hidden="true"
        className="fixed inset-0 w-screen h-[100svh] object-cover pointer-events-none z-0"
      />

      {/* Cinematic Dark Scrim over Video for Movie-Credits Contrast */}
      <div
        className={`pointer-events-none fixed inset-0 z-0 transition-colors duration-1000 ${
          entryPhase === 'rolling'
            ? 'bg-gradient-to-b from-black/75 via-black/45 to-black/85'
            : 'bg-black/75'
        }`}
      />

      {/* Subtle Ambient Stars & Golden Lights Backdrop */}
      {!prefersReducedMotion && (
        <canvas
          ref={bgCanvasRef}
          className="fixed inset-0 pointer-events-none z-0 block w-full h-full opacity-75"
        />
      )}

      {/* Subtle Top & Bottom Cinematic Edge Vignettes */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-24 bg-gradient-to-b from-black/90 to-transparent z-10" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent z-10" />

      {/* Minimal Auto-Scroll Hint (disappears once user scrolls or credits reach bottom) */}
      <AnimatePresence>
        {isAutoScrolling && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 0.75, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-none fixed bottom-5 right-5 z-20 px-3 py-1 rounded-full bg-zinc-950/75 border border-zinc-800/80 text-[10px] font-mono tracking-widest text-zinc-400 uppercase backdrop-blur-md"
          >
            Scroll anytime to take control
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Vertical Credits Document Flow */}
      <div className="relative z-10 w-full flex flex-col items-center">
        {/* Entry Title Card Viewport */}
        <div
          className={`w-full ${
            prefersReducedMotion ? 'min-h-[32vh]' : 'min-h-[68svh]'
          } flex flex-col items-center justify-center px-6 text-center`}
        >
          {prefersReducedMotion ? (
            <p className="font-mono text-xs tracking-[0.35em] text-zinc-400 uppercase">
              AND THAT&apos;S A WRAP...
            </p>
          ) : (
            <AnimatePresence mode="wait">
              {entryPhase === 'wrap' && (
                <motion.p
                  key="entry-wrap"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.7 }}
                  className="font-cinzel text-lg sm:text-2xl tracking-[0.35em] text-zinc-300 uppercase"
                >
                  AND THAT&apos;S A WRAP...
                </motion.p>
              )}
            </AnimatePresence>
          )}
        </div>

        {/* SECTION 1 */}
        <CreditSection
          role="A SPECIAL EXPERIENCE"
          title="A BIRTHDAY SURPRISE"
          subtitle={thankYouMessage}
          variant="quote"
          reducedMotion={prefersReducedMotion}
        />

        {/* SECTION 3 */}
        <CreditSection
          role="STARRING"
          title={recipientName}
          reducedMotion={prefersReducedMotion}
        />

        {/* SECTION 4 */}
        <CreditSection
          role="CREATED BY"
          title={senderName}
          subtitle="A Birthday Production"
          reducedMotion={prefersReducedMotion}
        />

        {/* SECTION 5 (Optional) */}
        {specialThanks && specialThanks.trim().length > 0 && (
          <CreditSection
            role="SPECIAL THANKS"
            title={specialThanks.trim()}
            reducedMotion={prefersReducedMotion}
          />
        )}

        {/* SECTION 6 (Optional) */}
        {musicCredit && musicCredit.trim().length > 0 && (
          <CreditSection
            role="MUSIC AND SOUND"
            title={musicCredit.trim()}
            reducedMotion={prefersReducedMotion}
          />
        )}

        {/* SECTION 7 */}
        <CreditSection
          role="PRESENTED WITH"
          title="MADE WITH LOVE ❤️"
          subtitle="A little surprise, created to make one special person smile."
          variant="closing"
          reducedMotion={prefersReducedMotion}
        />

        {/* END OF CREDITS — FINAL EXPERIENCE */}
        <CreditsOutro
          onReplay={onReplay}
          onCreateForSomeone={onCreateForSomeone}
          reducedMotion={prefersReducedMotion}
        />
      </div>
    </div>
  );
};
