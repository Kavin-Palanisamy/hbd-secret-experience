import React, { useState } from 'react';
import {
  Gift,
  ArrowRight,
  Sparkles,
  Flame,
  Video,
  Mic,
  Images,
  Award,
  Heart,
  Share2,
  CheckCircle2,
  Play,
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [invitationCode, setInvitationCode] = useState<string>('');
  const [inputError, setInputError] = useState<string | null>(null);

  const handleOpenInvitation = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = invitationCode.trim();
    if (!raw) {
      setInputError('Please enter a birthday code or invitation URL.');
      return;
    }

    // Extract ID if a full URL was pasted
    let id = raw;
    if (id.includes('/birthday/')) {
      id = id.split('/birthday/')[1].split('/')[0].split('?')[0];
    }
    id = id.replace(/[^a-zA-Z0-9-_]/g, '');

    if (!id) {
      setInputError('Please enter a valid birthday ID.');
      return;
    }

    setInputError(null);
    onNavigate(`/birthday/${id}`);
  };

  const sampleDemoId = 'hbd-kavin-9c2474';

  const chapters = [
    {
      num: '01',
      title: 'The Reveal',
      desc: 'Interactive press-and-hold unlock mechanism revealing personal wishes.',
      icon: Sparkles,
      color: 'from-amber-500/20 to-pink-500/10 text-amber-400 border-amber-500/30',
    },
    {
      num: '02',
      title: 'Birthday Cake',
      desc: 'Microphone blow detection extinguishing real animated candle flames.',
      icon: Flame,
      color: 'from-orange-500/20 to-red-500/10 text-orange-400 border-orange-500/30',
    },
    {
      num: '03',
      title: 'Surprise Video',
      desc: 'Cinematic video celebration with custom captions and background audio.',
      icon: Video,
      color: 'from-blue-500/20 to-purple-500/10 text-blue-400 border-blue-500/30',
    },
    {
      num: '04',
      title: 'Voice Message',
      desc: 'Heartfelt personal voice recording with visual waveform player.',
      icon: Mic,
      color: 'from-purple-500/20 to-pink-500/10 text-purple-400 border-purple-500/30',
    },
    {
      num: '05',
      title: 'Six Memories',
      desc: 'Constellation of 6 cherished photographs with titles, stories, and zoom.',
      icon: Images,
      color: 'from-pink-500/20 to-amber-500/10 text-pink-400 border-pink-500/30',
    },
    {
      num: '06',
      title: 'The Grand Finale',
      desc: 'Scroll-driven thank you animation and invitation to surprise someone else.',
      icon: Award,
      color: 'from-amber-500/20 to-purple-500/10 text-amber-300 border-amber-400/30',
    },
  ];

  return (
    <div className="min-h-screen w-full bg-black text-white relative overflow-hidden select-none flex flex-col">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[48rem] h-[36rem] bg-gradient-to-b from-purple-900/25 via-pink-900/15 to-transparent rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-[30rem] h-[30rem] bg-amber-900/15 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Container */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col items-center">
        {/* Top Brand Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[11px] font-mono tracking-[0.25em] uppercase mb-6 shadow-lg shadow-purple-500/10">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Interactive Birthday Surprise Platform</span>
        </div>

        {/* Hero Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-cinzel font-black tracking-wide text-center uppercase mb-4 max-w-4xl">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-200 to-purple-300 drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
            THE BIRTHDAY
          </span>
          <br />
          <span className="text-white drop-shadow-[0_4px_30px_rgba(255,255,255,0.2)]">
            EXPERIENCE
          </span>
        </h1>

        {/* Narrative Subtitle */}
        <p className="text-sm sm:text-base md:text-lg text-zinc-300 text-center max-w-2xl font-cormorant italic mb-8 leading-relaxed">
          &ldquo;Transform a simple birthday greeting into an unforgettable, cinematic six-chapter journey of voice, memories, music, and interactive celebration.&rdquo;
        </p>

        {/* Flow Indicator: RECEIVE → EXPERIENCE → CREATE → SHARE */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] font-mono text-zinc-400 mb-10 px-4 py-2 rounded-full bg-zinc-950/80 border border-zinc-800">
          <span className="text-amber-400 font-bold">RECEIVE</span>
          <span className="text-zinc-600">→</span>
          <span className="text-pink-400 font-bold">EXPERIENCE</span>
          <span className="text-zinc-600">→</span>
          <span className="text-purple-400 font-bold">CREATE</span>
          <span className="text-zinc-600">→</span>
          <span className="text-emerald-400 font-bold">SHARE</span>
        </div>

        {/* Action Gateways: 2 Columns (Enter Invitation OR Create New) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl mb-16">
          {/* Card A: Enter Invitation Code */}
          <div className="p-6 sm:p-7 rounded-3xl bg-zinc-950/85 border border-purple-500/30 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4">
                <Gift className="w-6 h-6 text-amber-400" />
              </div>
              <h2 className="text-lg sm:text-xl font-cinzel font-bold text-white mb-2">
                Have a Birthday Link?
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Enter your unique invitation code or paste the shared link to unlock your personalized celebration.
              </p>
            </div>

            <form onSubmit={handleOpenInvitation} className="space-y-3">
              <input
                type="text"
                value={invitationCode}
                onChange={(e) => {
                  setInvitationCode(e.target.value);
                  setInputError(null);
                }}
                placeholder="e.g. hbd-kavin-9c2474"
                className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-purple-500 text-white font-mono text-xs focus:outline-none transition"
              />
              {inputError && (
                <p className="text-[11px] text-rose-400 font-mono">{inputError}</p>
              )}
              <button
                type="submit"
                className="w-full py-3 px-5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-cinzel font-bold text-xs tracking-wider uppercase transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <span>Enter Experience</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => onNavigate(`/birthday/${sampleDemoId}`)}
                  className="text-[11px] font-mono text-zinc-400 hover:text-amber-300 transition underline underline-offset-4 cursor-pointer"
                >
                  Or explore live demo (Kavin&apos;s Celebration) →
                </button>
              </div>
            </form>
          </div>

          {/* Card B: Create Birthday Surprise */}
          <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-zinc-950 via-zinc-950 to-purple-950/40 border border-amber-500/40 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 p-[2px] mb-4 shadow-lg shadow-purple-500/20">
                <div className="w-full h-full bg-zinc-950 rounded-2xl flex items-center justify-center">
                  <Heart className="w-6 h-6 text-pink-400 fill-pink-400/20" />
                </div>
              </div>
              <h2 className="text-lg sm:text-xl font-cinzel font-bold text-white mb-2">
                Make Someone&apos;s Day
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Build a custom six-chapter website for someone you love. Add personal videos, voice notes, photos, and custom interaction sounds.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/create')}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs sm:text-sm tracking-[0.18em] uppercase transition-all duration-300 shadow-xl shadow-purple-500/30 flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Create a Birthday Surprise</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-zinc-500 text-center font-mono">
                No account required • Instant permanent link
              </p>
            </div>
          </div>
        </div>

        {/* The Six Chapters Showcase Grid */}
        <div className="w-full max-w-5xl mb-16">
          <div className="text-center mb-8">
            <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase">
              The Journey
            </span>
            <h3 className="text-2xl sm:text-3xl font-cinzel font-bold text-white mt-1">
              Six Interactive Chapters
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {chapters.map((ch) => {
              const Icon = ch.icon;
              return (
                <div
                  key={ch.num}
                  className="p-5 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 hover:border-zinc-700 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono font-bold text-zinc-500">
                        CHAPTER {ch.num}
                      </span>
                      <div className={`p-2 rounded-xl bg-gradient-to-br ${ch.color} border`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h4 className="text-base font-cinzel font-bold text-white mb-1.5">
                      {ch.title}
                    </h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {ch.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA Banner */}
        <div className="w-full max-w-3xl p-8 rounded-3xl bg-zinc-950 border border-purple-500/30 text-center relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl sm:text-2xl font-cinzel font-bold text-white mb-2">
              Ready to create an unforgettable moment?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 mb-6 max-w-md mx-auto">
              Every detail is personalized. When your friend finishes the experience, they can pay it forward to someone else.
            </p>
            <button
              onClick={() => onNavigate('/create')}
              className="py-3.5 px-8 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs tracking-[0.2em] uppercase transition shadow-lg cursor-pointer hover:scale-105"
            >
              Start Creating Now
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-6 text-center text-xs text-zinc-600 font-mono">
        <p>The Birthday Experience • Personal Interactive Web Experiences</p>
      </footer>
    </div>
  );
};

