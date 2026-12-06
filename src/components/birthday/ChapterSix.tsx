import React, { useEffect, useRef } from 'react';
import { Chapter6Config } from '../../types/birthday';
import { globalAudio } from '../../utils/audioManager';
import { RollingCredits } from './RollingCredits';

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

  const finalRecipient = recipientName || 'Special One';
  const finalSender = config.senderName || senderName || 'Someone who loves you';
  const finalMessage =
    config.thankYouMessage || thankYouMessage || 'Thank you for being so amazing!';
  const musicCredit = config.finalMusicUrl
    ? 'Curated Finale Soundtrack & Interactive Web Audio'
    : undefined;

  useEffect(() => {
    // Subtle celebratory chapter arrival chime
    globalAudio.playSuccess();

    const audio = musicRef.current;
    let fadeTimer: number | null = null;

    if (config.finalMusicUrl && audio) {
      audio.volume = 0;
      audio.muted = globalAudio.getMuted();
      audio
        .play()
        .then(() => {
          let vol = 0;
          fadeTimer = window.setInterval(() => {
            vol = Math.min(0.42, vol + 0.04);
            audio.volume = vol;
            if (vol >= 0.42 && fadeTimer !== null) {
              clearInterval(fadeTimer);
              fadeTimer = null;
            }
          }, 80);
        })
        .catch(() => {});
    }

    const syncMute = () => {
      if (musicRef.current) {
        musicRef.current.muted = globalAudio.getMuted();
      }
    };
    document.addEventListener('click', syncMute);

    return () => {
      document.removeEventListener('click', syncMute);
      if (fadeTimer !== null) {
        clearInterval(fadeTimer);
      }
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, [config.finalMusicUrl]);

  return (
    <div className="relative w-full bg-black select-none overflow-x-clip">
      {/* Optional final background music */}
      {config.finalMusicUrl && (
        <audio ref={musicRef} src={config.finalMusicUrl} loop />
      )}

      {/* Cinematic Movie Post-Credit Sequence */}
      <RollingCredits
        recipientName={finalRecipient}
        senderName={finalSender}
        thankYouMessage={finalMessage}
        specialThanks={config.specialThanks}
        musicCredit={musicCredit}
        onReplay={onReplay}
        onCreateForSomeone={onCreateForSomeone}
      />
    </div>
  );
};
