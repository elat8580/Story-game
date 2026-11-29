import { QUIET_EVENTS } from '../src/story/narrate';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCALES } from '../src/i18n';
import { CHARACTERS } from '../src/data/characters';
import { SCENES, ITEMS } from '../src/data/world';
import { SCENE_RULES } from '../src/engine/rules';

const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

describe('localisation', () => {
  it('EN and CS have exactly the same keys and no empty strings', () => {
    const en = Object.keys(LOCALES.en).sort();
    expect(Object.keys(LOCALES.cs).sort()).toEqual(en);
    for (const [, d] of Object.entries(LOCALES)) for (const v of Object.values(d)) expect(v.trim()).not.toBe('');
  });
  it('every character, scene, item, trait and motivation is translated', () => {
    for (const d of Object.values(LOCALES)) {
      for (const c of CHARACTERS) {
        expect(d[`char.${c.id}.name`]).toBeTruthy();
        expect(d[`char.${c.id}.desc`]).toBeTruthy();
        expect(d[`motive.${c.motivation}`]).toBeTruthy();
        for (const t of c.traits) expect(d[`trait.${t}`]).toBeTruthy();
      }
      for (const s of SCENES) expect(d[`scene.${s.id}.name`] && d[`scene.${s.id}.desc`]).toBeTruthy();
      for (const i of ITEMS) expect(d[`item.${i.id}.name`]).toBeTruthy();
    }
  });
  it('every non-quiet event type emitted by the rules has a caption', () => {
    const src = readdirSync('src/engine/rules').map((f) => readFileSync(`src/engine/rules/${f}`, 'utf8')).join('\n');
    const types = new Set([...src.matchAll(/emit\('(\w+)'/g)].map((m) => m[1]));
    const quiet = QUIET_EVENTS;
    for (const t of types) if (!quiet.includes(t)) expect(LOCALES.en[`event.${t}`], t).toBeTruthy();
    expect(Object.keys(SCENE_RULES).length).toBe(SCENES.length);
  });
  it('UI components use only existing keys (no hard-coded strings via t())', () => {
    for (const f of walk('src/ui')) {
      if (!f.endsWith('.tsx')) continue;
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\bt\('([\w.]+)'/g)) expect(LOCALES.en[m[1]], `${f}: ${m[1]}`).toBeTruthy();
    }
  });
});

import { LEVELS } from '../src/data/levels';
import { DB } from '../src/data/world';
import { simulate } from '../src/engine/simulate';
import { captionOf, visibleEvents } from '../src/story/narrate';
import { EVENT_VISUALS } from '../src/story/visualState';

describe('every event that actually happens in a reference story is presentable', () => {
  it('has a caption in both languages and a visual', () => {
    const seen = new Set<string>();
    for (const l of LEVELS)
      for (const b of [...l.solutions, ...l.counterexamples])
        for (const e of visibleEvents(simulate(l, b, DB).final.events)) {
          const { key } = captionOf(e);
          seen.add(e.type);
          expect(LOCALES.en[key], key).toBeTruthy();
          expect(LOCALES.cs[key], key).toBeTruthy();
          expect(EVENT_VISUALS[e.type], e.type).toBeDefined();
        }
    expect(seen.size).toBeGreaterThan(80);
  });
});

describe('Czech and English say the same things', () => {
  it('every text uses the same placeholders in both languages', () => {
    const ph = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join(',');
    const bad = Object.keys(LOCALES.en).filter((k) => ph(LOCALES.en[k]) !== ph(LOCALES.cs[k]));
    expect(bad).toEqual([]);
  });
});
