import React, { useState } from 'react';
import { Sparkles, User, Type, Music, Zap, Play, AlertCircle } from 'lucide-react';
import { StarIntroConfig } from '../../types/birthday';
import { PortraitCropUploader } from './PortraitCropUploader';
import { MediaUploader } from './MediaUploader';
import { StarPortraitReveal } from '../birthday/StarPortraitReveal';

interface BirthdayStarIntroSectionProps {
  config: StarIntroConfig;
  birthdayId: string;
  recipientName: string;
  onChange: (updatedIntro: StarIntroConfig, syncedRecipientName?: string) => void;
}

export const BirthdayStarIntroSection: React.FC<BirthdayStarIntroSectionProps> = ({
  config,
  birthdayId,
  recipientName,
  onChange,
}) => {
  const [isIntroPreviewOpen, setIsIntroPreviewOpen] = useState<boolean>(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const effectiveName = config.recipientName !== undefined && config.recipientName !== ''
    ? config.recipientName
    : recipientName;

  const updateField = <K extends keyof StarIntroConfig>(field: K, value: StarIntroConfig[K]) => {
    setPreviewError(null);
    const nextConfig: StarIntroConfig = {
      ...config,
      [field]: value,
    };
    if (field === 'recipientName') {
      onChange(nextConfig, String(value));
    } else {
      onChange(nextConfig);
    }
  };

  const handleOpenPreview = () => {
    setPreviewError(null);
    if (!config.photoUrl?.trim()) {
      setPreviewError("Please upload and crop the birthday person's photograph first to preview the star reconstruction.");
      return;
    }
    if (!effectiveName.trim()) {
      setPreviewError("Please enter the birthday person's name first.");
      return;
    }
    setIsIntroPreviewOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Birthday Person's Name & Title & Subtitle */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-amber-400" />
            <span>Birthday Person's Name</span>
            <span className="text-amber-400 font-bold">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Kavin"
            value={effectiveName}
            onChange={(e) => updateField('recipientName', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/40 text-white text-sm placeholder:text-zinc-500 transition outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-purple-400" />
            <span>Title Text</span>
            <span className="text-[10px] text-zinc-400 font-normal">(Optional)</span>
          </label>
          <input
            type="text"
            placeholder="THE ONE AND ONLY"
            value={config.title || ''}
            onChange={(e) => updateField('title', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-purple-500/80 focus:ring-1 focus:ring-purple-500/40 text-white text-sm placeholder:text-zinc-500 transition outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>Subtitle / Tagline</span>
            <span className="text-[10px] text-zinc-400 font-normal">(Optional)</span>
          </label>
          <input
            type="text"
            placeholder="THE UNIVERSE CELEBRATES YOU."
            value={config.subtitle || ''}
            onChange={(e) => updateField('subtitle', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 focus:border-pink-500/80 focus:ring-1 focus:ring-pink-500/40 text-white text-sm placeholder:text-zinc-500 transition outline-none"
          />
        </div>
      </div>

      {/* Row 2: Mandatory Portrait Crop Uploader */}
      <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/50 border border-amber-500/20">
        <PortraitCropUploader
          birthdayId={birthdayId}
          valueUrl={config.photoUrl || ''}
          onChange={(url) => {
            setPreviewError(null);
            updateField('photoUrl', url);
          }}
        />
      </div>

      {/* Row 3: Optional Intro Music & Title Reveal Sound Effect */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-200 mb-2">
            <Music className="w-3.5 h-3.5 text-amber-400" />
            <span>Intro Background Music (Optional)</span>
          </div>
          <MediaUploader
            label="Atmospheric Background Track"
            sublabel="Plays through star formation"
            accept="audio"
            birthdayId={birthdayId}
            valueUrl={config.introMusicUrl}
            maxSizeMB={25}
            onUploadSuccess={(url) => updateField('introMusicUrl', url)}
            onRemove={() => updateField('introMusicUrl', '')}
          />
        </div>

        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-200 mb-2">
            <Zap className="w-3.5 h-3.5 text-purple-400" />
            <span>Title Reveal Sound Effect (Optional)</span>
          </div>
          <MediaUploader
            label="Mass Title Impact SFX"
            sublabel="Triggers when name illuminates"
            accept="audio"
            birthdayId={birthdayId}
            valueUrl={config.titleRevealSoundUrl}
            maxSizeMB={15}
            onUploadSuccess={(url) => updateField('titleRevealSoundUrl', url)}
            onRemove={() => updateField('titleRevealSoundUrl', '')}
          />
        </div>
      </div>

      {/* Live Preview Trigger Bar */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-purple-900/20 to-zinc-900 border border-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-xs sm:text-sm font-cinzel font-bold text-amber-200 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Live Star Portrait Intro Preview</span>
          </h4>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Watch the exact 14-second Canvas star reconstruction & metallic title reveal before publishing.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenPreview}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-zinc-950 font-cinzel font-black text-xs tracking-widest uppercase flex items-center justify-center gap-2 transition shadow-lg shadow-amber-500/25 cursor-pointer shrink-0 hover:scale-[1.02]"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Preview Star Introduction</span>
        </button>
      </div>

      {previewError && (
        <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-950/30 border border-rose-500/30 rounded-xl px-3.5 py-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{previewError}</span>
        </div>
      )}

      {/* Full-Screen Live Star Intro Preview Modal */}
      {isIntroPreviewOpen && config.photoUrl && (
        <StarPortraitReveal
          recipientName={effectiveName}
          photoUrl={config.photoUrl}
          title={config.title}
          subtitle={config.subtitle}
          introMusicUrl={config.introMusicUrl}
          titleRevealSoundUrl={config.titleRevealSoundUrl}
          autoStart={true}
          isPreviewMode={true}
          onComplete={() => setIsIntroPreviewOpen(false)}
        />
      )}
    </div>
  );
};
