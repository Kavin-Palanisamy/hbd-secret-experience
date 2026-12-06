export interface MemoryItem {
  id: string;
  imageUrl: string;
  title: string;
  description: string;
  date?: string;
}

export interface GlobalSounds {
  scrollSoundUrl?: string;
  tapSoundUrl?: string;
  chapterTransitionSoundUrl?: string;
  successSoundUrl?: string;
}

export interface StarIntroConfig {
  recipientName?: string;
  photoUrl: string;
  title?: string;
  subtitle?: string;
  introMusicUrl?: string;
  titleRevealSoundUrl?: string;
}

export interface Chapter1Config {
  recipientName: string;
  birthdayWish: string;
  additionalMessage?: string;
  celebrationSoundUrl?: string;
}

export interface Chapter2Config {
  candleCelebrationSoundUrl?: string;
}

export interface Chapter3Config {
  videoUrl: string;
  backgroundAudioUrl?: string;
  caption?: string;
}

export interface Chapter4Config {
  audioUrl: string;
  caption?: string;
}

export interface Chapter5Config {
  memories: MemoryItem[];
}

export interface Chapter6Config {
  thankYouMessage: string;
  senderName: string;
  specialThanks?: string;
  finalMusicUrl?: string;
}

export interface BirthdayConfig {
  id: string;
  createdAt: string;
  updatedAt: string;
  
  // Section A
  recipientName: string;
  senderName: string;
  birthdayWish: string;
  thankYouMessage: string;
  
  // Section B
  globalSounds: GlobalSounds;

  // Opening Sequence — Star Portrait Intro (Stage 0 / Chapter 7 Opening)
  starIntro?: StarIntroConfig;

  // Chapters
  chapter1: Chapter1Config;
  chapter2: Chapter2Config;
  chapter3: Chapter3Config;
  chapter4: Chapter4Config;
  chapter5: Chapter5Config;
  chapter6: Chapter6Config;
}

export interface CreateBirthdayPayload extends Omit<BirthdayConfig, 'id' | 'createdAt' | 'updatedAt'> {
  id?: string;
}

