import { MusicStyle } from '../types/birthday';

const NOTE_FREQ: Record<string, number> = {
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

interface MelodyEvent {
  timeBeats: number;
  note: string;
  durationBeats: number;
  bass?: string[];
}

// Happy Birthday to You in F Major (3/4 waltz feel)
const HAPPY_BIRTHDAY_SCORE: MelodyEvent[] = [
  // Pickup + Bar 1: Hap-py Birth-day to you
  { timeBeats: 0.0, note: 'C4', durationBeats: 0.72 },
  { timeBeats: 0.75, note: 'C4', durationBeats: 0.25 },
  { timeBeats: 1.0, note: 'D4', durationBeats: 1.0, bass: ['F3', 'A3'] },
  { timeBeats: 2.0, note: 'C4', durationBeats: 1.0 },
  { timeBeats: 3.0, note: 'F4', durationBeats: 1.0, bass: ['C3', 'G3'] },
  { timeBeats: 4.0, note: 'E4', durationBeats: 2.0, bass: ['C3', 'Bb3'] },

  // Pickup + Bar 3-4: Hap-py Birth-day to you
  { timeBeats: 6.0, note: 'C4', durationBeats: 0.72 },
  { timeBeats: 6.75, note: 'C4', durationBeats: 0.25 },
  { timeBeats: 7.0, note: 'D4', durationBeats: 1.0, bass: ['C3', 'G3'] },
  { timeBeats: 8.0, note: 'C4', durationBeats: 1.0 },
  { timeBeats: 9.0, note: 'G4', durationBeats: 1.0, bass: ['F3', 'C4'] },
  { timeBeats: 10.0, note: 'F4', durationBeats: 2.0, bass: ['F3', 'A3'] },

  // Pickup + Bar 5-6: Hap-py Birth-day dear special one
  { timeBeats: 12.0, note: 'C4', durationBeats: 0.72 },
  { timeBeats: 12.75, note: 'C4', durationBeats: 0.25 },
  { timeBeats: 13.0, note: 'C5', durationBeats: 1.0, bass: ['F3', 'A3'] },
  { timeBeats: 14.0, note: 'A4', durationBeats: 1.0 },
  { timeBeats: 15.0, note: 'F4', durationBeats: 1.0, bass: ['Bb2', 'F3'] },
  { timeBeats: 16.0, note: 'E4', durationBeats: 1.0 },
  { timeBeats: 17.0, note: 'D4', durationBeats: 1.9, bass: ['Bb2', 'D3', 'F3'] },

  // Pickup + Bar 7-8: Hap-py Birth-day to you
  { timeBeats: 19.0, note: 'Bb4', durationBeats: 0.72 },
  { timeBeats: 19.75, note: 'Bb4', durationBeats: 0.25 },
  { timeBeats: 20.0, note: 'A4', durationBeats: 1.0, bass: ['C3', 'F3'] },
  { timeBeats: 21.0, note: 'F4', durationBeats: 1.0 },
  { timeBeats: 22.0, note: 'G4', durationBeats: 1.0, bass: ['C3', 'G3'] },
  { timeBeats: 23.0, note: 'F4', durationBeats: 2.8, bass: ['F3', 'A3', 'C4'] },
];

const TOTAL_LOOP_BEATS = 26.5;
const BEAT_DURATION_SEC = 0.5; // Bright cheerful waltz pace

class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private busNode: GainNode | null = null;
  private isPlaying = false;
  private style: MusicStyle = 'warm-piano';
  private volume = 0.6;
  private schedulerId: number | null = null;
  private nextEventIdx = 0;
  private loopStartTime = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const master = this.ctx.createGain();
      master.gain.value = this.volume;

      const lowPass = this.ctx.createBiquadFilter();
      lowPass.type = 'lowpass';
      lowPass.frequency.value = 3400;
      lowPass.Q.value = 0.5;

      // Gentle room shimmer delay
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.24;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.22;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.2;

      const bus = this.ctx.createGain();
      bus.gain.value = 1;

      bus.connect(lowPass);
      lowPass.connect(master);

      bus.connect(delay);
      delay.connect(delayFeedback);
      delayFeedback.connect(delay);
      delay.connect(delayWet);
      delayWet.connect(master);

      master.connect(this.ctx.destination);

      this.masterGain = master;
      this.busNode = bus;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    startTime: number,
    durationSec: number,
    velocity: number,
    isBass = false
  ) {
    if (!this.ctx || !this.busNode) return;

    const now = Math.max(startTime, this.ctx.currentTime);
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    if (this.style === 'music-box') {
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(isBass ? 0.04 : 0.14, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc1.connect(noteGain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(noteGain);

      const peak = velocity * (isBass ? 0.11 : 0.22);
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(peak, now + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + Math.max(0.8, durationSec * 1.45)
      );

      noteGain.connect(this.busNode);
      const stopAt = now + Math.max(1.0, durationSec * 1.6);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(stopAt);
      osc2.stop(stopAt);
    } else {
      // Warm felt piano timbre
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 0.5, now);

      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(isBass ? 0.22 : 0.1, now);

      const softFilter = this.ctx.createBiquadFilter();
      softFilter.type = 'lowpass';
      softFilter.frequency.setValueAtTime(isBass ? 750 : 1650, now);
      softFilter.frequency.exponentialRampToValueAtTime(520, now + durationSec + 0.4);

      osc1.connect(softFilter);
      osc2.connect(subGain);
      subGain.connect(softFilter);
      softFilter.connect(noteGain);

      const peak = velocity * (isBass ? 0.16 : 0.24);
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(peak, now + 0.025);
      noteGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + Math.max(0.9, durationSec * 1.5)
      );

      noteGain.connect(this.busNode);
      const stopAt = now + Math.max(1.1, durationSec * 1.7);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(stopAt);
      osc2.stop(stopAt);
    }
  }

  private scheduleTick = () => {
    if (!this.isPlaying || !this.ctx) return;

    const lookaheadSec = 0.35;
    const now = this.ctx.currentTime;

    while (this.isPlaying) {
      const event = HAPPY_BIRTHDAY_SCORE[this.nextEventIdx];
      const eventTime = this.loopStartTime + event.timeBeats * BEAT_DURATION_SEC;

      if (eventTime > now + lookaheadSec) {
        break;
      }

      if (eventTime >= now - 0.1) {
        const freq = NOTE_FREQ[event.note];
        if (freq) {
          this.playTone(
            freq,
            eventTime,
            event.durationBeats * BEAT_DURATION_SEC,
            1.0,
            false
          );
        }
        if (event.bass) {
          event.bass.forEach((bassNote, idx) => {
            const bFreq = NOTE_FREQ[bassNote];
            if (bFreq) {
              this.playTone(
                bFreq,
                eventTime + idx * 0.04,
                event.durationBeats * BEAT_DURATION_SEC * 1.3,
                0.75,
                true
              );
            }
          });
        }
      }

      this.nextEventIdx += 1;
      if (this.nextEventIdx >= HAPPY_BIRTHDAY_SCORE.length) {
        this.nextEventIdx = 0;
        this.loopStartTime += TOTAL_LOOP_BEATS * BEAT_DURATION_SEC;
      }
    }

    this.schedulerId = window.setTimeout(this.scheduleTick, 100);
  };

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.isPlaying) return true;

    this.isPlaying = true;
    this.nextEventIdx = 0;
    this.loopStartTime = ctx.currentTime + 0.08;
    this.scheduleTick();
    return true;
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.schedulerId !== null) {
      window.clearTimeout(this.schedulerId);
      this.schedulerId = null;
    }
  }

  public setStyle(style: MusicStyle): void {
    this.style = style;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public playTulipChime(index: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const pentatonic = ['C5', 'D5', 'E5', 'G5', 'A5'];
    const note = pentatonic[index % pentatonic.length];
    const freq = NOTE_FREQ[note];
    if (freq) {
      this.playTone(freq, ctx.currentTime, 0.9, 0.85, false);
    }
  }

  public playRibbonUnwrapChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const arpeggio = ['F4', 'A4', 'C5', 'F5'];
    arpeggio.forEach((n, idx) => {
      const freq = NOTE_FREQ[n];
      if (freq) {
        this.playTone(freq, ctx.currentTime + idx * 0.09, 1.1, 0.78, false);
      }
    });
  }

  public playCandleWishChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const chord = ['C5', 'E5', 'G5'];
    chord.forEach((n, idx) => {
      const freq = NOTE_FREQ[n];
      if (freq) {
        this.playTone(freq, ctx.currentTime + idx * 0.07, 1.5, 0.72, false);
      }
    });
  }
}

export const birthdayAudio = new BirthdayAudioEngine();
