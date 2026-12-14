// Lightweight Web Audio API engine for interactive Music Theory & Instrument acoustics demonstrations

let sharedAudioCtx: AudioContext | null = null;
let activeNodes: Array<{ stop: () => void }> = [];

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

export function stopAllAudio(): void {
  for (const node of activeNodes) {
    try {
      node.stop();
    } catch {
      // Ignore already stopped oscillators
    }
  }
  activeNodes = [];
}

export type ToneTimbre = 'sine' | 'triangle' | 'plucked' | 'reed';

export function playTone(
  frequencyHz: number,
  durationSec = 0.55,
  timbre: ToneTimbre = 'triangle',
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const startTime = ctx.currentTime + delaySec;
  const masterGain = ctx.createGain();
  masterGain.connect(ctx.destination);

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();

  if (timbre === 'sine') {
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(frequencyHz, startTime);
    osc2.frequency.setValueAtTime(frequencyHz, startTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(4000, startTime);
  } else if (timbre === 'plucked') {
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(frequencyHz, startTime);
    osc2.frequency.setValueAtTime(frequencyHz * 2, startTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4800, frequencyHz * 7), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(250, frequencyHz * 1.5), startTime + durationSec);
  } else if (timbre === 'reed') {
    osc1.type = 'square';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(frequencyHz, startTime);
    osc2.frequency.setValueAtTime(frequencyHz * 1.003, startTime);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(frequencyHz * 2.5, startTime);
    filter.Q.setValueAtTime(1.4, startTime);
  } else {
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(frequencyHz, startTime);
    osc2.frequency.setValueAtTime(frequencyHz * 2, startTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, startTime);
  }

  const osc2Gain = ctx.createGain();
  osc2Gain.gain.setValueAtTime(timbre === 'sine' ? 0 : 0.22, startTime);

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);
  filter.connect(masterGain);

  masterGain.gain.setValueAtTime(0.0001, startTime);
  masterGain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.025);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(startTime + durationSec + 0.03);
  osc2.stop(startTime + durationSec + 0.03);

  activeNodes.push(osc1, osc2);
}

export function playSequence(
  frequenciesHz: number[],
  stepSec = 0.34,
  timbre: ToneTimbre = 'triangle'
): void {
  stopAllAudio();
  frequenciesHz.forEach((freq, idx) => {
    playTone(freq, stepSec * 1.15, timbre, idx * stepSec);
  });
}

export function playChord(
  frequenciesHz: number[],
  durationSec = 1.15,
  timbre: ToneTimbre = 'triangle'
): void {
  stopAllAudio();
  frequenciesHz.forEach((freq) => {
    playTone(freq, durationSec, timbre, 0);
  });
}

export function midiToHz(midiNote: number): number {
  return 440 * Math.pow(2, (midiNote - 69) / 12);
}
