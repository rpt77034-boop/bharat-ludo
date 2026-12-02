import { GameSettings } from '../types/ludo';

class AudioController {
  private ctx: AudioContext | null = null;
  private cachedHindiVoice: SpeechSynthesisVoice | null = null;
  private voicesLoaded = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    delaySec = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playClick(settings: GameSettings) {
    if (!settings.soundEnabled) return;
    this.playTone(540, 0.055, 'triangle', 0.09, 0, 380);
  }

  public playDiceRoll(settings: GameSettings) {
    if (!settings.soundEnabled) return;
    // Crisp wooden dice tumble clicks
    const notes = [260, 340, 290, 410, 320, 470];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.045, 'square', 0.05, idx * 0.055, f * 0.82);
    });
    this.vibrate(settings, 18);
  }

  public playStepHop(settings: GameSettings, stepIndex = 0) {
    if (!settings.soundEnabled) return;
    const base = 420 + Math.min(stepIndex, 6) * 38;
    this.playTone(base, 0.065, 'sine', 0.12, 0, base * 1.12);
  }

  public playSixFanfare(settings: GameSettings) {
    if (!settings.soundEnabled) return;
    // Indian Bhupali pentatonic uplift (Sa-Ga-Pa-Sa)
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      this.playTone(freq, 0.18, 'triangle', 0.13, i * 0.06);
    });
    this.vibrate(settings, [20, 40, 25]);
  }

  public playCapture(settings: GameSettings) {
    if (!settings.soundEnabled) return;
    // Dramatic cut swoosh + percussion punch
    this.playTone(620, 0.22, 'sawtooth', 0.12, 0, 140);
    this.playTone(180, 0.18, 'triangle', 0.18, 0.06, 75);
    this.playTone(880, 0.15, 'sine', 0.1, 0.14, 1174);
    this.vibrate(settings, [35, 30, 50]);
  }

  public playHomeReached(settings: GameSettings) {
    if (!settings.soundEnabled) return;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((f, i) => {
      this.playTone(f, 0.24, 'sine', 0.14, i * 0.075);
    });
    this.vibrate(settings, [25, 40, 45]);
  }

  public playVictory(settings: GameSettings) {
    if (!settings.soundEnabled) return;
    // Festive melodic fanfare
    const melody = [
      { f: 523.25, d: 0.14, t: 0 },
      { f: 659.25, d: 0.14, t: 0.13 },
      { f: 783.99, d: 0.14, t: 0.26 },
      { f: 1046.5, d: 0.28, t: 0.39 },
      { f: 880.0, d: 0.14, t: 0.65 },
      { f: 1046.5, d: 0.45, t: 0.78 },
    ];
    melody.forEach((n) => {
      this.playTone(n.f, n.d, 'triangle', 0.15, n.t);
      this.playTone(n.f * 0.5, n.d, 'sine', 0.07, n.t);
    });
    this.vibrate(settings, [50, 60, 50, 60, 90]);
  }

  public playCoinReward(settings: GameSettings) {
    if (!settings.soundEnabled) return;
    this.playTone(987.77, 0.12, 'sine', 0.13, 0);
    this.playTone(1318.51, 0.22, 'sine', 0.14, 0.09);
  }

  public vibrate(settings: GameSettings, pattern: number | number[]) {
    if (!settings.vibrationEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported vibration errors
      }
    }
  }

  private resolveHindiVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      this.voicesLoaded = true;
      this.cachedHindiVoice =
        voices.find((v) => v.lang.toLowerCase() === 'hi-in') ??
        voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ??
        null;
    }
    return this.cachedHindiVoice;
  }

  public speakHindi(text: string, settings: GameSettings) {
    if (!settings.voiceEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'hi-IN';
      utterance.rate = 1.03;
      utterance.pitch = 1.05;
      utterance.volume = 0.95;

      const voice = this.voicesLoaded ? this.cachedHindiVoice : this.resolveHindiVoice();
      if (voice) {
        utterance.voice = voice;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // Gracefully ignore browser speech restrictions
    }
  }
}

export const audioService = new AudioController();
