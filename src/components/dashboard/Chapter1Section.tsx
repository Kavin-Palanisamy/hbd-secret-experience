import React from 'react';
import { Chapter1Config } from '../../types/birthday';
import { MediaUploader } from './MediaUploader';
import { Sparkles, KeyRound } from 'lucide-react';

interface Chapter1Props {
  config: Chapter1Config;
  birthdayId: string;
  defaultRecipientName: string;
  defaultBirthdayWish: string;
  onChange: (config: Chapter1Config) => void;
}

export const Chapter1Section: React.FC<Chapter1Props> = ({
  config,
  birthdayId,
  defaultRecipientName,
  defaultBirthdayWish,
  onChange,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-3 rounded-xl bg-zinc-900/40 border border-zinc-800 text-xs text-zinc-300 flex items-center gap-2">
        <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          <strong>Chapter 1: The Birthday Reveal</strong> features a dramatic press-and-hold quantum unlocking mechanic before exploding into fireworks and revealing this message.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Confirmed Recipient Name
          </label>
          <input
            type="text"
            placeholder={defaultRecipientName || 'e.g. Alex'}
            value={config.recipientName || ''}
            onChange={(e) => onChange({ ...config, recipientName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500/80 text-white text-sm outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Optional Celebration Sound</span>
          </label>
          <MediaUploader
            label="Custom Reveal Celebration Sound"
            sublabel="Plays upon 100% unlock"
            accept="audio"
            birthdayId={birthdayId}
            valueUrl={config.celebrationSoundUrl}
            onUploadSuccess={(url) => onChange({ ...config, celebrationSoundUrl: url })}
            onRemove={() => onChange({ ...config, celebrationSoundUrl: '' })}
            maxSizeMB={15}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
          Primary Birthday Message Revealed Upon Unlock
        </label>
        <textarea
          rows={3}
          placeholder={defaultBirthdayWish || 'Personalized wish...'}
          value={config.birthdayWish || ''}
          onChange={(e) => onChange({ ...config, birthdayWish: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500/80 text-white text-sm outline-none resize-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
          Additional Secret Message (Optional Note)
        </label>
        <input
          type="text"
          placeholder="e.g. P.S. Make sure your volume is all the way up for the next chapter!"
          value={config.additionalMessage || ''}
          onChange={(e) => onChange({ ...config, additionalMessage: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500/80 text-white text-sm outline-none"
        />
      </div>
    </div>
  );
};

