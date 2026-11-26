import { QUIET_EVENTS } from '../src/story/narrate';
import { readFileSync, readdirSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../src/data/characters';
import { SCENES, DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import type { Emotion } from '../src/engine/types';
import { Portrait, idleStyle } from '../src/ui/art/Portrait';
import { SceneArt, hasSceneArt } from '../src/ui/art/SceneArt';
import { EffectLayer, MoodOverlay, BondBadge } from '../src/ui/art/Effects';
import { EVENT_VISUALS, bondBadge, panelVisuals } from '../src/story/visualState';

const EMOTIONS: Emotion[] = ['neutral', 'joy', 'sadness', 'love', 'hatred', 'fear', 'jealousy', 'surprise', 'guilt', 'regret', 'anger'];

describe('character art', () => {
  it('renders all 30 characters in all 11 emotions', () => {
    expect(CHARACTERS).toHaveLength(30);
    for (const c of CHARACTERS) for (const e of EMOTIONS) expect(renderToStaticMarkup(<Portrait def={c} emotion={e} />)).toContain('<svg');
  });
  it('every character has a unique look (no two portraits identical)', () => {
    const seen = new Map<string, string>();
    for (const c of CHARACTERS) {
      const m = renderToStaticMarkup(<Portrait def={c} />);
      expect(seen.has(m), `${c.id} looks identical to ${seen.get(m)}`).toBe(false);
      seen.set(m, c.id);
    }
  });
  it('emotions change pose and face (distinct markup per emotion)', () => {
    const c = CHARACTERS[0];
    const marks = new Set(EMOTIONS.map((e) => renderToStaticMarkup(<Portrait def={c} emotion={e} />)));
    expect(marks.size).toBe(EMOTIONS.length);
  });
  it('personality drives idle animation (not all the same)', () => {
    const styles = new Set(CHARACTERS.map(idleStyle));
    expect(styles.size).toBeGreaterThanOrEqual(6);
    expect(idleStyle(DB.characters.cedric)).toBe('tremble');
    expect(idleStyle(DB.characters.oliver)).toBe('sway');
    expect(idleStyle(DB.characters.phantom)).toBe('float');
  });
});

describe('scenes, effects, moods', () => {
  it('every scene has a hand-drawn backdrop', () => {
    for (const s of SCENES) {
      expect(hasSceneArt(s.id)).toBe(true);
      expect(renderToStaticMarkup(<SceneArt scene={s} />)).toContain('<svg');
    }
  });
  it('every visible event type has a visual reaction', () => {
    const src = readdirSync('src/engine/rules').map((f) => readFileSync(`src/engine/rules/${f}`, 'utf8')).join('\n');
    const types = new Set([...src.matchAll(/emit\('(\w+)'/g)].map((m) => m[1]));
    const quiet = QUIET_EVENTS;
    for (const t of types) if (!quiet.includes(t)) expect(EVENT_VISUALS[t], t).toBeDefined();
  });
  it('effects, moods and badges render', () => {
    const effects = [...new Set(Object.values(EVENT_VISUALS).flatMap((r) => [r.actor, r.target, r.other]).filter(Boolean))];
    for (const e of effects) expect(renderToStaticMarkup(<EffectLayer effects={[e!]} />)).toContain('fx-layer');
    for (const m of ['romance', 'celebration', 'ruined', 'storm', 'danger', 'gossip', 'peace'] as const)
      expect(renderToStaticMarkup(<MoodOverlay mood={m} />)).toContain(`mood-${m}`);
    for (const b of ['couple', 'crush', 'engaged', 'married', 'friends', 'enemies', 'broken'] as const)
      expect(renderToStaticMarkup(<BondBadge badge={b} label={b} />)).toContain(`bond-${b}`);
  });
  it('visual state follows the simulation', () => {
    const l = LEVELS_BY_ID.S05;
    const objection = simulate(l, [{ scene: 'ball', slots: ['adrian', 'rose', 'ring'] }, { scene: 'wedding', slots: ['adrian', 'rose', 'victor'] }], DB);
    expect(panelVisuals(objection.panelEvents[1]).mood).toBe('ruined');
    expect(panelVisuals(objection.panelEvents[1]).effects.victor).toContain('exclaim');
    expect(bondBadge(objection.snapshots[1], 'adrian', 'rose')).toBe('engaged');
    const happy = simulate(l, l.solutions[1], DB);
    expect(panelVisuals(happy.panelEvents[1]).mood).toBe('celebration');
    expect(bondBadge(happy.final, 'rose', 'adrian')).toBe('married');
    const l4 = LEVELS_BY_ID.S04;
    expect(bondBadge(simulate(l4, [], DB).initial, 'roland', 'felix')).toBe('enemies');
  });
});
