import React from 'react';
import { Volume2, MousePointerClick, ArrowRightLeft, Award, Sparkles } from 'lucide-react';
import { MediaUploader } from './MediaUploader';
import { GlobalSounds } from '../../types/birthday';

interface GlobalSoundsProps {
  sounds: GlobalSounds;
  birthdayId: string;
  onChange: (sounds: GlobalSounds) => void;
}

export const GlobalSoundsSection: React.FC<GlobalSoundsProps> = ({
  sounds,
  birthdayId,
  onChange,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-purple-900/20 border border-purple-500/30 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-zinc-300">
          <p className="font-semibold text-white mb-0.5">Custom Sound Effects</p>
          <p className="text-zinc-400">
            Upload custom sounds to personalize the recipient's touch and scroll interactions. Short 1–2 second audio clips (SFX, chimes, pops, cheers) work best!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Scroll Sound */}
        <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
          <div className="flex items-center gap-2 mb-3">
            <Volume2 className="w-4 h-4 text-purple-400" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              1. Scroll Sound
            </h4>
          </div>
          <MediaUploader
            label="Scroll Sound SFX"
            sublabel="Ideal: ~1-2 sec soft whoosh or slide"
            accept="audio"
            birthdayId={birthdayId}
            valueUrl={sounds.scrollSoundUrl}
            onUploadSuccess={(url) => onChange({ ...sounds, scrollSoundUrl: url })}
            onRemove={() => onChange({ ...sounds, scrollSoundUrl: undefined })}
            maxSizeMB={10}
          />
        </div>

        {/* Tap/Click Sound */}
        <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
          <div className="flex items-center gap-2 mb-3">
            <MousePointerClick className="w-4 h-4 text-pink-400" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              2. Tap / Click Sound
            </h4>
          </div>
          <MediaUploader
            label="Tap / Click SFX"
            sublabel="Ideal: ~1-2 sec click, bubble or chime"
            accept="audio"
            birthdayId={birthdayId}
            valueUrl={sounds.tapSoundUrl}
            onUploadSuccess={(url) => onChange({ ...sounds, tapSoundUrl: url })}
            onRemove={() => onChange({ ...sounds, tapSoundUrl: undefined })}
            maxSizeMB={10}
          />
        </div>

        {/* Chapter Transition Sound */}
        <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
          <div className="flex items-center gap-2 mb-3">
            <ArrowRightLeft className="w-4 h-4 text-amber-400" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              3. Chapter Transition
            </h4>
          </div>
          <MediaUploader
            label="Transition Audio"
            sublabel="Played when advancing between chapters"
            accept="audio"
            birthdayId={birthdayId}
            valueUrl={sounds.chapterTransitionSoundUrl}
            onUploadSuccess={(url) => onChange({ ...sounds, chapterTransitionSoundUrl: url })}
            onRemove={() => onChange({ ...sounds, chapterTransitionSoundUrl: undefined })}
            maxSizeMB={10}
          />
        </div>

        {/* Success / Completion Sound */}
        <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              4. Success / Completion
            </h4>
          </div>
          <MediaUploader
            label="Success Fanfare SFX"
            sublabel="Played on unlocking or achievements"
            accept="audio"
            birthdayId={birthdayId}
            valueUrl={sounds.successSoundUrl}
            onUploadSuccess={(url) => onChange({ ...sounds, successSoundUrl: url })}
            onRemove={() => onChange({ ...sounds, successSoundUrl: undefined })}
            maxSizeMB={10}
          />
        </div>
      </div>
    </div>
  );
};

