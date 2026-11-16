import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mic, Play, Pause, ArrowRight, Volume2, Sparkles, Heart } from 'lucide-react';
import { Chapter4Config } from '../../types/birthday';
import { globalAudio } from '../../utils/audioManager';

interface ChapterFourProps {
  config: Chapter4Config;
  onNext: () => void;
}

export const ChapterFour: React.FC<ChapterFourProps> = ({ config, onNext }) => {
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const handleStartMessage = () => {
    globalAudio.playTap();
    setHasStarted(true);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }, 200);
  };

  const togglePlay = () => {
    globalAudio.playTap();
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  // Render animated waveform on canvas
  useEffect(() => {
    if (!hasStarted || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let tick = 0;
    const render = () => {
      tick++;
      const width = (canvas.width = canvas.offsetWidth || 340);
      const height = (canvas.height = 70);
      ctx.clearRect(0, 0, width, height);

      const barCount = 42;
      const barWidth = 4;
      const gap = (width - barCount * barWidth) / (barCount - 1);
      const progress = duration ? currentTime / duration : 0;

      for (let i = 0; i < barCount; i++) {
        const pct = i / barCount;
        const isPast = pct <= progress;

        // Waveform shape modulated when playing
        const baseH = Math.sin(pct * Math.PI * 3.5) * 22 + Math.cos(pct * Math.PI * 5) * 14 + 28;
        const dynamicMultiplier = isPlaying ? 0.7 + Math.sin(tick * 0.12 + i * 0.4) * 0.35 : 0.6;
        const barH = Math.max(6, baseH * dynamicMultiplier);

        const x = i * (barWidth + gap);
        const y = (height - barH) / 2;

        ctx.fillStyle = isPast ? '#a855f7' : isPlaying ? '#e4e4e7' : '#71717a';
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, 2.5);
        ctx.fill();
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [hasStarted, isPlaying, currentTime, duration]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-black select-none overflow-hidden">
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={config.audioUrl}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          setIsPlaying(false);
          globalAudio.playSuccess();
        }}
      />

      {/* Pulsing Acoustic Glow */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] bg-purple-900/20 rounded-full blur-[140px] pointer-events-none transition-transform duration-700 ${
          isPlaying ? 'scale-125' : 'scale-90'
        }`}
      />

      <div className="relative z-10 max-w-xl w-full text-center flex flex-col items-center">
        {/* Chapter 04 Tag */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-400/10 border border-purple-400/25 text-purple-300 text-[11px] font-mono tracking-[0.25em] uppercase mb-4"
        >
          <Mic className="w-3.5 h-3.5 text-purple-400" />
          <span>CHAPTER 04</span>
        </motion.div>

        {!hasStarted ? (
          /* Initial Screen */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center mt-4"
          >
            <h2 className="text-xl sm:text-2xl font-cinzel font-light text-zinc-300 tracking-widest uppercase mb-2">
              SOME WORDS ARE BETTER HEARD.
            </h2>
            <h1 className="text-2xl sm:text-4xl font-cinzel font-bold text-white tracking-wide uppercase mb-8">
              A MESSAGE JUST FOR YOU.
            </h1>

            <button
              onClick={handleStartMessage}
              className="py-5 px-10 rounded-full bg-gradient-to-r from-purple-600 via-pink-500 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-white font-cinzel font-bold text-sm sm:text-base tracking-[0.25em] uppercase transition-all duration-300 shadow-2xl shadow-purple-500/30 flex items-center gap-3 cursor-pointer hover:scale-105 active:scale-95"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>PLAY MESSAGE</span>
            </button>
          </motion.div>
        ) : (
          /* Active Voice Note Player */
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full flex flex-col items-center"
          >
            <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white tracking-wide uppercase mb-6">
              A Voice From The Heart
            </h2>

            {/* Glassmorphic Audio Card */}
            <div className="w-full rounded-3xl bg-zinc-950/80 border border-purple-500/30 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl flex flex-col items-center gap-6">
              {/* Waveform Canvas */}
              <div className="w-full py-2">
                <canvas ref={canvasRef} className="w-full h-16 block" />
              </div>

              {/* Progress & Duration */}
              <div className="w-full flex items-center justify-between text-xs font-mono text-zinc-400 px-1">
                <span>{formatTime(currentTime)}</span>
                <div className="flex items-center gap-1.5 text-purple-400 font-sans text-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isPlaying ? 'Playing Audio' : 'Paused'}</span>
                </div>
                <span>{duration ? formatTime(duration) : '--:--'}</span>
              </div>

              {/* Play / Pause Big Button */}
              <button
                onClick={togglePlay}
                className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 hover:from-purple-500 hover:to-pink-400 text-white flex items-center justify-center shadow-lg shadow-purple-500/30 cursor-pointer hover:scale-110 active:scale-95 transition"
              >
                {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
              </button>

              {/* Optional Caption */}
              {config.caption && (
                <div className="border-t border-zinc-800/80 pt-4 w-full text-center">
                  <p className="text-xs sm:text-sm text-zinc-300 font-serif italic">
                    "{config.caption}"
                  </p>
                </div>
              )}
            </div>

            {/* Next Chapter Button */}
            <div className="mt-8 flex items-center justify-center">
              <button
                onClick={() => {
                  globalAudio.playChapterTransition();
                  onNext();
                }}
                className="py-3.5 px-8 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs sm:text-sm tracking-[0.2em] uppercase transition-all duration-300 shadow-xl shadow-purple-500/30 flex items-center gap-2 cursor-pointer hover:scale-105"
              >
                <span>CONTINUE TO CHAPTER 05</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

