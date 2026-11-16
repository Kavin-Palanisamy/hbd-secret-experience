import React from 'react';
import { Chapter2Config } from '../../types/birthday';
import { MediaUploader } from './MediaUploader';
import { Flame, Mic } from 'lucide-react';

interface Chapter2Props {
  config: Chapter2Config;
  birthdayId: string;
  onChange: (config: Chapter2Config) => void;
}

export const Chapter2Section: React.FC<Chapter2Props> = ({
  config,
  birthdayId,
  onChange,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200/90 space-y-2">
        <div className="flex items-center gap-2 font-semibold text-amber-300">
          <Flame className="w-4 h-4 text-amber-400" />
          <span>Chapter 2: Make a Wish — Interactive Birthday Cake</span>
        </div>
        <p className="text-zinc-300 leading-relaxed">
          The recipient sees a realistic candle cake and blows into their device microphone using Web Audio turbulent breath analysis. When extinguished, smoke animations and celebratory effects activate!
        </p>
        <div className="flex items-center gap-2 text-[11px] text-zinc-400">
          <Mic className="w-3.5 h-3.5 text-amber-400" />
          <span>A manual tap fallback is automatically available if mic permission is declined.</span>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
        <h4 className="text-xs font-semibold text-zinc-200 mb-2">
          Optional Candle Extinguish Celebration Sound
        </h4>
        <MediaUploader
          label="Candle Success / Extinguish Audio"
          sublabel="Optional sound that triggers the moment the candles blow out"
          accept="audio"
          birthdayId={birthdayId}
          valueUrl={config.candleCelebrationSoundUrl}
          onUploadSuccess={(url) => onChange({ ...config, candleCelebrationSoundUrl: url })}
          onRemove={() => onChange({ ...config, candleCelebrationSoundUrl: '' })}
          maxSizeMB={15}
        />
      </div>
    </div>
  );
};

