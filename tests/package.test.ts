/** Unified art production package: 39 characters + 4 variants, priorities, unchanged format, delivered assets kept. */
import { describe, expect, it } from 'vitest';
import { DELIVERED, P0_CHARACTERS, P0_SCENES, packageEntries } from '../src/art/package';
import { s05Deliverables } from '../src/art/production';
import { WOLF_I, WOLF_II, WOLF_III, PROLOGUE } from '../src/data/grimoire/wolf';

const E = packageEntries();
const characters = [...new Set(E.filter((e) => e.kind === 'faces').map((e) => e.subject))];

describe('production package', () => {
  it('covers 39 planned characters and 4 canon variants, each with model sheet, body parts and faces', () => {
    expect(characters).toHaveLength(43);
    for (const c of characters) for (const k of ['model_sheet', 'body_parts', 'faces']) expect(E.some((e) => e.subject === c && e.kind === k), `${c} ${k}`).toBe(true);
  });
  it('every file has a unique path and a priority', () => {
    const paths = E.map((e) => `${e.dir}/${e.file}`);
    expect(new Set(paths).size).toBe(paths.length);
    expect(E.every((e) => ['P0', 'P1', 'P2'].includes(e.priority))).toBe(true);
  });
  it('P0 contains everything the Wolf cycle shows', () => {
    const cast = new Set([...PROLOGUE.cast, ...WOLF_I.cast, ...WOLF_II.cast, ...WOLF_III.cast]);
    for (const c of cast) expect(P0_CHARACTERS).toContain(c);
    const scenes = new Set([...PROLOGUE.scenes, ...WOLF_I.scenes, ...WOLF_II.scenes, ...WOLF_III.scenes]);
    for (const s of scenes) expect(P0_SCENES).toContain(s);
  });
  it('keeps the approved format: S05 files are identical, delivered characters are marked to keep', () => {
    for (const d of s05Deliverables()) {
      const e = E.find((x) => x.dir === d.dir && x.file === d.file);
      if (!e) continue;
      expect([e.width, e.height, e.transparent]).toEqual([d.width, d.height, d.transparent]);
    }
    for (const id of DELIVERED) expect(E.filter((e) => e.subject === id && e.kind === 'faces').every((e) => e.status === 'delivered')).toBe(true);
  });
});
