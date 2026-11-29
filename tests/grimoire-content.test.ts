/**
 * Grimoire of Fate content: the Prologue and the Wolf cycle.
 * Replays every reference road found by scripts/grimoire-audit.ts (every canon × every ending)
 * and checks the structural promises: three distinct endings, none preferred, endings that
 * exclude each other, no canon that leaves the next tale unsolvable, consequences that differ.
 */
import { describe, expect, it } from 'vitest';
import { GRIMOIRE_BY_ID, GRIMOIRE_TALES, PROLOGUE, WOLF_CYCLE } from '../src/data/grimoire/wolf';
import roadsJson from '../src/data/grimoire/roads.json';
import { DB } from '../src/data/world';
import { reachedEnding, satisfiedEndings } from '../src/engine/fate/endings';
import { simulate } from '../src/engine/simulate';
import type { Board, LevelDef } from '../src/engine/types';
import { resolveTale } from '../src/game/grimoire/resolve';
import { LOCALES } from '../src/i18n';

interface Road {
  tale: string;
  canon: { tale: string; ending: string; board: Board }[];
  ending: string;
  board: Board;
}
const ROADS = roadsJson as Road[];
const branchOf = (canon: Road['canon']) => ({ canon: Object.fromEntries(canon.map((c) => [c.tale, { ending: c.ending, board: c.board }])) });
const levelFor = (r: Pick<Road, 'tale' | 'canon'>): LevelDef =>
  r.tale === PROLOGUE.id ? PROLOGUE : resolveTale(r.tale, WOLF_CYCLE, branchOf(r.canon), GRIMOIRE_BY_ID, DB);
const canonKey = (canon: Road['canon']) => JSON.stringify(canon);

describe('tales are well formed', () => {
  it.each(GRIMOIRE_TALES.map((l) => [l.id, l] as const))('%s has exactly one Bright, one Bitter and one Twisted ending, all texted', (_id, l) => {
    expect(l.mode).toBe('grimoire');
    expect(l.endings?.map((e) => e.tier).sort()).toEqual(['bitter', 'bright', 'twisted']);
    expect(l.win).toEqual({ any: l.endings!.map((e) => e.win) });
    for (const lang of Object.values(LOCALES)) {
      for (const k of ['title', 'goal', 'hint1', 'hint2']) expect(lang[`level.${l.id}.${k}`], `${l.id}.${k}`).toBeTruthy();
      for (const e of l.endings!) {
        expect(lang[`level.${l.id}.ending.${e.id}`]).toBeTruthy();
        expect(lang[`level.${l.id}.ending.${e.id}.desc`]).toBeTruthy();
      }
    }
    for (const c of l.cast) expect(DB.characters[c]).toBeDefined();
    for (const s of l.scenes) expect(DB.scenes[s]).toBeDefined();
  });

  it('the empty story reaches no ending anywhere', () => {
    for (const l of GRIMOIRE_TALES) expect(reachedEnding({ sim: simulate(l, [], DB), level: l })).toBeNull();
  });
});

describe('every reference road replays (every canon × every ending found)', () => {
  it('has roads for every tale', () => {
    for (const l of GRIMOIRE_TALES) expect(ROADS.some((r) => r.tale === l.id), l.id).toBe(true);
  });
  it.each(ROADS.map((r, i) => [`${r.tale} ${r.canon.map((c) => c.ending).join('>') || 'start'} → ${r.ending} #${i}`, r] as const))('%s', (_n, r) => {
    const level = levelFor(r);
    const env = { sim: simulate(level, r.board, DB), level };
    expect(reachedEnding(env)?.id).toBe(r.ending);
    // Endings exclude each other: the story satisfies exactly one.
    expect(satisfiedEndings(env).map((e) => e.id)).toEqual([r.ending]);
    // Within the panel limit.
    expect(r.board.length).toBeLessThanOrEqual(level.panels);
    expect(r.board.every((p) => p.slots.length <= level.slotsPerPanel)).toBe(true);
  });
});

describe('no ending leaves the cycle unsolvable', () => {
  it('under every canon, every ending of a tale leads into a next tale that can still be ended', () => {
    for (const r of ROADS) {
      const i = WOLF_CYCLE.tales.indexOf(r.tale);
      if (i < 0 || i === WOLF_CYCLE.tales.length - 1) continue;
      const onward = ROADS.filter(
        (x) => x.tale === WOLF_CYCLE.tales[i + 1] && canonKey(x.canon.slice(0, -1)) === canonKey(r.canon) && x.canon.at(-1)!.ending === r.ending,
      );
      expect(onward.length, `${canonKey(r.canon)} ${r.tale}:${r.ending}`).toBeGreaterThan(0);
    }
  });
  it('every ending of every tale is reachable under some canon', () => {
    for (const l of GRIMOIRE_TALES) for (const e of l.endings!) expect(ROADS.some((r) => r.tale === l.id && r.ending === e.id), `${l.id}:${e.id}`).toBe(true);
  });
});

describe('endings have their own consequences', () => {
  it('each ending of a tale makes a different next tale', () => {
    for (const [i, tale] of WOLF_CYCLE.tales.slice(0, -1).entries()) {
      const starts = new Map<string, string>();
      for (const r of ROADS.filter((x) => x.tale === tale && x.canon.length === i)) {
        const next = levelFor({ tale: WOLF_CYCLE.tales[i + 1], canon: [...r.canon, { tale, ending: r.ending, board: r.board }] });
        const init = simulate(next, [], DB).initial;
        const { notes: _n, ...rest } = init;
        starts.set(r.ending, JSON.stringify(rest));
      }
      const values = [...starts.values()];
      expect(new Set(values).size, tale).toBe(values.length);
    }
  });
  it('the Wolf of tale I is dead, tamed or driven off — and the village tale starts from it', () => {
    const at = (ending: string) => {
      const r = ROADS.find((x) => x.tale === 'G01' && x.ending === ending)!;
      return simulate(levelFor({ tale: 'G02', canon: [{ tale: 'G01', ending, board: r.board }] }), [], DB).initial.chars.wolf;
    };
    expect(at('stones').alive).toBe(false);
    expect(at('guest').flags).toContain('tamed');
    expect(at('hungry_wolf').flags).toContain('wary');
  });
});

describe('determinism', () => {
  it('replaying a road twice gives the identical story', () => {
    for (const r of ROADS.filter((_, i) => i % 7 === 0)) {
      const l = levelFor(r);
      expect(JSON.stringify(simulate(l, r.board, DB))).toBe(JSON.stringify(simulate(l, JSON.parse(JSON.stringify(r.board)), DB)));
    }
  });
});
