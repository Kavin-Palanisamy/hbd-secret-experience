import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, Maximize, Volume2, VolumeX, Video, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { Chapter3Config } from '../../types/birthday';
import { globalAudio } from '../../utils/audioManager';

interface ChapterThreeProps {
  config: Chapter3Config;
  onNext: () => void;
}

export const ChapterThree: React.FC<ChapterThreeProps> = ({ config, onNext }) => {
  const [inCinemaMode, setInCinemaMode] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isEnded, setIsEnded] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  const handleStartSurprise = () => {
    globalAudio.playTap();
    setInCinemaMode(true);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {
          // In case of browser autoplay policy, prompt user
          setIsPlaying(false);
        });
      }

      // If separate background audio was provided, start softly
      if (config.backgroundAudioUrl && bgAudioRef.current) {
        bgAudioRef.current.volume = 0.25;
        bgAudioRef.current.play().catch(() => {});
      }
    }, 300);
  };

  const togglePlay = () => {
    globalAudio.playTap();
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      if (bgAudioRef.current) bgAudioRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      if (bgAudioRef.current) bgAudioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleFullscreen = () => {
    globalAudio.playTap();
    if (!videoContainerRef.current) return;
    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    setIsEnded(true);
    globalAudio.playSuccess();
  };

  useEffect(() => {
    return () => {
      if (videoRef.current) {
        videoRef.current.pause();
      }
      if (bgAudioRef.current) {
        bgAudioRef.current.pause();
      }
    };
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-black select-none">
      {/* Background audio element if configured */}
      {config.backgroundAudioUrl && (
        <audio ref={bgAudioRef} src={config.backgroundAudioUrl} loop />
      )}

      {/* Ambient Lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[34rem] h-[34rem] bg-pink-950/20 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-3xl w-full text-center">
        {/* Chapter 03 Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-400/10 border border-pink-400/25 text-pink-300 text-[11px] font-mono tracking-[0.25em] uppercase mb-4"
        >
          <Video className="w-3.5 h-3.5 text-pink-400" />
          <span>CHAPTER 03</span>
        </motion.div>

        {!inCinemaMode ? (
          /* Introduction Screen before entering video */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center mt-4"
          >
            <h2 className="text-xl sm:text-2xl font-cinzel font-light text-zinc-300 tracking-widest uppercase mb-2">
              WAIT...
            </h2>
            <h1 className="text-2xl sm:text-4xl font-cinzel font-bold text-white tracking-wide uppercase mb-8">
              SOMEBODY HAS A MESSAGE FOR YOU.
            </h1>

            {/* Big Play Surprise Button */}
            <button
              onClick={handleStartSurprise}
              className="py-5 px-10 rounded-full bg-gradient-to-r from-pink-500 via-purple-600 to-amber-500 hover:from-pink-400 hover:to-amber-400 text-white font-cinzel font-bold text-sm sm:text-base tracking-[0.25em] uppercase transition-all duration-300 shadow-2xl shadow-pink-500/30 flex items-center gap-3 cursor-pointer hover:scale-105 active:scale-95"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>PLAY SURPRISE</span>
            </button>
          </motion.div>
        ) : (
          /* Cinematic Video Player Mode */
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center w-full"
          >
            <div
              ref={videoContainerRef}
              className="relative w-full rounded-3xl overflow-hidden bg-black border border-pink-500/30 shadow-[0_0_60px_rgba(236,72,153,0.2)] group"
            >
              {hasError ? (
                <div className="p-12 text-center text-xs text-rose-300 flex flex-col items-center gap-2">
                  <AlertCircle className="w-6 h-6 text-rose-400" />
                  <span>Unable to load video. Please continue to the next chapter.</span>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    src={config.videoUrl}
                    playsInline
                    className="w-full max-h-[65vh] object-contain bg-black cursor-pointer"
                    onClick={togglePlay}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onLoadedMetadata={(e) => setVideoDuration(e.currentTarget.duration)}
                    onEnded={handleVideoEnded}
                    onError={() => setHasError(true)}
                  />

                  {/* Custom Overlay Controls */}
                  <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col gap-2 opacity-95 group-hover:opacity-100 transition-opacity">
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-zinc-800/80 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-pink-500 transition-all duration-100"
                        style={{
                          width: `${videoDuration ? (currentTime / videoDuration) * 100 : 0}%`,
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs text-zinc-300">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={togglePlay}
                          className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                        >
                          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                        </button>
                        <span className="font-mono text-[11px] text-zinc-400">
                          {formatTime(currentTime)} / {formatTime(videoDuration)}
                        </span>
                      </div>

                      <button
                        onClick={handleFullscreen}
                        className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                        title="Toggle Fullscreen"
                      >
                        <Maximize className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Video Caption */}
            {config.caption && (
              <p className="mt-4 text-xs sm:text-sm text-pink-200/90 font-serif italic max-w-lg">
                "{config.caption}"
              </p>
            )}

            {/* Continue Button */}
            <div className="mt-8 flex items-center justify-center">
              <button
                onClick={() => {
                  globalAudio.playChapterTransition();
                  onNext();
                }}
                className="py-3.5 px-8 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs sm:text-sm tracking-[0.2em] uppercase transition-all duration-300 shadow-xl shadow-purple-500/30 flex items-center gap-2 cursor-pointer hover:scale-105"
              >
                <span>{isEnded ? 'CONTINUE TO CHAPTER 04' : 'NEXT CHAPTER'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

