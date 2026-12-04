// Lightweight Web Audio API studio sound effects (no external audio assets required)
const SOUND_STORAGE_KEY = 'kaizen_sound_fx_enabled';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function isSoundFxEnabled(): boolean {
  try {
    const saved = localStorage.getItem(SOUND_STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

export function setSoundFxEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage errors
  }
}

export function playStudioTone(
  freq: number,
  duration = 0.08,
  type: OscillatorType = 'triangle',
  volume = 0.045,
  delay = 0
): void {
  if (!isSoundFxEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const startAt = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startAt);
    osc.stop(startAt + duration + 0.015);
  } catch {
    // ignore Web Audio block errors
  }
}

export function playClickChime(): void {
  playStudioTone(587.33, 0.06, 'triangle', 0.04); // D5
  playStudioTone(880, 0.08, 'sine', 0.035, 0.04); // A5
}

export function playWheelSpinSound(): void {
  if (!isSoundFxEnabled()) return;
  const ticks = [0, 0.07, 0.15, 0.24, 0.34, 0.46, 0.6, 0.76, 0.95, 1.18, 1.44, 1.74, 2.08];
  ticks.forEach((delay, idx) => {
    playStudioTone(420 + (idx % 4) * 55, 0.045, 'square', 0.022, delay);
  });
}

export function playVictoryChord(): void {
  if (!isSoundFxEnabled()) return;
  playStudioTone(523.25, 0.14, 'triangle', 0.045, 0); // C5
  playStudioTone(659.25, 0.14, 'triangle', 0.045, 0.07); // E5
  playStudioTone(783.99, 0.18, 'triangle', 0.05, 0.14); // G5
  playStudioTone(1046.5, 0.28, 'sine', 0.055, 0.22); // C6
}
