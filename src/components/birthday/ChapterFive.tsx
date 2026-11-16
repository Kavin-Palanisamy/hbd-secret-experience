import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Images, ChevronLeft, ChevronRight, Maximize2, X, Calendar, ArrowRight } from 'lucide-react';
import { Chapter5Config, MemoryItem } from '../../types/birthday';
import { globalAudio } from '../../utils/audioManager';

interface ChapterFiveProps {
  config: Chapter5Config;
  onNext: () => void;
}

export const ChapterFive: React.FC<ChapterFiveProps> = ({ config, onNext }) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [fullscreenImage, setFullscreenImage] = useState<MemoryItem | null>(null);

  const memories = config.memories || [];
  const total = memories.length;
  const currentMemory = memories[currentIndex] || {
    id: 'placeholder',
    imageUrl: '',
    title: 'A Beautiful Memory',
    description: '',
    date: '',
  };

  const handlePrev = () => {
    globalAudio.playTap();
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
  };

  const handleNext = () => {
    globalAudio.playTap();
    setCurrentIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
  };

  // Touch swipe support for mobile
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 50) {
      handleNext();
    } else if (diff < -50) {
      handlePrev();
    }
    setTouchStartX(null);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-black select-none overflow-hidden">
      {/* Background radial gradient */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[36rem] h-[36rem] bg-amber-950/20 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-2xl w-full text-center flex flex-col items-center">
        {/* Chapter 05 Tag */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/25 text-amber-300 text-[11px] font-mono tracking-[0.25em] uppercase mb-4"
        >
          <Images className="w-3.5 h-3.5 text-amber-400" />
          <span>CHAPTER 05</span>
        </motion.div>

        <h1 className="text-2xl sm:text-4xl font-cinzel font-bold text-white tracking-wide uppercase mb-1">
          OUR MEMORIES
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mb-6 font-mono">
          MEMORY {currentIndex + 1} OF {total}
        </p>

        {/* Cinematic Card Container with Touch Swipe */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative w-full max-w-lg rounded-3xl overflow-hidden bg-zinc-950/90 border border-zinc-800 backdrop-blur-2xl shadow-2xl transition-all"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentMemory.id || `mem-${currentIndex}`}
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -25 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="flex flex-col"
            >
              {/* Photo Viewport */}
              <div className="relative w-full h-72 sm:h-96 bg-zinc-950 flex items-center justify-center overflow-hidden group">
                {currentMemory.imageUrl ? (
                  <img
                    src={currentMemory.imageUrl}
                    alt={currentMemory.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="text-zinc-600 text-xs">No image provided</div>
                )}

                {/* Fullscreen Button */}
                {currentMemory.imageUrl && (
                  <button
                    onClick={() => {
                      globalAudio.playTap();
                      setFullscreenImage(currentMemory);
                    }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md transition cursor-pointer shadow-lg"
                    title="View Fullscreen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                )}

                {/* Optional Date Badge */}
                {currentMemory.date && (
                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/70 border border-white/10 backdrop-blur-md text-[11px] font-mono text-amber-300 flex items-center gap-1.5 shadow-md">
                    <Calendar className="w-3 h-3 text-amber-400" />
                    <span>{currentMemory.date}</span>
                  </div>
                )}
              </div>

              {/* Memory Story Content */}
              <div className="p-5 sm:p-6 text-left border-t border-zinc-800/80 bg-zinc-900/60">
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-lg sm:text-xl font-cinzel font-bold text-amber-100">
                    {currentMemory.title}
                  </h3>
                  <span className="text-xs font-mono text-zinc-400">0{currentIndex + 1}</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
                  {currentMemory.description}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Overlay Arrows */}
          <button
            onClick={handlePrev}
            className="absolute left-3 top-1/3 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 text-white backdrop-blur-md border border-white/10 flex items-center justify-center transition cursor-pointer shadow-lg hover:scale-110 active:scale-95"
            aria-label="Previous Memory"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-3 top-1/3 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 text-white backdrop-blur-md border border-white/10 flex items-center justify-center transition cursor-pointer shadow-lg hover:scale-110 active:scale-95"
            aria-label="Next Memory"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Dots Navigation */}
        <div className="flex items-center justify-center gap-2 mt-4">
          {memories.map((_, idx) => (
            <button
              key={`dot-${idx}`}
              onClick={() => {
                globalAudio.playTap();
                setCurrentIndex(idx);
              }}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                currentIndex === idx ? 'w-8 bg-amber-400' : 'w-2 bg-zinc-700 hover:bg-zinc-500'
              }`}
            />
          ))}
        </div>

        {/* Next Chapter Button */}
        <div className="mt-8">
          <button
            onClick={() => {
              globalAudio.playChapterTransition();
              onNext();
            }}
            className="py-3.5 px-8 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs sm:text-sm tracking-[0.2em] uppercase transition-all duration-300 shadow-xl shadow-purple-500/30 flex items-center gap-2 cursor-pointer hover:scale-105"
          >
            <span>CONTINUE TO CHAPTER 06</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Fullscreen Modal Viewer */}
      <AnimatePresence>
        {fullscreenImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl p-4">
            <button
              onClick={() => {
                globalAudio.playTap();
                setFullscreenImage(null);
              }}
              className="absolute top-6 right-6 p-2 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-white transition cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="max-w-4xl max-h-[85vh] flex flex-col items-center">
              <img
                src={fullscreenImage.imageUrl}
                alt={fullscreenImage.title}
                className="max-h-[75vh] w-auto object-contain rounded-2xl shadow-2xl"
              />
              <div className="mt-3 text-center">
                <h4 className="text-white font-cinzel font-bold text-lg">{fullscreenImage.title}</h4>
                <p className="text-zinc-400 text-xs mt-1">{fullscreenImage.description}</p>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

