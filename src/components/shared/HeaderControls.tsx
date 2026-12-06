import React, { useState } from 'react';
import { Volume2, VolumeX, Sparkles, RotateCcw } from 'lucide-react';
import { globalAudio } from '../../utils/audioManager';

interface HeaderControlsProps {
  currentChapter: number; // 0 = disclaimer, 1..6 = chapters
  totalChapters?: number;
  onReplayIntro?: () => void;
}

export const HeaderControls: React.FC<HeaderControlsProps> = ({
  currentChapter,
  totalChapters = 6,
  onReplayIntro,
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(() => globalAudio.getMuted());

  const handleToggleMute = () => {
    const next = globalAudio.toggleMute();
    setIsMuted(next);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 p-4 sm:p-5 flex items-center justify-between pointer-events-none">
      {/* Chapter Indicator */}
      <div className="pointer-events-auto flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-md shadow-lg">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span className="text-[11px] font-mono tracking-wider text-zinc-300">
          {currentChapter === 0
            ? 'INTRO'
            : `CHAPTER 0${currentChapter} / 0${totalChapters}`}
        </span>
      </div>

      {/* Right Controls: Optional Replay Intro + Audio Mute Button */}
      <div className="pointer-events-auto flex items-center gap-2">
        {onReplayIntro && (
          <button
            onClick={() => {
              globalAudio.playTap();
              onReplayIntro();
            }}
            className="px-3 py-1.5 rounded-full bg-zinc-950/70 hover:bg-zinc-900 border border-amber-500/30 text-amber-300 hover:text-amber-200 backdrop-blur-md transition-all shadow-lg cursor-pointer flex items-center gap-1.5 text-[11px] font-mono tracking-wider uppercase"
            title="Replay Star Portrait Opening"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Replay Intro</span>
          </button>
        )}

        <button
          onClick={handleToggleMute}
          className="p-2.5 rounded-full bg-zinc-950/70 hover:bg-zinc-900 border border-zinc-800/80 text-zinc-300 hover:text-white backdrop-blur-md transition-all shadow-lg cursor-pointer"
          title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          aria-label="Toggle Sound"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-emerald-400" />
          )}
        </button>
      </div>
    </header>
  );
};

