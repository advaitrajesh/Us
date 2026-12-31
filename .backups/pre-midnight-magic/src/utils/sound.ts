// Gentle synthesized music-box / celesta chimes — muted by default until user enables sound.
const PENTATONIC_FREQS = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0, // A5
  1046.5, // C6
  1174.66, // D6
  1318.51, // E6
];

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChime(indexHint = 0, volume = 0.055): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freq = PENTATONIC_FREQS[Math.abs(Math.floor(indexHint)) % PENTATONIC_FREQS.length];

  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();
  const overtoneGain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(freq * 2, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

  overtoneGain.gain.setValueAtTime(0.0001, now);
  overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.22, now + 0.01);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

  osc.connect(gain);
  overtone.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + 1.9);
  overtone.stop(now + 0.8);
}

export function playSparkleCascade(volume = 0.032): void {
  const notes = [0, 2, 4, 5, 7];
  notes.forEach((n, idx) => {
    window.setTimeout(() => playChime(n, volume), idx * 95);
  });
}
