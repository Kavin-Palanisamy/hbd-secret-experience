import React from 'react';
import { Chapter3Config } from '../../types/birthday';
import { MediaUploader } from './MediaUploader';
import { Video, Music, MessageSquare } from 'lucide-react';

interface Chapter3Props {
  config: Chapter3Config;
  birthdayId: string;
  onChange: (config: Chapter3Config) => void;
}

export const Chapter3Section: React.FC<Chapter3Props> = ({
  config,
  birthdayId,
  onChange,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-pink-950/20 border border-pink-500/30 flex items-start gap-3 text-xs text-zinc-300">
        <Video className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-white mb-0.5">Chapter 3: The Surprise Video</p>
          <p className="text-zinc-400">
            Upload your surprise video message. The recipient can play, pause, toggle fullscreen, and watch your message in a cinematic theater mode.
          </p>
        </div>
      </div>

      {/* Video Uploader */}
      <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
        <MediaUploader
          label="Surprise Video File"
          sublabel="MP4, WebM, MOV supported (up to 100MB)"
          accept="video"
          birthdayId={birthdayId}
          valueUrl={config.videoUrl}
          required={true}
          onUploadSuccess={(url) => onChange({ ...config, videoUrl: url })}
          onRemove={() => onChange({ ...config, videoUrl: '' })}
          maxSizeMB={100}
        />
      </div>

      {/* Caption & Background Audio */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-pink-400" />
            <span>Optional Video Caption</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Turn sound on! From all of us in the living room..."
            value={config.caption || ''}
            onChange={(e) => onChange({ ...config, caption: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-pink-500/80 text-white text-sm outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-purple-400" />
            <span>Optional Ambient Background Audio</span>
          </label>
          <MediaUploader
            label="Background Music"
            sublabel="Soft background track beneath video"
            accept="audio"
            birthdayId={birthdayId}
            valueUrl={config.backgroundAudioUrl}
            onUploadSuccess={(url) => onChange({ ...config, backgroundAudioUrl: url })}
            onRemove={() => onChange({ ...config, backgroundAudioUrl: '' })}
            maxSizeMB={25}
          />
        </div>
      </div>
    </div>
  );
};

