import React, { useState, useEffect } from 'react';
import { ArrowLeft, Send, Sparkles, AlertCircle } from 'lucide-react';
import { BirthdayConfig } from '../../types/birthday';
import { BirthdayExperience } from '../birthday/BirthdayExperience';

interface CreatePreviewPageProps {
  onNavigate: (path: string) => void;
}

export const CreatePreviewPage: React.FC<CreatePreviewPageProps> = ({ onNavigate }) => {
  const [draftConfig, setDraftConfig] = useState<BirthdayConfig | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('hbd_sender_draft');
      if (saved) {
        const parsed = JSON.parse(saved);
        setDraftConfig(parsed);
      }
    } catch {
      setDraftConfig(null);
    }
    setIsLoaded(true);
  }, []);

  if (!isLoaded) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-black text-white font-cinzel text-xs tracking-widest uppercase">
        Loading Preview...
      </div>
    );
  }

  if (!draftConfig || !draftConfig.recipientName) {
    return (
      <div className="min-h-screen w-full bg-black text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full p-8 rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-cinzel font-bold text-white mb-2">
            No Active Draft Found
          </h2>
          <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
            Configure your birthday experience in the creator dashboard first to preview the six chapters.
          </p>
          <button
            onClick={() => onNavigate('/create')}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 text-zinc-950 font-cinzel font-bold text-xs uppercase tracking-wider transition cursor-pointer hover:scale-105"
          >
            Open Creation Studio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-black text-white">
      {/* Top Floating Preview Bar */}
      <header className="fixed top-0 inset-x-0 z-50 bg-zinc-950/90 border-b border-purple-500/30 backdrop-blur-md px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 font-mono text-[10px] uppercase tracking-widest flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>Interactive Preview</span>
          </span>
          <span className="hidden sm:inline text-xs font-mono text-zinc-400">
            Previewing: <strong className="text-white">{draftConfig.recipientName}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('/create')}
            className="px-3.5 py-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-cinzel flex items-center gap-1.5 transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Editor</span>
          </button>

          <button
            onClick={() => onNavigate('/create')}
            className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer shadow-md"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publish Draft</span>
          </button>
        </div>
      </header>

      {/* Main Experience under preview banner */}
      <div className="pt-12">
        <BirthdayExperience draftConfig={draftConfig} onNavigate={onNavigate} />
      </div>
    </div>
  );
};

