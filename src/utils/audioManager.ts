import { GlobalSounds } from '../types/birthday';
import { audioEngine } from './audioEngine';

export class AudioManager {
  private sounds: GlobalSounds = {};
  private audioCache: Map<string, HTMLAudioElement> = new Map();
  private isMuted: boolean = false;
  private isUnlocked: boolean = false;
  private lastScrollTime: number = 0;
  private lastTapTime: number = 0;
  private lastScrollY: number = 0;
  private scrollThrottleMs: number = 400;
  private tapThrottleMs: number = 80;
  private scrollListenerAttached: boolean = false;
  private clickListenerAttached: boolean = false;

  constructor() {
    // Check session mute state if previously set
    try {
      const savedMute = sessionStorage.getItem('birthday_muted');
      if (savedMute !== null) {
        this.isMuted = savedMute === 'true';
      }
    } catch {}
  }

  public setSounds(sounds: GlobalSounds) {
    this.sounds = { ...sounds };
    this.preloadSounds();
  }

  private preloadSounds() {
    const urls = [
      this.sounds.scrollSoundUrl,
      this.sounds.tapSoundUrl,
      this.sounds.chapterTransitionSoundUrl,
      this.sounds.successSoundUrl,
    ].filter(Boolean) as string[];

    urls.forEach(url => {
      if (!this.audioCache.has(url)) {
        try {
          const audio = new Audio(url);
          audio.preload = 'auto';
          this.audioCache.set(url, audio);
        } catch (e) {
          console.warn('Failed to preload audio:', url, e);
        }
      }
    });
  }

  public unlockAudio() {
    if (this.isUnlocked) return;
    this.isUnlocked = true;

    // Unlock Web Audio context if used
    try {
      const silentAudio = new Audio();
      silentAudio.play().catch(() => {});
    } catch {}
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    try {
      sessionStorage.setItem('birthday_muted', String(this.isMuted));
    } catch {}

    // Also notify procedural audioEngine
    if (audioEngine.getMuted() !== this.isMuted) {
      audioEngine.toggleMute();
    }

    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    try {
      sessionStorage.setItem('birthday_muted', String(this.isMuted));
    } catch {}
  }

  private playSound(url?: string, proceduralFallback?: () => void) {
    if (this.isMuted) return;

    if (url) {
      try {
        let audio = this.audioCache.get(url);
        if (!audio) {
          audio = new Audio(url);
          this.audioCache.set(url, audio);
        }
        audio.currentTime = 0;
        audio.volume = 0.85;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // Silently catch autoplay or loading errors without breaking navigation
          });
        }
      } catch (err) {
        console.warn('Audio playback error for:', url, err);
      }
    } else if (proceduralFallback) {
      // If no custom audio was uploaded by the sender, use procedural fallback
      try {
        proceduralFallback();
      } catch {}
    }
  }

  public playTap() {
    const now = Date.now();
    if (now - this.lastTapTime < this.tapThrottleMs) return;
    this.lastTapTime = now;

    this.playSound(this.sounds.tapSoundUrl, () => {
      audioEngine.playClick();
    });
  }

  public playScroll() {
    const now = Date.now();
    if (now - this.lastScrollTime < this.scrollThrottleMs) return;
    this.lastScrollTime = now;

    this.playSound(this.sounds.scrollSoundUrl, () => {
      audioEngine.playTransition();
    });
  }

  public playChapterTransition() {
    this.playSound(this.sounds.chapterTransitionSoundUrl, () => {
      audioEngine.playTransition();
    });
  }

  public playSuccess() {
    this.playSound(this.sounds.successSoundUrl, () => {
      audioEngine.playSuccessChime();
    });
  }

  public playCelebration(customCelebrationUrl?: string) {
    if (customCelebrationUrl) {
      this.playSound(customCelebrationUrl);
    } else {
      this.playSound(this.sounds.successSoundUrl, () => {
        audioEngine.playCelebrationChime();
      });
    }
  }

  public attachGlobalListeners() {
    if (typeof window === 'undefined') return;

    // Attach scroll listener with throttling and delta threshold
    if (!this.scrollListenerAttached) {
      this.lastScrollY = window.scrollY;
      const onScroll = () => {
        const currentY = window.scrollY;
        const delta = Math.abs(currentY - this.lastScrollY);
        if (delta > 25) {
          this.playScroll();
          this.lastScrollY = currentY;
        }
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      this.scrollListenerAttached = true;
    }

    // Attach click listener for interactive elements
    if (!this.clickListenerAttached) {
      const onClick = (e: MouseEvent) => {
        // Unlock on first interaction
        this.unlockAudio();

        const target = e.target as HTMLElement | null;
        if (!target) return;

        // Check if clicked element or its closest parent is a button, link, or role="button"
        const interactive = target.closest('button, a, [role="button"], input[type="submit"], input[type="button"]');
        if (interactive) {
          // Prevent duplicates when nested elements dispatch
          const now = Date.now();
          if (now - this.lastTapTime > this.tapThrottleMs) {
            this.playTap();
          }
        }
      };

      document.addEventListener('click', onClick, true);
      this.clickListenerAttached = true;
    }
  }

  public cleanup() {
    // Stop any cached audios
    this.audioCache.forEach(audio => {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {}
    });
    this.audioCache.clear();
  }
}

export const globalAudio = new AudioManager();
