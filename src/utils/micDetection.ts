/**
 * Web Audio API Microphone detector for detecting blowing sounds onto candles.
 * Safely handles permissions, audio analysis with RMS and frequency filtering,
 * and proper resource teardown.
 */

export class MicBlowDetector {
  private audioCtx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private isListening: boolean = false;
  private animFrameId: number | null = null;
  private onBlowCallback: (() => void) | null = null;
  private blowStreak: number = 0;
  private readonly REQUIRED_BLOW_STREAK = 5; // Sustained frames required

  public async startListening(
    onReady?: () => void,
    onBlow?: () => void,
    onError?: (error: string) => void
  ): Promise<{ success: boolean; error?: string }> {
    try {
      if (onBlow) this.onBlowCallback = onBlow;
      this.blowStreak = 0;

      // Request microphone permission only when invoked
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      this.stream = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtx();
      const source = this.audioCtx.createMediaStreamSource(stream);

      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.3;

      // Bandpass filter centered around 600Hz-1200Hz where breath/wind turbulences are prominent
      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 850;
      filter.Q.value = 1.2;

      source.connect(filter);
      filter.connect(this.analyser);

      this.isListening = true;
      if (onReady) onReady();
      this.detectLoop();

      return { success: true };
    } catch (err: unknown) {
      this.stopListening();
      const errorMessage =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied.'
          : err instanceof Error
          ? err.message
          : 'Microphone unavailable or not permitted.';
      if (onError) onError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }

  private detectLoop = () => {
    if (!this.isListening || !this.analyser) return;

    const bufferLength = this.analyser.fftSize;
    const timeData = new Uint8Array(bufferLength);
    this.analyser.getByteTimeDomainData(timeData);

    // Calculate RMS amplitude (volume level)
    let sumSquares = 0;
    for (let i = 0; i < bufferLength; i++) {
      const normalized = (timeData[i] - 128) / 128;
      sumSquares += normalized * normalized;
    }
    const rms = Math.sqrt(sumSquares / bufferLength);

    // Get frequency data to distinguish turbulent noise from pure tones
    const freqData = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(freqData);

    let freqSum = 0;
    for (let i = 0; i < freqData.length; i++) {
      freqSum += freqData[i];
    }
    const freqAvg = freqSum / freqData.length;

    // Blowing acoustic profile: high breath noise energy across the bandpass filter and sustained RMS > 0.08
    const isBlowingFrame = rms > 0.075 && freqAvg > 28;

    if (isBlowingFrame) {
      this.blowStreak++;
      if (this.blowStreak >= this.REQUIRED_BLOW_STREAK) {
        if (this.onBlowCallback) {
          this.onBlowCallback();
        }
        this.blowStreak = 0;
        // Automatically stop listening once blowing is successfully detected
        this.stopListening();
        return;
      }
    } else {
      this.blowStreak = Math.max(0, this.blowStreak - 1);
    }

    this.animFrameId = requestAnimationFrame(this.detectLoop);
  };

  public stopListening() {
    this.isListening = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => {
        try {
          track.stop();
        } catch {}
      });
      this.stream = null;
    }
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      try {
        this.audioCtx.close();
      } catch {}
      this.audioCtx = null;
    }
    this.analyser = null;
    this.onBlowCallback = null;
  }
}

export const micBlowDetector = new MicBlowDetector();
