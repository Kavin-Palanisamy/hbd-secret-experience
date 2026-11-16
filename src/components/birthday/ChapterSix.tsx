import React, { useEffect, useRef, useState } from 'react';
import { Chapter6Config } from '../../types/birthday';
import { Fireworks } from '../effects/Fireworks';
import { globalAudio } from '../../utils/audioManager';
import { ScrollThankYouAnimation } from './ScrollThankYouAnimation';
import confetti from 'canvas-confetti';

interface ChapterSixProps {
  config: Chapter6Config;
  recipientName: string;
  senderName: string;
  thankYouMessage: string;
  onReplay: () => void;
  onCreateForSomeone?: () => void;
}

export const ChapterSix: React.FC<ChapterSixProps> = ({
  config,
  recipientName,
  senderName,
  thankYouMessage,
  onReplay,
  onCreateForSomeone,
}) => {
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const finalRecipient = recipientName || 'Special One';
  const finalSender = config.senderName || senderName || 'Someone who loves you';
  const finalMessage =
    config.thankYouMessage || thankYouMessage || 'Thank you for being so amazing!';

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setPrefersReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener('change', syncMotion);

    // Play celebratory chapter completion sound
    globalAudio.playSuccess();

    // Subtle celebratory side-corner confetti burst on chapter entry
    let rafId = 0;
    const fireConfetti = confettiCanvasRef.current
      ? confetti.create(confettiCanvasRef.current, { resize: true })
      : null;

    if (fireConfetti && !mq.matches) {
      const duration = 1800;
      const animationEnd = Date.now() + duration;
      let tick = 0;

      const frame = () => {
        tick++;
        if (tick % 3 === 1) {
          fireConfetti({
            particleCount: 2,
            angle: 65,
            spread: 45,
            startVelocity: 30,
            scalar: 0.78,
            origin: { x: 0.04, y: 0.94 },
            colors: ['#f59e0b', '#ec4899', '#a855f7'],
          });
          fireConfetti({
            particleCount: 2,
            angle: 115,
            spread: 45,
            startVelocity: 30,
            scalar: 0.78,
            origin: { x: 0.96, y: 0.94 },
            colors: ['#3b82f6', '#10b981', '#f59e0b'],
          });
        }

        if (Date.now() < animationEnd) {
          rafId = requestAnimationFrame(frame);
        }
      };
      frame();
    }

    // Play final background music if sender provided one
    if (config.finalMusicUrl && musicRef.current) {
      musicRef.current.volume = 0.4;
      musicRef.current.play().catch(() => {});
    }

    return () => {
      mq.removeEventListener('change', syncMotion);
      if (rafId) cancelAnimationFrame(rafId);
      if (fireConfetti && typeof fireConfetti.reset === 'function') {
        fireConfetti.reset();
      }
      if (musicRef.current) {
        musicRef.current.pause();
      }
    };
  }, [config.finalMusicUrl]);

  return (
    <div className="relative w-full bg-black select-none overflow-x-clip">
      {/* Optional final background music */}
      {config.finalMusicUrl && (
        <audio ref={musicRef} src={config.finalMusicUrl} loop />
      )}

      {/* Full-screen scroll-driven animation with absolute text overlays */}
      <ScrollThankYouAnimation
        recipientName={finalRecipient}
        senderName={finalSender}
        thankYouMessage={finalMessage}
        specialThanks={config.specialThanks}
        onReplay={onReplay}
        onCreateForSomeone={onCreateForSomeone}
      />

      {/* Celebratory fireworks & corner confetti layered subtly above the frame */}
      <div className="pointer-events-none relative z-20 opacity-45">
        <Fireworks active={!prefersReducedMotion} />
      </div>
      <canvas
        ref={confettiCanvasRef}
        className="fixed inset-0 pointer-events-none z-20 block w-full h-full"
      />
    </div>
  );
};
