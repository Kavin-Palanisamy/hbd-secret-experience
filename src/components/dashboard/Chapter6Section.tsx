import React from 'react';
import { Chapter6Config } from '../../types/birthday';
import { MediaUploader } from './MediaUploader';
import { Award, Music, Heart, MessageSquare } from 'lucide-react';

interface Chapter6Props {
  config: Chapter6Config;
  birthdayId: string;
  defaultSenderName: string;
  defaultThankYou: string;
  onChange: (config: Chapter6Config) => void;
}

export const Chapter6Section: React.FC<Chapter6Props> = ({
  config,
  birthdayId,
  defaultSenderName,
  defaultThankYou,
  onChange,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/30 flex items-start gap-3 text-xs text-zinc-300">
        <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-white mb-0.5">Chapter 6: The Grand Finale Credits</p>
          <p className="text-zinc-400">
            A cinematic wrap-up featuring confetti, fireworks, your personal credit roll, and special mentions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Created By */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-pink-400" />
            <span>Created By Name</span>
            <span className="text-amber-400 font-bold">*</span>
          </label>
          <input
            type="text"
            placeholder={defaultSenderName || 'Your Name'}
            value={config.senderName || ''}
            onChange={(e) => onChange({ ...config, senderName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500/80 text-white text-sm outline-none"
          />
        </div>

        {/* Special Thanks */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
            <span>Special Thanks / Mentions (Optional)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Special thanks to everyone who sent video clips!"
            value={config.specialThanks || ''}
            onChange={(e) => onChange({ ...config, specialThanks: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-purple-500/80 text-white text-sm outline-none"
          />
        </div>
      </div>

      {/* Thank you message */}
      <div>
        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
          Final Closing Message
          <span className="text-amber-400 font-bold ml-1">*</span>
        </label>
        <textarea
          rows={3}
          placeholder={defaultThankYou || 'Thank you for being such an extraordinary part of our lives...'}
          value={config.thankYouMessage || ''}
          onChange={(e) => onChange({ ...config, thankYouMessage: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500/80 text-white text-sm outline-none resize-none"
        />
      </div>

      {/* Final Background Music */}
      <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
        <label className="block text-xs font-medium text-zinc-300 mb-2 flex items-center gap-1.5">
          <Music className="w-3.5 h-3.5 text-amber-400" />
          <span>Optional Final Background Soundtrack</span>
        </label>
        <MediaUploader
          label="Grand Finale Music"
          sublabel="Triumphant music played during the closing credits"
          accept="audio"
          birthdayId={birthdayId}
          valueUrl={config.finalMusicUrl}
          onUploadSuccess={(url) => onChange({ ...config, finalMusicUrl: url })}
          onRemove={() => onChange({ ...config, finalMusicUrl: '' })}
          maxSizeMB={25}
        />
      </div>
    </div>
  );
};

