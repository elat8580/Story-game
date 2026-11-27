/**
 * Music manager. One looping track per context (menu, Story, Devil, Achievement,
 * Sandbox), equal-power crossfades between them, its own volume, silence while
 * the app is hidden, and iOS-safe start (waits for the first user gesture).
 *
 * The final compositions are delivered separately (see docs/audio/MUSIC_MANIFEST.md):
 * a track plays only if its file exists in src/assets/audio/music/. Missing
 * tracks are simply silent — there is no placeholder music.
 */
import { audio, isUnlocked, onUnlock } from './bus';

export const MUSIC_TRACKS = ['menu', 'story', 'devil', 'achievement', 'sandbox'] as const;
export type TrackId = (typeof MUSIC_TRACKS)[number];

/** Exact delivery spec, also exported to docs/audio/MUSIC_MANIFEST.json. */
export const MUSIC_MANIFEST: Record<TrackId, { title: string; mood: string; files: string[]; lengthSec: [number, number] }> = {
  menu: { title: 'Once Upon a Page', mood: 'warm storybook overture, harp + strings + celesta, curious and inviting, 70–84 BPM', files: ['menu.ogg', 'menu.m4a'], lengthSec: [90, 180] },
  story: { title: 'Ink and Destiny', mood: 'gentle fairytale chamber orchestra, woodwinds and pizzicato, light enough to think over, 80–96 BPM', files: ['story.ogg', 'story.m4a'], lengthSec: [150, 240] },
  devil: { title: 'The Fine Print', mood: 'dark baroque waltz, harpsichord, low strings, choir pads, seductive not scary, 84–100 BPM', files: ['devil.ogg', 'devil.m4a'], lengthSec: [150, 240] },
  achievement: { title: 'The Challenge Codex', mood: 'mysterious arcane puzzle theme, music box, glass harmonica, soft pulses, 90–104 BPM', files: ['achievement.ogg', 'achievement.m4a'], lengthSec: [150, 240] },
  sandbox: { title: 'Blank Pages', mood: 'calm improvisational piano and strings, unobtrusive, creative, 66–80 BPM', files: ['sandbox.ogg', 'sandbox.m4a'], lengthSec: [180, 300] },
};

const bundled = import.meta.glob('../assets/audio/music/*.{ogg,m4a,mp3}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const URLS: Record<string, string> = Object.fromEntries(Object.entries(bundled).map(([k, v]) => [k.split('/').pop()!, v]));

/** Best playable source for a track, or null when the file has not been delivered yet. */
export function trackUrl(id: TrackId, canPlay: (mime: string) => boolean = defaultCanPlay): string | null {
  const ogg = URLS[`${id}.ogg`];
  const m4a = URLS[`${id}.m4a`];
  const mp3 = URLS[`${id}.mp3`];
  if (ogg && canPlay('audio/ogg; codecs="opus"')) return ogg;
  if (m4a && canPlay('audio/mp4; codecs="mp4a.40.2"')) return m4a;
  return mp3 ?? m4a ?? ogg ?? null;
}
function defaultCanPlay(mime: string) {
  if (typeof document === 'undefined') return false;
  return document.createElement('audio').canPlayType(mime) !== '';
}

/** A playing source; the browser backend wraps a looping <audio> element routed through a gain node. */
export interface MusicPlayer {
  play(): Promise<void>;
  pause(): void;
  fade(to: number, seconds: number): void;
  dispose(): void;
}
export interface MusicBackend {
  create(url: string): MusicPlayer;
  unlocked(): boolean;
  onUnlock(f: () => void): void;
}

export const FADE_SECONDS = 1.6;

export class MusicManager {
  private current: { id: TrackId; player: MusicPlayer } | null = null;
  private wanted: TrackId | null = null;
  private enabled = true;
  private hidden = false;
  constructor(
    private backend: MusicBackend,
    private resolve: (id: TrackId) => string | null = (id) => trackUrl(id),
  ) {}

  /** Ask for a track (null = silence). Same track → nothing happens (no restart on screen changes). */
  setTrack(id: TrackId | null) {
    this.wanted = id;
    this.apply();
  }
  setEnabled(on: boolean) {
    this.enabled = on;
    this.apply();
  }
  /** Page hidden / app minimised: pause; shown again: resume where it was. */
  setHidden(hidden: boolean) {
    this.hidden = hidden;
    if (!this.current) return this.apply();
    if (hidden) this.current.player.pause();
    else if (this.enabled) void this.current.player.play().catch(() => undefined);
  }
  get playing(): TrackId | null {
    return this.current?.id ?? null;
  }

  private apply() {
    const target = this.enabled && !this.hidden ? this.wanted : null;
    if (this.current?.id === target) return;
    const old = this.current;
    if (old) {
      old.player.fade(0, FADE_SECONDS);
      setTimeout(() => old.player.dispose(), FADE_SECONDS * 1000 + 100);
    }
    this.current = null;
    if (!target) return;
    const url = this.resolve(target);
    if (!url) return; // not delivered yet: silence, never a placeholder
    const player = this.backend.create(url);
    this.current = { id: target, player };
    const start = () => {
      if (this.current?.player !== player) return;
      void player
        .play()
        .then(() => player.fade(1, FADE_SECONDS))
        .catch(() => this.backend.onUnlock(start)); // autoplay blocked: retry after the first gesture
    };
    if (this.backend.unlocked()) start();
    else this.backend.onUnlock(start);
  }
}

/** Browser backend: <audio loop> → MediaElementSource → per-track gain → music bus. */
export const browserBackend: MusicBackend = {
  unlocked: isUnlocked,
  onUnlock,
  create(url) {
    const el = new Audio();
    el.src = url;
    el.loop = true;
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    const a = audio();
    let gain: GainNode | null = null;
    if (a) {
      gain = a.ctx.createGain();
      gain.gain.value = 0;
      a.ctx.createMediaElementSource(el).connect(gain).connect(a.music);
    } else el.volume = 0;
    return {
      play: () => el.play(),
      pause: () => el.pause(),
      fade(to, seconds) {
        if (gain && a) {
          const t = a.ctx.currentTime;
          gain.gain.cancelScheduledValues(t);
          gain.gain.setValueAtTime(gain.gain.value, t);
          gain.gain.linearRampToValueAtTime(to, t + seconds);
        } else el.volume = to;
      },
      dispose() {
        el.pause();
        el.removeAttribute('src');
        el.load();
        gain?.disconnect();
      },
    };
  },
};

let shared: MusicManager | null = null;
export const music = () => (shared ??= new MusicManager(browserBackend));
