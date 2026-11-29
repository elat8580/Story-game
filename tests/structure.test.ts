/** Game structure after the Grimoire: Continue target, feedback export (anonymous, local), old saves. */
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { emptyFeedback, exportFeedbackFile, grimoireSummary, loadFeedback, saveFeedback } from '../src/game/feedback';
import { nextTale } from '../src/game/grimoire/next';
import { completeTale, defaultGrimoire } from '../src/game/grimoire/state';
import { emptyPlaytest, reduce } from '../src/game/playtest';
import { WOLF_CYCLE } from '../src/data/grimoire/wolf';
import { LEVELS } from '../src/data/levels';

describe('Continue in the Grimoire', () => {
  it('starts with the Prologue, then the first untold tale of the active branch', () => {
    expect(nextTale(undefined)).toBe('G00');
    let g = completeTale(defaultGrimoire(), ['G00'], 'G00', 'visit', []);
    expect(nextTale(g)).toBe('G01');
    g = completeTale(g, WOLF_CYCLE.tales, 'G01', 'guest', []);
    expect(nextTale(g)).toBe('G02');
  });
});

describe('the 130 classic levels are kept', () => {
  it('Classic Tales hold all 130 levels in their three modes', () => {
    expect(LEVELS).toHaveLength(130);
    expect(new Set(LEVELS.map((l) => l.mode))).toEqual(new Set(['story', 'devil', 'achievement']));
  });
});

describe('playtest feedback', () => {
  it('is stored locally and exported anonymously with the statistics and a campaign summary', async () => {
    const f = { ...emptyFeedback(), fun: 4, clarity: 3, difficulty: 2, continueIntent: 'yes' as const, confusing: 'dreams' as const, comment: 'x'.repeat(3000) };
    await saveFeedback(f);
    const back = await loadFeedback();
    expect(back.fun).toBe(4);
    expect(back.comment).toHaveLength(2000);
    const g = completeTale(defaultGrimoire(), WOLF_CYCLE.tales, 'G01', 'guest', []);
    const stats = reduce(emptyPlaytest(new Date('2026-11-29')), { type: 'card', level: 'G02', kind: 'whisper' });
    const out = exportFeedbackFile(back, stats, g, 'abc123');
    expect(out).toMatchObject({ format: 'twisted-tales-feedback', anonymous: true, build: 'abc123', grimoire: { branches: 1 } });
    expect(out.grimoire.endingsSealed.G01).toEqual(['guest']);
    expect(out.statistics?.levels.G02.whispers).toBe(1);
    // No identifiers of the player or device are part of the file.
    const text = JSON.stringify(out);
    for (const k of ['userAgent', 'email', 'name', 'deviceId', 'ip']) expect(text).not.toContain(`"${k}"`);
  });
  it('without consent no statistics are attached', () => {
    expect(exportFeedbackFile(emptyFeedback(), null, undefined, 'dev').statistics).toBeNull();
    expect(grimoireSummary(undefined).branches).toBe(0);
  });
});
