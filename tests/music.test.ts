import { describe, expect, it, vi } from 'vitest';
import { FADE_SECONDS, MUSIC_MANIFEST, MUSIC_TRACKS, MusicManager, trackUrl, type MusicBackend } from '../src/audio/music';

function fakeBackend(unlocked = true) {
  const log: string[] = [];
  const pending: (() => void)[] = [];
  let isUnlocked = unlocked;
  const backend: MusicBackend = {
    unlocked: () => isUnlocked,
    onUnlock: (f) => pending.push(f),
    create: (url) => ({
      play: async () => void log.push(`play ${url}`),
      pause: () => void log.push(`pause ${url}`),
      fade: (to) => void log.push(`fade ${url} ${to}`),
      dispose: () => void log.push(`dispose ${url}`),
    }),
  };
  return { backend, log, unlock: () => { isUnlocked = true; pending.splice(0).forEach((f) => f()); } };
}
const all = (id: string) => `/m/${id}.ogg`;
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('music manager', () => {
  it('plays one looping track per context and crossfades between them', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    const { backend, log } = fakeBackend();
    const m = new MusicManager(backend, all);
    m.setTrack('menu');
    await vi.waitFor(() => expect(log).toContain('fade /m/menu.ogg 1'));
    m.setTrack('menu'); // same track: no restart
    expect(log.filter((l) => l === 'play /m/menu.ogg')).toHaveLength(1);
    m.setTrack('devil');
    expect(log).toContain('fade /m/menu.ogg 0');
    vi.advanceTimersByTime(FADE_SECONDS * 1000 + 200);
    expect(log).toContain('dispose /m/menu.ogg');
    expect(m.playing).toBe('devil');
    vi.useRealTimers();
  });
  it('pauses when hidden and resumes the same track', async () => {
    const { backend, log } = fakeBackend();
    const m = new MusicManager(backend, all);
    m.setTrack('story');
    await flush();
    m.setHidden(true);
    expect(log).toContain('pause /m/story.ogg');
    m.setHidden(false);
    expect(log.filter((l) => l === 'play /m/story.ogg')).toHaveLength(2);
    expect(m.playing).toBe('story');
  });
  it('waits for the first user gesture (iOS autoplay rules)', async () => {
    const { backend, log, unlock } = fakeBackend(false);
    const m = new MusicManager(backend, all);
    m.setTrack('sandbox');
    await flush();
    expect(log.some((l) => l.startsWith('play'))).toBe(false);
    unlock();
    await flush();
    expect(log).toContain('play /m/sandbox.ogg');
  });
  it('stays silent when music is off or a track has not been delivered (no placeholder music)', () => {
    const { backend, log } = fakeBackend();
    const m = new MusicManager(backend, () => null);
    m.setTrack('achievement');
    expect(m.playing).toBeNull();
    const m2 = new MusicManager(backend, all);
    m2.setEnabled(false);
    m2.setTrack('menu');
    expect(log).toEqual([]);
  });
  it('the manifest names every track with ogg + m4a deliveries; none is bundled yet', () => {
    for (const id of MUSIC_TRACKS) {
      expect(MUSIC_MANIFEST[id].files).toEqual([`${id}.ogg`, `${id}.m4a`]);
      expect(trackUrl(id, () => true)).toBeNull();
    }
  });
});
