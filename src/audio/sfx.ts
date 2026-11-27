/**
 * Original procedural sound effects synthesised with WebAudio (no samples,
 * no licensing concerns). They play through the shared sfx bus (bus.ts),
 * so the effects volume is independent of the music volume.
 */
import { audio } from './bus';
export type Sfx = 'place' | 'remove' | 'page' | 'success' | 'deny' | 'hint' | 'event' | 'love' | 'break' | 'fanfare' | 'thunder' | 'danger' | 'magic';

let enabled = true;
let haptics = true;

export function configureFeedback(opts: { sound: boolean; haptics: boolean }) {
  enabled = opts.sound;
  haptics = opts.haptics;
}

let out: AudioNode | null = null;
function ac(): AudioContext | null {
  const a = audio();
  if (!a) return null;
  out = a.sfx;
  if (a.ctx.state === 'suspended' && document.visibilityState !== 'hidden') void a.ctx.resume();
  return a.ctx;
}

function tone(c: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, gain = 0.12) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(out ?? c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.02);
}

function rustle(c: AudioContext, dur = 0.25) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const data = buf.getChannelData(0);
  // Deterministic pseudo-noise (LCG) — the game avoids Math.random everywhere.
  let seed = 1234567;
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = ((seed / 0x7fffffff) * 2 - 1) * (1 - i / data.length);
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 2400;
  const g = c.createGain();
  g.gain.value = 0.18;
  src.connect(f).connect(g).connect(out ?? c.destination);
  src.start();
}

const VIBRATE: Partial<Record<Sfx, number | number[]>> = { place: 8, remove: 6, deny: [10, 40, 10], success: [15, 60, 30] };

export function play(s: Sfx) {
  if (haptics && typeof navigator !== 'undefined' && 'vibrate' in navigator && VIBRATE[s]) {
    try {
      navigator.vibrate(VIBRATE[s]!);
    } catch {
      /* unsupported */
    }
  }
  if (!enabled) return;
  const c = ac();
  if (!c) return;
  switch (s) {
    case 'place':
      tone(c, 660, 0, 0.12, 'triangle');
      tone(c, 990, 0.04, 0.1, 'sine', 0.06);
      break;
    case 'remove':
      tone(c, 440, 0, 0.1, 'triangle', 0.08);
      tone(c, 330, 0.05, 0.1, 'triangle', 0.06);
      break;
    case 'page':
      rustle(c);
      break;
    case 'deny':
      tone(c, 160, 0, 0.18, 'square', 0.05);
      break;
    case 'hint':
      [880, 1175, 1568].forEach((f, i) => tone(c, f, i * 0.08, 0.3, 'sine', 0.07));
      break;
    case 'event':
      tone(c, 523, 0, 0.18, 'sine', 0.06);
      break;
    case 'love':
      [659, 784, 988].forEach((f, i) => tone(c, f, i * 0.09, 0.4, 'sine', 0.07));
      break;
    case 'break':
      tone(c, 392, 0, 0.25, 'triangle', 0.08);
      tone(c, 370, 0.18, 0.4, 'triangle', 0.07);
      tone(c, 220, 0.36, 0.5, 'sine', 0.06);
      break;
    case 'fanfare':
      [523, 523, 784, 659, 1047].forEach((f, i) => tone(c, f, i * 0.13, 0.35, 'sawtooth', 0.035));
      break;
    case 'thunder':
      rustle(c, 0.5);
      tone(c, 80, 0, 0.5, 'sine', 0.12);
      break;
    case 'danger':
      tone(c, 110, 0, 0.6, 'sawtooth', 0.04);
      tone(c, 117, 0, 0.6, 'sawtooth', 0.04);
      break;
    case 'magic':
      [1319, 1568, 1976, 2349].forEach((f, i) => tone(c, f, i * 0.05, 0.25, 'sine', 0.04));
      break;
    case 'success':
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(c, f, i * 0.11, 0.5, 'triangle', 0.09));
      break;
  }
}

/** Sound cue for a story event during comic playback. */
export const EVENT_SFX: Record<string, Sfx> = {
  fell_in_love: 'love',
  became_couple: 'love',
  engaged: 'magic',
  married: 'fanfare',
  rejected: 'break',
  broke_up: 'break',
  left_for_another: 'break',
  promise_broken: 'break',
  heartache: 'break',
  friendship_ended: 'break',
  argued: 'thunder',
  brawl: 'thunder',
  wedding_objection: 'thunder',
  danger: 'danger',
  fled: 'deny',
  rescued: 'fanfare',
  promised: 'magic',
  reconciled: 'magic',
  became_friends: 'love',
  too_late: 'break',
  jealous_rage: 'thunder',
  forbade: 'thunder',
  defied: 'fanfare',
  crowned: 'fanfare',
  stole_crown: 'danger',
  betrayed: 'break',
  usurper_overthrown: 'fanfare',
  became_consort: 'fanfare',
  theft_foiled: 'thunder',
  lie_spiraled: 'thunder',
  accused: 'danger',
  truth_revealed: 'fanfare',
  lie_exposed: 'magic',
  identity_revealed: 'magic',
  read_letter: 'page',
  cursed: 'danger',
  curse_broken: 'magic',
  curse_reflected: 'thunder',
  mirror_revealed: 'magic',
  drank_potion: 'magic',
  taken_by_death: 'danger',
  final_goodbye: 'break',
  found_peace: 'magic',
  haunted: 'danger',
  returned_from_beyond: 'fanfare',
  fate_averted: 'magic',
  funeral_mistake: 'deny',
  ascended: 'magic',
  dragon_woke: 'thunder',
  found_courage: 'fanfare',
  dragon_driven_off: 'fanfare',
  dragon_tamed: 'magic',
  frightened: 'danger',
  revealed_good: 'fanfare',
  stole_jewel: 'danger',
  clue_found: 'magic',
  named_culprit: 'thunder',
  bribed: 'danger',
  convicted: 'thunder',
  wrongly_convicted: 'break',
  freed_innocent: 'fanfare',
  time_rewound: 'magic',
  time_loop: 'thunder',
  prevented: 'fanfare',
  met_other_self: 'magic',
  destiny_changed: 'fanfare',
  recognized_loop: 'magic',
  kingdom_deceived: 'thunder',
  deal_struck: 'danger',
  soul_claimed: 'thunder',
  soul_rescued: 'fanfare',
  destiny_rewritten: 'fanfare',
  temptation_resisted: 'magic',
};
