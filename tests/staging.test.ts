import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { DB } from '../src/data/world';
import { LEVELS, LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import type { Emotion } from '../src/engine/types';
import { stagePanel, POSES } from '../src/story/staging';
import { Puppet } from '../src/art/puppet/Puppet';
import { PUPPET_STYLES } from '../src/art/puppet/styles';
import { CHARACTER_DESIGNS, EMOTIONS, fullManifest, RIGS } from '../src/art/manifest';
import { bestGrid } from '../src/ui/hooks/useFitGrid';
import { CHARACTERS } from '../src/data/characters';
import { SCENES, ITEMS } from '../src/data/world';

const S05 = LEVELS_BY_ID.S05;
const stageOf = (board: { scene: string; slots: string[] }[], i: number) => {
  const sim = simulate(S05, board, DB);
  const p = board[i];
  return stagePanel(p.slots.filter((s) => DB.characters[s]), p.slots.filter((s) => DB.items[s]), sim.panelEvents[i], sim.snapshots[i], p.scene);
};

describe('staging is driven by the story engine', () => {
  it('a proposal kneels with the ring and the partner reacts, facing each other', () => {
    const st = stageOf([{ scene: 'ball', slots: ['adrian', 'rose'] }, { scene: 'garden', slots: ['adrian', 'rose', 'ring'] }], 1);
    const a = st.find((s) => s.id === 'adrian')!;
    const r = st.find((s) => s.id === 'rose')!;
    expect(a.pose).toBe('kneel_propose');
    expect(a.holding).toBe('ring');
    expect(r.pose).toBe('receive_proposal');
    expect(a.facing).toBe(a.x < r.x ? 'right' : 'left');
    expect(r.facing).toBe(r.x < a.x ? 'right' : 'left');
  });
  it('a wedding joins hands; an objection makes the jealous lover argue and the couple surprised', () => {
    const wed = stageOf([{ scene: 'ball', slots: ['adrian', 'rose', 'ring'] }, { scene: 'wedding', slots: ['adrian', 'rose', 'bouquet'] }], 1);
    expect(wed.map((s) => s.pose)).toEqual(['wed', 'wed']);
    expect(wed.find((s) => s.id === 'rose')!.holding).toBe('bouquet');
    const obj = stageOf([{ scene: 'ball', slots: ['adrian', 'rose', 'ring'] }, { scene: 'wedding', slots: ['adrian', 'rose', 'victor'] }], 1);
    expect(obj.find((s) => s.id === 'victor')!.pose).toBe('argue');
    expect(obj.find((s) => s.id === 'rose')!.pose).toBe('surprised');
  });
  it('partners stand next to each other even when slotted apart', () => {
    const st = stageOf([{ scene: 'ball', slots: ['adrian', 'rose'] }, { scene: 'ball', slots: ['adrian', 'victor', 'rose'] }], 1);
    const order = st.map((s) => s.id);
    expect(Math.abs(order.indexOf('adrian') - order.indexOf('rose'))).toBe(1);
  });
  it('every reference story of every level stages without errors and inside the panel', () => {
    for (const l of LEVELS)
      for (const b of l.solutions) {
        const sim = simulate(l, b, DB);
        b.forEach((p, i) => {
          if (!p.scene) return;
          const st = stagePanel(p.slots.filter((s): s is string => !!s && !!DB.characters[s]), p.slots.filter((s): s is string => !!s && !!DB.items[s]), sim.panelEvents[i], sim.snapshots[i], DB.scenes[p.scene].rule);
          for (const s of st) {
            expect(POSES).toContain(s.pose);
            expect(s.x).toBeGreaterThanOrEqual(0);
            expect(s.x).toBeLessThanOrEqual(1);
          }
        });
      }
  });
});

describe('character rig', () => {
  it('renders every rigged character in every emotion and pose', () => {
    for (const id of Object.keys(PUPPET_STYLES))
      for (const e of EMOTIONS) for (const p of POSES) expect(renderToStaticMarkup(createElement(Puppet, { id, emotion: e as Emotion, pose: p }))).toContain('<svg');
  });
  it('emotions are visually distinct for each rigged character (11 unique faces each)', () => {
    for (const id of Object.keys(PUPPET_STYLES)) {
      const faces = new Set(EMOTIONS.map((e) => renderToStaticMarkup(createElement(Puppet, { id, emotion: e as Emotion })).replace(/id="[^"]*"|url\(#[^)]*\)|clip-path="[^"]*"/g, '')));
      expect(faces.size, id).toBe(EMOTIONS.length);
    }
  });
  it('rigged characters are distinct designs, not recolours (different geometry)', () => {
    const geom = Object.keys(PUPPET_STYLES).map((id) => renderToStaticMarkup(createElement(Puppet, { id })).replace(/#[0-9a-f]{6}/gi, '').replace(/id="[^"]*"|url\(#[^)]*\)|clip-path="[^"]*"/g, ''));
    expect(new Set(geom).size).toBe(geom.length);
  });
});

describe('asset pipeline', () => {
  it('manifest covers all characters, emotions, poses, scenes and items', () => {
    const m = fullManifest(CHARACTER_DESIGNS);
    for (const c of CHARACTERS) {
      expect(CHARACTER_DESIGNS[c.id], c.id).toBeTruthy();
      for (const e of EMOTIONS) expect(m.some((a) => a.path === `characters/${c.id}/face_${e}`)).toBe(true);
      for (const p of POSES) expect(m.some((a) => a.path === `characters/${c.id}/pose_${p}`)).toBe(true);
    }
    for (const s of SCENES) expect(m.some((a) => a.path === `scenes/${s.id}/back`)).toBe(true);
    for (const i of ITEMS) expect(m.some((a) => a.path === `items/${i.id}`)).toBe(true);
    expect(RIGS).toHaveLength(30);
    expect(new Set(m.map((a) => a.path)).size).toBe(m.length);
  });
});

describe('panel layout', () => {
  it('fills the board: panels get as large as possible and fit', () => {
    for (const [n, W, H] of [[4, 400, 700], [4, 1420, 560], [3, 1000, 600], [6, 800, 900]] as const) {
      const g = bestGrid(n, W, H);
      const rows = Math.ceil(n / g.cols);
      expect(g.cols * g.width + (g.cols - 1) * 10).toBeLessThanOrEqual(W + 1);
      expect(rows * g.height + (rows - 1) * 10).toBeLessThanOrEqual(H + 1);
    }
    expect(bestGrid(4, 1420, 560).cols).toBe(4);
    expect(bestGrid(4, 380, 640).cols).toBe(2);
  });
});
