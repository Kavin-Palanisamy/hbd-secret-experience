import React from 'react';
import { Chapter5Config, MemoryItem } from '../../types/birthday';
import { MediaUploader } from './MediaUploader';
import { Images, Calendar, Type, AlignLeft, CheckCircle2 } from 'lucide-react';

interface Chapter5Props {
  config: Chapter5Config;
  birthdayId: string;
  onChange: (config: Chapter5Config) => void;
}

export const Chapter5Section: React.FC<Chapter5Props> = ({
  config,
  birthdayId,
  onChange,
}) => {
  // Ensure array has exactly 6 slots
  const memories: MemoryItem[] = Array.from({ length: 6 }, (_, idx) => {
    return (
      config.memories[idx] || {
        id: `memory-${idx + 1}`,
        imageUrl: '',
        title: '',
        description: '',
        date: '',
      }
    );
  });

  const updateMemory = (index: number, updates: Partial<MemoryItem>) => {
    const nextMemories = [...memories];
    nextMemories[index] = {
      ...nextMemories[index],
      ...updates,
      id: nextMemories[index].id || `memory-${index + 1}`,
    };
    onChange({ memories: nextMemories });
  };

  const completedCount = memories.filter(
    (m) => m.imageUrl && m.title.trim() && m.description.trim()
  ).length;

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Images className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-zinc-300">
            <p className="font-semibold text-white mb-0.5">Chapter 5: Our Memories (Exactly 6 Photos)</p>
            <p className="text-zinc-400">
              Curate exactly six defining moments. Each memory includes a photograph, title, story description, and date. The recipient will browse them via a cinematic gallery.
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-700 text-xs font-mono">
          <span className={completedCount === 6 ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
            {completedCount} / 6
          </span>
          <span className="text-zinc-400">ready</span>
        </div>
      </div>

      {/* 6 Memory Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {memories.map((mem, index) => {
          const isComplete = Boolean(mem.imageUrl && mem.title.trim() && mem.description.trim());

          return (
            <div
              key={mem.id || `memory-card-${index}`}
              className={`rounded-2xl p-4 transition-all duration-200 border flex flex-col justify-between ${
                isComplete
                  ? 'bg-zinc-900/70 border-emerald-500/40 shadow-sm shadow-emerald-500/10'
                  : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div>
                {/* Card Header */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-cinzel font-bold text-amber-400 tracking-wider">
                    PHOTO 0{index + 1}
                  </span>
                  {isComplete ? (
                    <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Complete
                    </span>
                  ) : (
                    <span className="text-[11px] text-zinc-400">Required</span>
                  )}
                </div>

                {/* Image Uploader */}
                <div className="mb-3">
                  <MediaUploader
                    label="Photograph"
                    accept="image"
                    birthdayId={birthdayId}
                    valueUrl={mem.imageUrl}
                    required={true}
                    onUploadSuccess={(url) => updateMemory(index, { imageUrl: url })}
                    onRemove={() => updateMemory(index, { imageUrl: '' })}
                    maxSizeMB={15}
                  />
                </div>

                {/* Title */}
                <div className="mb-2.5">
                  <label className="block text-[11px] font-medium text-zinc-300 mb-1 flex items-center gap-1">
                    <Type className="w-3 h-3 text-purple-400" />
                    <span>Memory Title</span>
                    <span className="text-amber-400">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. The Midnight Roadtrip"
                    value={mem.title}
                    onChange={(e) => updateMemory(index, { title: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-950/80 border border-zinc-800 focus:border-amber-500/70 text-white text-xs outline-none"
                  />
                </div>

                {/* Description */}
                <div className="mb-2.5">
                  <label className="block text-[11px] font-medium text-zinc-300 mb-1 flex items-center gap-1">
                    <AlignLeft className="w-3 h-3 text-pink-400" />
                    <span>Memory Story / Caption</span>
                    <span className="text-amber-400">*</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Tell the story behind this moment..."
                    value={mem.description}
                    onChange={(e) => updateMemory(index, { description: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-950/80 border border-zinc-800 focus:border-amber-500/70 text-white text-xs outline-none resize-none"
                  />
                </div>

                {/* Optional Date */}
                <div>
                  <label className="block text-[11px] font-medium text-zinc-300 mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-zinc-400" />
                    <span>Date (Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Summer 2023, July 14"
                    value={mem.date || ''}
                    onChange={(e) => updateMemory(index, { date: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-950/80 border border-zinc-800 focus:border-amber-500/70 text-white text-xs outline-none"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

