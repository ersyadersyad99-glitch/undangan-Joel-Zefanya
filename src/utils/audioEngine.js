/**
 * Dual-mode Wedding Audio Engine:
 * 1. Attempts to play `/music.mp3` ("Tak Terbatas Kuasa-Mu" instrumental) if provided in `public/music.mp3`.
 * 2. If `music.mp3` is absent or unavailable, falls back seamlessly to a warm, reverent
 *    Web Audio API worship-piano & ambient pad progression so the nautical ship-wheel
 *    audio button always delivers a serene musical experience with zero console errors.
 */

import { WEDDING_DATA } from '../data/weddingData';

class WeddingAudioEngine {
  constructor(src = '/music.mp3', hasCustomMp3 = false) {
    this.src = src;
    this.audio = null;
    this.useSynthFallback = !hasCustomMp3;
    this.ctx = null;
    this.masterGain = null;
    this.loopTimer = null;
    this.isPlaying = false;
    this.stepIndex = 0;
  }

  async play() {
    if (this.isPlaying) return true;

    if (!this.audio && !this.useSynthFallback) {
      this.audio = new Audio(this.src);
      this.audio.loop = true;
      this.audio.volume = 0.55;
    }

    if (this.audio && !this.useSynthFallback) {
      try {
        await this.audio.play();
        this.isPlaying = true;
        return true;
      } catch {
        this.useSynthFallback = true;
      }
    }

    return this.startSynth();
  }

  startSynth() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;

      if (!this.ctx) {
        this.ctx = new AudioContextClass();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;
        this.masterGain.connect(this.ctx.destination);
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.14, now + 1.4);

      this.isPlaying = true;
      this.scheduleProgression();
      return true;
    } catch {
      return false;
    }
  }

  scheduleProgression() {
    if (this.loopTimer) clearInterval(this.loopTimer);

    // Reverent worship ballad chord progression in D Major (D -> A/C# -> Bm7 -> Gmaj7 -> Em7 -> A7sus4)
    const chords = [
      { bass: 146.83, notes: [293.66, 369.99, 440.0, 587.33] }, // Dmaj
      { bass: 138.59, notes: [277.18, 329.63, 440.0, 554.37] }, // A/C#
      { bass: 123.47, notes: [246.94, 293.66, 369.99, 493.88] }, // Bm7
      { bass: 196.0, notes: [246.94, 293.66, 369.99, 440.0] }, // Gmaj9
      { bass: 164.81, notes: [246.94, 293.66, 329.63, 493.88] }, // Em7
      { bass: 110.0, notes: [220.0, 293.66, 329.63, 440.0] }, // A7sus4
    ];

    const triggerChord = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const chord = chords[this.stepIndex % chords.length];
      this.stepIndex += 1;
      const now = this.ctx.currentTime;

      // Warm cello/pad bass
      this.playTone(chord.bass, now, 3.8, 0.22, 'sine');

      // Gentle arpeggiated piano-harp voicings
      chord.notes.forEach((freq, idx) => {
        this.playTone(freq, now + idx * 0.28, 3.2 - idx * 0.15, 0.14, 'triangle');
      });
    };

    triggerChord();
    this.loopTimer = setInterval(triggerChord, 3800);
  }

  playTone(freq, startTime, duration, peakGain, type = 'sine') {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.16);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  pause() {
    this.isPlaying = false;
    if (this.audio && !this.useSynthFallback) {
      this.audio.pause();
    }
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
    }
  }

  async toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    return this.play();
  }

  destroy() {
    this.pause();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const audioEngine = new WeddingAudioEngine(
  WEDDING_DATA.music.src,
  Boolean(WEDDING_DATA.music.hasCustomMp3)
);
