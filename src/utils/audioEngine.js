import { WEDDING_DATA } from '../data/weddingData';

/**
 * Wedding Audio Engine with Intro-to-Reff transition:
 * - Cover Gate (Halaman Depan): plays from 00:00 (orchestral piano intro)
 * - "Buka Undangan" click: jumps cleanly to the Reff ("Tak terbatas kuasa-Mu..." at 01:07.6)
 *   with a smooth cinematic volume swell, keeping synchronous play() inside the user gesture
 *   for iOS Safari & Android Chrome compatibility.
 */
class WeddingAudioEngine {
  constructor(src = '/music.mp3', reffStartSeconds = 67.6) {
    this.src = src;
    this.reffStartSeconds = reffStartSeconds;
    this.audio = null;
    this.fadeTimer = null;
    this.isPlaying = false;
  }

  ensureAudio() {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      const audio = new Audio(this.src);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.55;
      audio.setAttribute('playsinline', 'true');
      audio.addEventListener('play', () => {
        this.isPlaying = true;
      });
      audio.addEventListener('pause', () => {
        this.isPlaying = false;
      });
      this.audio = audio;
    }
    return this.audio;
  }

  fadeVolume(from, to, durationMs = 550) {
    const audio = this.audio;
    if (!audio) return;
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }

    const steps = 18;
    const stepTime = Math.max(16, Math.round(durationMs / steps));
    let currentStep = 0;

    try {
      audio.volume = Math.max(0, Math.min(1, from));
    } catch {
      // iOS Safari ignores programmatic volume changes; safe to ignore
      return;
    }

    this.fadeTimer = setInterval(() => {
      currentStep += 1;
      const ratio = Math.min(1, currentStep / steps);
      try {
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * ratio));
      } catch {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
        return;
      }
      if (ratio >= 1) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, stepTime);
  }

  seekSafely(targetSeconds) {
    const audio = this.ensureAudio();
    if (!audio) return;

    const applySeek = () => {
      try {
        audio.currentTime = targetSeconds;
      } catch {
        // Retry once metadata/canplay arrives
      }
    };

    if (audio.readyState >= 1) {
      applySeek();
    } else {
      const onReady = () => {
        applySeek();
        audio.removeEventListener('loadedmetadata', onReady);
        audio.removeEventListener('canplay', onReady);
      };
      audio.addEventListener('loadedmetadata', onReady);
      audio.addEventListener('canplay', onReady);
    }
  }

  /**
   * Attempts to play the intro from 00:00 on the Opening Cover Gate.
   */
  async playIntro() {
    const audio = this.ensureAudio();
    if (!audio) return false;
    if (!audio.paused) return true;

    try {
      if (audio.currentTime > 4) {
        this.seekSafely(0);
      }
      this.fadeVolume(0.08, 0.55, 800);
      await audio.play();
      this.isPlaying = true;
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  /**
   * Jumps directly into the Chorus/Reff ("Tak terbatas kuasa-Mu...") when opening the invitation.
   */
  async playFromReff(customSeconds) {
    const audio = this.ensureAudio();
    if (!audio) return false;

    const target = typeof customSeconds === 'number' ? customSeconds : this.reffStartSeconds;

    try {
      this.seekSafely(target);
      const playPromise = audio.play();
      this.fadeVolume(0.18, 0.78, 550);
      await playPromise;

      if (Math.abs(audio.currentTime - target) > 2.5) {
        this.seekSafely(target);
      }

      this.isPlaying = true;
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  pause() {
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.audio) {
      this.audio.pause();
    }
    this.isPlaying = false;
  }

  async toggle() {
    const audio = this.ensureAudio();
    if (!audio) return false;

    if (!audio.paused) {
      this.pause();
      return false;
    }

    try {
      await audio.play();
      this.fadeVolume(0.2, 0.72, 350);
      this.isPlaying = true;
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  destroy() {
    this.pause();
    if (this.audio) {
      this.audio.src = '';
      this.audio = null;
    }
  }
}

export const audioEngine = new WeddingAudioEngine(
  WEDDING_DATA.music.src,
  WEDDING_DATA.music.reffStartSeconds ?? 67.6
);
