/**
 * One shared WebAudio graph for the whole game:
 *   sfx voices ─► sfx bus ┐
 *   music players ─► music bus ┴─► destination
 * Separate volumes, a single unlock for iOS/Safari autoplay rules, and
 * suspension while the app is in the background.
 */
let ctx: AudioContext | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
const volumes = { sfx: 0.8, music: 0.6 };
const unlockCallbacks: (() => void)[] = [];
let unlocked = false;

export function audio(): { ctx: AudioContext; sfx: GainNode; music: GainNode } | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    sfxBus = ctx.createGain();
    musicBus = ctx.createGain();
    sfxBus.gain.value = volumes.sfx;
    musicBus.gain.value = volumes.music;
    sfxBus.connect(ctx.destination);
    musicBus.connect(ctx.destination);
  }
  return { ctx, sfx: sfxBus!, music: musicBus! };
}

export function setVolumes(v: Partial<typeof volumes>) {
  Object.assign(volumes, v);
  const a = ctx && audio();
  if (!a) return;
  a.sfx.gain.setTargetAtTime(volumes.sfx, a.ctx.currentTime, 0.05);
  a.music.gain.setTargetAtTime(volumes.music, a.ctx.currentTime, 0.05);
}

export const isUnlocked = () => unlocked;
export const onUnlock = (f: () => void) => (unlocked ? f() : unlockCallbacks.push(f));

/**
 * Browsers (iOS above all) only allow audio after a user gesture. The first tap
 * or key press resumes the context, plays a silent buffer and runs pending starts.
 */
export function installUnlock() {
  if (typeof window === 'undefined' || unlocked) return;
  const unlock = () => {
    const a = audio();
    if (a) {
      void a.ctx.resume();
      const b = a.ctx.createBuffer(1, 1, 22050);
      const s = a.ctx.createBufferSource();
      s.buffer = b;
      s.connect(a.ctx.destination);
      s.start(0);
    }
    unlocked = true;
    for (const ev of ['pointerdown', 'keydown', 'touchend'] as const) window.removeEventListener(ev, unlock, true);
    unlockCallbacks.splice(0).forEach((f) => f());
  };
  for (const ev of ['pointerdown', 'keydown', 'touchend'] as const) window.addEventListener(ev, unlock, true);
}

/** Background: silence everything (and free the audio hardware); foreground: resume. */
export function setBackground(hidden: boolean) {
  if (!ctx) return;
  if (hidden) void ctx.suspend();
  else if (unlocked) void ctx.resume();
}
