import React from 'react';
import { Chapter4Config } from '../../types/birthday';
import { MediaUploader } from './MediaUploader';
import { Mic, MessageSquare } from 'lucide-react';

interface Chapter4Props {
  config: Chapter4Config;
  birthdayId: string;
  onChange: (config: Chapter4Config) => void;
}

export const Chapter4Section: React.FC<Chapter4Props> = ({
  config,
  birthdayId,
  onChange,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/30 flex items-start gap-3 text-xs text-zinc-300">
        <Mic className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-white mb-0.5">Chapter 4: A Voice From The Heart</p>
          <p className="text-zinc-400">
            "Some words are better heard." Upload a voice memo or personal message. The recipient will experience it accompanied by a pulsating acoustic waveform and ambient visuals.
          </p>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
        <MediaUploader
          label="Personal Voice Recording"
          sublabel="MP3, WAV, M4A, OGG up to 30MB"
          accept="audio"
          birthdayId={birthdayId}
          valueUrl={config.audioUrl}
          required={true}
          showWaveform={true}
          onUploadSuccess={(url) => onChange({ ...config, audioUrl: url })}
          onRemove={() => onChange({ ...config, audioUrl: '' })}
          maxSizeMB={30}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
          <span>Optional Voice Message Caption</span>
        </label>
        <input
          type="text"
          placeholder="e.g. Listen closely with headphones on..."
          value={config.caption || ''}
          onChange={(e) => onChange({ ...config, caption: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-purple-500/80 text-white text-sm outline-none"
        />
      </div>
    </div>
  );
};

