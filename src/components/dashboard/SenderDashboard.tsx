import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Heart,
  Volume2,
  Video,
  Mic,
  Images,
  Award,
  Eye,
  Send,
  AlertTriangle,
  Flame,
  CheckCircle2,
  ArrowLeft,
  Star,
} from 'lucide-react';
import { BirthdayConfig, MemoryItem } from '../../types/birthday';
import { birthdayApi } from '../../services/birthdayApi';
import { PersonalInfoSection } from './PersonalInfoSection';
import { BirthdayStarIntroSection } from './BirthdayStarIntroSection';
import { GlobalSoundsSection } from './GlobalSoundsSection';
import { Chapter1Section } from './Chapter1Section';
import { Chapter2Section } from './Chapter2Section';
import { Chapter3Section } from './Chapter3Section';
import { Chapter4Section } from './Chapter4Section';
import { Chapter5Section } from './Chapter5Section';
import { Chapter6Section } from './Chapter6Section';
import { DashboardPreviewModal } from './DashboardPreviewModal';
import { PublishModal } from './PublishModal';

interface SenderDashboardProps {
  onNavigate?: (path: string) => void;
}

export const SenderDashboard: React.FC<SenderDashboardProps> = ({ onNavigate }) => {
  // Generate a draft ID for uploads during session
  const [draftId] = useState<string>(() => {
    return 'draft-' + Math.random().toString(36).substring(2, 9);
  });

  const [config, setConfig] = useState<BirthdayConfig>(() => {
    const emptyStarIntro = {
      recipientName: '',
      photoUrl: '',
      title: '',
      subtitle: '',
      introMusicUrl: '',
      titleRevealSoundUrl: '',
    };

    // Check localStorage for draft
    try {
      const saved = localStorage.getItem('hbd_sender_draft');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          starIntro: { ...emptyStarIntro, ...(parsed.starIntro || {}) },
        };
      }
    } catch {}

    const initialMemories: MemoryItem[] = Array.from({ length: 6 }, (_, i) => ({
      id: `memory-${i + 1}`,
      imageUrl: '',
      title: '',
      description: '',
      date: '',
    }));

    return {
      id: '',
      createdAt: '',
      updatedAt: '',
      recipientName: '',
      senderName: '',
      birthdayWish: '',
      thankYouMessage: '',
      globalSounds: {},
      starIntro: emptyStarIntro,
      chapter1: {
        recipientName: '',
        birthdayWish: '',
        additionalMessage: '',
        celebrationSoundUrl: '',
      },
      chapter2: {
        candleCelebrationSoundUrl: '',
      },
      chapter3: {
        videoUrl: '',
        backgroundAudioUrl: '',
        caption: '',
      },
      chapter4: {
        audioUrl: '',
        caption: '',
      },
      chapter5: {
        memories: initialMemories,
      },
      chapter6: {
        thankYouMessage: '',
        senderName: '',
        specialThanks: '',
        finalMusicUrl: '',
      },
    };
  });

  const [activeSection, setActiveSection] = useState<string>('personal');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [publishModalData, setPublishModalData] = useState<{
    id: string;
    url: string;
  } | null>(null);

  // Autosave draft
  useEffect(() => {
    try {
      localStorage.setItem('hbd_sender_draft', JSON.stringify(config));
    } catch {}
  }, [config]);

  // Validation function
  const validateForm = (): string[] => {
    const errors: string[] = [];
    if (!config.recipientName.trim()) {
      errors.push("Birthday person's name is required (Section A / Star Intro).");
    }
    if (!config.starIntro?.photoUrl?.trim()) {
      errors.push("Birthday Star Introduction requires uploading the birthday person's photograph.");
    }
    if (!config.senderName.trim()) {
      errors.push("Sender's name is required (Section A).");
    }
    if (!config.birthdayWish.trim()) {
      errors.push('Personalized birthday wish is required (Section A).');
    }
    if (!config.thankYouMessage.trim()) {
      errors.push('Final thank-you message is required (Section A).');
    }
    if (!config.chapter3.videoUrl) {
      errors.push('Chapter 3 requires a surprise video file to be uploaded.');
    }
    if (!config.chapter4.audioUrl) {
      errors.push('Chapter 4 requires a personal voice recording file to be uploaded.');
    }

    // Memories validation
    if (!config.chapter5.memories || config.chapter5.memories.length !== 6) {
      errors.push('Chapter 5 requires exactly 6 memories.');
    } else {
      config.chapter5.memories.forEach((mem, idx) => {
        if (!mem.imageUrl) {
          errors.push(`Memory #${idx + 1} photograph is missing.`);
        }
        if (!mem.title.trim()) {
          errors.push(`Memory #${idx + 1} title is missing.`);
        }
        if (!mem.description.trim()) {
          errors.push(`Memory #${idx + 1} description is missing.`);
        }
      });
    }

    return errors;
  };

  const handlePublish = async () => {
    const errors = validateForm();
    setValidationErrors(errors);

    if (errors.length > 0) {
      // Scroll to top of validation errors
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsPublishing(true);
    try {
      const response = await birthdayApi.createBirthday({
        recipientName: config.recipientName,
        senderName: config.senderName,
        birthdayWish: config.birthdayWish,
        thankYouMessage: config.thankYouMessage,
        globalSounds: config.globalSounds,
        starIntro: {
          recipientName: config.starIntro?.recipientName?.trim() || config.recipientName.trim(),
          photoUrl: config.starIntro?.photoUrl?.trim() || '',
          title: config.starIntro?.title?.trim() || '',
          subtitle: config.starIntro?.subtitle?.trim() || '',
          introMusicUrl: config.starIntro?.introMusicUrl || '',
          titleRevealSoundUrl: config.starIntro?.titleRevealSoundUrl || '',
        },
        chapter1: {
          recipientName: config.chapter1.recipientName || config.recipientName,
          birthdayWish: config.chapter1.birthdayWish || config.birthdayWish,
          additionalMessage: config.chapter1.additionalMessage,
          celebrationSoundUrl: config.chapter1.celebrationSoundUrl,
        },
        chapter2: config.chapter2,
        chapter3: config.chapter3,
        chapter4: config.chapter4,
        chapter5: config.chapter5,
        chapter6: {
          thankYouMessage: config.chapter6.thankYouMessage || config.thankYouMessage,
          senderName: config.chapter6.senderName || config.senderName,
          specialThanks: config.chapter6.specialThanks,
          finalMusicUrl: config.chapter6.finalMusicUrl,
        },
      });

      setIsPublishing(false);
      setIsPreviewOpen(false);

      // Clear draft after successful publishing
      localStorage.removeItem('hbd_sender_draft');

      if (onNavigate) {
        onNavigate(`/create/success/${response.id}`);
      } else {
        setPublishModalData({
          id: response.id,
          url: response.url,
        });
      }
    } catch (err: unknown) {
      setIsPublishing(false);
      const msg = err instanceof Error ? err.message : 'Publish failed. Check backend connection.';
      setValidationErrors([msg]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navItems = [
    { id: 'personal', label: 'Personal Info', icon: Heart, badge: 'A' },
    { id: 'star-intro', label: 'Star Intro', icon: Star, badge: '★' },
    { id: 'sounds', label: 'Global Audio', icon: Volume2, badge: 'B' },
    { id: 'ch1', label: 'Ch 1: The Reveal', icon: Sparkles, badge: '1' },
    { id: 'ch2', label: 'Ch 2: Make A Wish', icon: Flame, badge: '2' },
    { id: 'ch3', label: 'Ch 3: Surprise Video', icon: Video, badge: '3' },
    { id: 'ch4', label: 'Ch 4: Voice Memo', icon: Mic, badge: '4' },
    { id: 'ch5', label: 'Ch 5: 6 Memories', icon: Images, badge: '5' },
    { id: 'ch6', label: 'Ch 6: Finale Credits', icon: Award, badge: '6' },
  ];

  return (
    <div className="min-h-screen bg-black text-white relative selection:bg-purple-500/30 selection:text-purple-200">
      {/* Background Lighting Gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-900/20 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-pink-900/15 rounded-full blur-[120px]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-amber-900/15 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Top Header */}
        <header className="mb-8 border-b border-zinc-800/80 pb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[10px] font-mono tracking-widest uppercase">
                Creator Studio
              </span>
              <span className="text-zinc-400 text-xs font-mono">• Draft ID: {draftId}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white flex items-center gap-3">
              <span>The Birthday Experience Builder</span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-xl">
              Design a customized, cinematic six-chapter birthday presentation. Upload videos, personal voice notes, memories, and touch sound effects.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white transition cursor-pointer"
                title="Back to Landing Page"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('/create/preview')}
                className="px-3.5 py-2.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/40 border border-purple-500/30 text-purple-200 text-xs font-cinzel font-semibold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer shadow-md"
                title="Full-page recipient view preview"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Full Preview</span>
              </button>
            )}

            <button
              onClick={() => setIsPreviewOpen(true)}
              className="px-3.5 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 hover:border-zinc-500 text-zinc-200 text-xs font-cinzel font-semibold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Eye className="w-4 h-4 text-amber-400" />
              <span>Quick Verify</span>
            </button>

            <button
              onClick={handlePublish}
              disabled={isPublishing}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-zinc-950 font-cinzel font-bold text-xs tracking-wider uppercase transition flex items-center gap-2 cursor-pointer shadow-lg shadow-purple-500/20 disabled:opacity-50"
            >
              {isPublishing ? (
                <span>Publishing...</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Publish Experience</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Validation Errors Alert Box */}
        {validationErrors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs space-y-1.5"
          >
            <div className="flex items-center gap-2 font-bold text-rose-300">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Please complete the required items before publishing:</span>
            </div>
            <ul className="list-disc list-inside space-y-1 pl-2 text-rose-300/90">
              {validationErrors.map((err, i) => (
                <li key={`val-err-${i}`}>{err}</li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Section Navigation Tabs */}
        <div className="flex border-b border-zinc-800 mb-8 overflow-x-auto gap-2 pb-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'bg-purple-600/30 text-white border border-purple-500/50 shadow-md shadow-purple-500/10'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-zinc-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Content Area */}
        <div className="space-y-6">
          {activeSection === 'personal' && (
            <div className="p-6 rounded-3xl bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-xl shadow-xl">
              <div className="mb-5">
                <span className="text-[11px] font-mono tracking-widest text-purple-400 uppercase">
                  SECTION A
                </span>
                <h2 className="text-xl font-cinzel font-bold text-white mt-1">
                  Personal Information & Core Wishes
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  The foundational names and messages used throughout the birthday journey.
                </p>
              </div>
              <PersonalInfoSection
                recipientName={config.recipientName}
                senderName={config.senderName}
                birthdayWish={config.birthdayWish}
                thankYouMessage={config.thankYouMessage}
                onChange={(fields) =>
                  setConfig((prev) => ({
                    ...prev,
                    ...fields,
                    ...(fields.recipientName !== undefined
                      ? {
                          starIntro: {
                            photoUrl: prev.starIntro?.photoUrl || '',
                            ...prev.starIntro,
                            recipientName: fields.recipientName,
                          },
                        }
                      : {}),
                  }))
                }
              />
            </div>
          )}

          {activeSection === 'star-intro' && (
            <div className="p-6 rounded-3xl bg-zinc-950/70 border border-amber-500/30 backdrop-blur-xl shadow-xl">
              <div className="mb-5">
                <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase">
                  OPENING SEQUENCE • MANDATORY PORTRAIT
                </span>
                <h2 className="text-xl font-cinzel font-bold text-white mt-1">
                  Birthday Star Introduction
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Opening cosmic sequence where thousands of animated stars reconstruct the birthday person&apos;s portrait before unveiling their name in metallic cinema typography.
                </p>
              </div>
              <BirthdayStarIntroSection
                config={
                  config.starIntro || {
                    recipientName: config.recipientName,
                    photoUrl: '',
                    title: '',
                    subtitle: '',
                    introMusicUrl: '',
                    titleRevealSoundUrl: '',
                  }
                }
                birthdayId={draftId}
                recipientName={config.recipientName}
                onChange={(starIntro, syncedRecipientName) =>
                  setConfig((prev) => ({
                    ...prev,
                    starIntro,
                    ...(syncedRecipientName !== undefined
                      ? { recipientName: syncedRecipientName }
                      : {}),
                  }))
                }
              />
            </div>
          )}

          {activeSection === 'sounds' && (
            <div className="p-6 rounded-3xl bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-xl shadow-xl">
              <div className="mb-5">
                <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase">
                  SECTION B • MANDATORY INTERACTION SOUNDS
                </span>
                <h2 className="text-xl font-cinzel font-bold text-white mt-1">
                  Global Interaction Sounds
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Upload custom audio clips triggered whenever the recipient scrolls, taps buttons, switches chapters, or unlocks items.
                </p>
              </div>
              <GlobalSoundsSection
                sounds={config.globalSounds}
                birthdayId={draftId}
                onChange={(sounds) => setConfig((prev) => ({ ...prev, globalSounds: sounds }))}
              />
            </div>
          )}

          {activeSection === 'ch1' && (
            <div className="p-6 rounded-3xl bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-xl shadow-xl">
              <div className="mb-5">
                <span className="text-[11px] font-mono tracking-widest text-purple-400 uppercase">
                  SECTION C • CHAPTER 01
                </span>
                <h2 className="text-xl font-cinzel font-bold text-white mt-1">
                  The Birthday Reveal
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Recipient holds to unlock their identity and detonates a celebration reveal.
                </p>
              </div>
              <Chapter1Section
                config={config.chapter1}
                birthdayId={draftId}
                defaultRecipientName={config.recipientName}
                defaultBirthdayWish={config.birthdayWish}
                onChange={(ch1) => setConfig((prev) => ({ ...prev, chapter1: ch1 }))}
              />
            </div>
          )}

          {activeSection === 'ch2' && (
            <div className="p-6 rounded-3xl bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-xl shadow-xl">
              <div className="mb-5">
                <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase">
                  SECTION D • CHAPTER 02
                </span>
                <h2 className="text-xl font-cinzel font-bold text-white mt-1">
                  Make a Wish — Interactive Cake
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Interactive 3D cake with real-time microphone breath detection and smoke simulation.
                </p>
              </div>
              <Chapter2Section
                config={config.chapter2}
                birthdayId={draftId}
                onChange={(ch2) => setConfig((prev) => ({ ...prev, chapter2: ch2 }))}
              />
            </div>
          )}

          {activeSection === 'ch3' && (
            <div className="p-6 rounded-3xl bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-xl shadow-xl">
              <div className="mb-5">
                <span className="text-[11px] font-mono tracking-widest text-pink-400 uppercase">
                  SECTION E • CHAPTER 03
                </span>
                <h2 className="text-xl font-cinzel font-bold text-white mt-1">
                  The Surprise Video
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Upload a personal video message with custom caption and optional background audio.
                </p>
              </div>
              <Chapter3Section
                config={config.chapter3}
                birthdayId={draftId}
                onChange={(ch3) => setConfig((prev) => ({ ...prev, chapter3: ch3 }))}
              />
            </div>
          )}

          {activeSection === 'ch4' && (
            <div className="p-6 rounded-3xl bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-xl shadow-xl">
              <div className="mb-5">
                <span className="text-[11px] font-mono tracking-widest text-purple-400 uppercase">
                  SECTION F • CHAPTER 04
                </span>
                <h2 className="text-xl font-cinzel font-bold text-white mt-1">
                  A Voice From The Heart
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Upload an audio message rendered with an animated acoustic waveform.
                </p>
              </div>
              <Chapter4Section
                config={config.chapter4}
                birthdayId={draftId}
                onChange={(ch4) => setConfig((prev) => ({ ...prev, chapter4: ch4 }))}
              />
            </div>
          )}

          {activeSection === 'ch5' && (
            <div className="p-6 rounded-3xl bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-xl shadow-xl">
              <div className="mb-5">
                <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase">
                  SECTION G • CHAPTER 05
                </span>
                <h2 className="text-xl font-cinzel font-bold text-white mt-1">
                  Our Memories (Exactly 6 Photographs)
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Upload exactly six defining photographs along with titles and story captions.
                </p>
              </div>
              <Chapter5Section
                config={config.chapter5}
                birthdayId={draftId}
                onChange={(ch5) => setConfig((prev) => ({ ...prev, chapter5: ch5 }))}
              />
            </div>
          )}

          {activeSection === 'ch6' && (
            <div className="p-6 rounded-3xl bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-xl shadow-xl">
              <div className="mb-5">
                <span className="text-[11px] font-mono tracking-widest text-purple-400 uppercase">
                  SECTION H • CHAPTER 06
                </span>
                <h2 className="text-xl font-cinzel font-bold text-white mt-1">
                  The Final Thank You & Credits
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Credits roll, celebration fireworks, special thanks, and optional finale music.
                </p>
              </div>
              <Chapter6Section
                config={config.chapter6}
                birthdayId={draftId}
                defaultSenderName={config.senderName}
                defaultThankYou={config.thankYouMessage}
                onChange={(ch6) => setConfig((prev) => ({ ...prev, chapter6: ch6 }))}
              />
            </div>
          )}
        </div>

        {/* Floating Quick Action Bar */}
        <div className="mt-8 flex items-center justify-between p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Draft automatically preserved locally</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsPreviewOpen(true)}
              className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition cursor-pointer"
            >
              Preview Experience
            </button>
            <button
              onClick={handlePublish}
              disabled={isPublishing}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 text-zinc-950 font-bold text-xs tracking-wider uppercase transition cursor-pointer shadow-md disabled:opacity-50"
            >
              {isPublishing ? 'Publishing...' : 'Publish Experience'}
            </button>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      <DashboardPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        config={config}
        onProceedToPublish={handlePublish}
      />

      {/* Published Modal */}
      {publishModalData && (
        <PublishModal
          isOpen={Boolean(publishModalData)}
          onClose={() => setPublishModalData(null)}
          birthdayId={publishModalData.id}
          shareableUrl={publishModalData.url}
          recipientName={config.recipientName}
        />
      )}
    </div>
  );
};

