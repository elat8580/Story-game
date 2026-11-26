/**
 * Staging: how bodies act in a panel. A pure function from the simulation
 * (events + world state) to poses, facing and positions — the renderer only
 * draws what this decides, so acting is driven by the story engine and testable.
 */
import type { Emotion, StoryEvent, WorldState } from '../engine/types';

export type Pose =
  | 'stand'
  | 'lean_in'
  | 'shy'
  | 'kneel_propose'
  | 'receive_proposal'
  | 'wed'
  | 'embrace'
  | 'kiss'
  | 'dance'
  | 'argue'
  | 'glare'
  | 'cry'
  | 'laugh'
  | 'celebrate'
  | 'flee'
  | 'cower'
  | 'surprised'
  | 'reject'
  | 'reconcile'
  | 'give'
  | 'cast'
  | 'crowned'
  | 'protect'
  | 'sign';

export const POSES: Pose[] = [
  'stand', 'lean_in', 'shy', 'kneel_propose', 'receive_proposal', 'wed', 'embrace', 'kiss', 'dance', 'argue', 'glare',
  'cry', 'laugh', 'celebrate', 'flee', 'cower', 'surprised', 'reject', 'reconcile', 'give', 'cast', 'crowned', 'protect', 'sign',
];

export interface Staged {
  id: string;
  pose: Pose;
  /** Character this one acts towards (faces), if any. */
  target: string | null;
  facing: 'left' | 'right';
  /** Horizontal position in the panel, 0..1. */
  x: number;
  /** Item held in the hand (e.g. the ring while proposing). */
  holding: string | null;
}

/** Priority: a stronger acting moment overrides a weaker one for the same character. */
const RANK: Record<Pose, number> = {
  stand: 0, lean_in: 2, shy: 2, glare: 3, cry: 3, laugh: 3, celebrate: 3, cower: 4, surprised: 4, reconcile: 4, give: 4,
  dance: 5, embrace: 5, argue: 6, reject: 6, flee: 6, protect: 6, cast: 7, sign: 7, crowned: 7, receive_proposal: 8,
  kiss: 8, kneel_propose: 9, wed: 9,
};

type Rule = (e: StoryEvent) => [string | undefined, Pose, string | undefined][];

const RULES: Record<string, Rule> = {
  engaged: (e) => [[e.actor, 'kneel_propose', e.target], [e.target, 'receive_proposal', e.actor]],
  married: (e) => [[e.actor, 'wed', e.target], [e.target, 'wed', e.actor]],
  became_couple: (e) => [[e.actor, 'embrace', e.target], [e.target, 'embrace', e.actor]],
  curse_broken: (e) => (e.data?.how === 'kiss' ? [[e.actor, 'kiss', e.target], [e.target, 'kiss', e.actor]] : [[e.target, 'celebrate', e.actor]]),
  fell_in_love: (e) => [[e.actor, 'lean_in', e.target]],
  too_shy: (e) => [[e.actor, 'shy', e.target]],
  rejected: (e) => [[e.actor, 'reject', e.target], [e.target, 'cry', e.actor]],
  argued: (e) => [[e.actor, 'argue', e.target], [e.target, 'argue', e.actor]],
  brawl: (e) => [[e.actor, 'argue', e.target], [e.target, 'argue', e.actor]],
  jealous_rage: (e) => [[e.actor, 'argue', e.target]],
  jealous: (e) => [[e.actor, 'glare', e.other]],
  suspicious: (e) => [[e.actor, 'glare', e.other]],
  heartache: (e) => [[e.actor, 'cry', e.target]],
  broke_up: (e) => [[e.actor, 'reject', e.target], [e.target, 'cry', e.actor]],
  wedding_objection: (e) => [[e.actor, 'argue', e.target], [e.target, 'surprised', e.actor], [e.other, 'surprised', e.actor]],
  wedding_not_ready: (e) => [[e.actor, 'surprised', e.target]],
  toasted: (e) => [[e.actor, 'laugh', e.target], [e.target, 'laugh', e.actor]],
  reconciled: (e) => [[e.actor, 'reconcile', e.target], [e.target, 'reconcile', e.actor]],
  became_friends: (e) => [[e.actor, 'reconcile', e.target], [e.target, 'reconcile', e.actor]],
  fled: (e) => [[e.actor, 'flee', undefined]],
  fled_dragon: (e) => [[e.actor, 'flee', e.target]],
  frightened: (e) => [[e.actor, 'cower', e.target]],
  rescued: (e) => [[e.actor, 'protect', e.target], [e.target, 'cower', undefined]],
  cursed: (e) => [[e.actor, 'cast', e.target], [e.target, 'cower', e.actor]],
  crowned: (e) => [[e.actor, 'crowned', undefined]],
  deal_struck: (e) => [[e.actor, 'sign', e.target]],
  promised: (e) => [[e.actor, 'reconcile', e.target], [e.target, 'reconcile', e.actor]],
  haunted: (e) => [[e.target, 'cower', e.actor]],
  final_goodbye: (e) => [[e.actor, 'embrace', e.target], [e.target, 'cry', e.actor]],
  drank_potion: (e) => [[e.actor, 'lean_in', e.target]],
  usurper_overthrown: (e) => [[e.actor, 'celebrate', undefined]],
};

/** Fallback acting from the character's emotion alone. */
const EMOTION_POSE: Partial<Record<Emotion, Pose>> = {
  joy: 'laugh',
  love: 'lean_in',
  sadness: 'cry',
  regret: 'cry',
  anger: 'argue',
  hatred: 'glare',
  fear: 'cower',
  jealousy: 'glare',
  surprise: 'surprised',
  guilt: 'shy',
};

/** Couples on the ball floor dance instead of just standing. */
const DANCE_SCENES = ['ball'];

export function stagePanel(
  actors: string[],
  items: string[],
  events: StoryEvent[],
  world: WorldState | null,
  sceneRule: string | null,
): Staged[] {
  const pose: Record<string, { pose: Pose; target: string | null }> = {};
  const set = (who: string | undefined, p: Pose, target: string | undefined) => {
    if (!who || !actors.includes(who)) return;
    const t = target && actors.includes(target) && target !== who ? target : null;
    if (!pose[who] || RANK[p] > RANK[pose[who].pose]) pose[who] = { pose: p, target: t };
  };
  for (const e of events) for (const [who, p, t] of RULES[e.type]?.(e) ?? []) set(who, p, t);

  // Couples present at a ball dance (unless something stronger is happening).
  if (sceneRule && DANCE_SCENES.includes(sceneRule) && world) {
    for (const r of Object.values(world.romances)) {
      if (!['together', 'engaged', 'married'].includes(r.status) || !actors.includes(r.a) || !actors.includes(r.b)) continue;
      if ((pose[r.a]?.pose ?? 'stand') === 'stand' || pose[r.a]?.pose === 'lean_in') set(r.a, 'dance', r.b);
      if ((pose[r.b]?.pose ?? 'stand') === 'stand' || pose[r.b]?.pose === 'lean_in') set(r.b, 'dance', r.a);
    }
  }

  // Everyone else acts their emotion, towards whoever they care about most.
  for (const a of actors) {
    if (pose[a]) continue;
    const c = world?.chars[a];
    const emo = c?.emotion ?? 'neutral';
    const care = c
      ? actors.filter((x) => x !== a).sort((x, y) => Math.abs(c.rel[y]?.aff ?? 0) + (c.rel[y]?.love ? 5 : 0) - (Math.abs(c.rel[x]?.aff ?? 0) + (c.rel[x]?.love ? 5 : 0)))[0]
      : undefined;
    set(a, EMOTION_POSE[emo] ?? 'stand', care);
    if (!pose[a]) pose[a] = { pose: 'stand', target: care ?? null };
  }

  // Order: keep slot order, but pull each character next to their acting partner.
  const order: string[] = [];
  for (const a of actors) {
    if (order.includes(a)) continue;
    order.push(a);
    const t = pose[a].target;
    if (t && !order.includes(t) && pose[t]?.target === a) order.push(t);
  }
  for (const a of actors) if (!order.includes(a)) order.push(a);

  // Positions: partners stand close; groups spread across the stage.
  const xs: number[] = [];
  let cursor = 0;
  order.forEach((a, i) => {
    if (i > 0) {
      const prev = order[i - 1];
      const close = pose[a].target === prev || pose[prev].target === a;
      const intimate = ['embrace', 'kiss', 'wed', 'dance'].includes(pose[a].pose);
      cursor += close ? (intimate ? 0.75 : 0.9) : 1.25;
    }
    xs.push(cursor);
  });
  const span = cursor || 1;
  const n = order.length;
  const margin = n === 1 ? 0.5 : n === 2 ? 0.3 : 0.2;
  const pos = (i: number) => (n === 1 ? 0.5 : margin + (xs[i] / span) * (1 - 2 * margin));

  // Items go into the hands of whoever uses them (ring → proposer, bouquet → bride), else the first actor.
  const holder: Record<string, string> = {};
  for (const it of items) {
    const user =
      (it === 'ring' && order.find((a) => pose[a].pose === 'kneel_propose')) ||
      (it === 'bouquet' && ([...order].reverse().find((a) => pose[a].pose === 'wed') ?? order.find((a) => pose[a].pose === 'receive_proposal'))) ||
      order.find((a) => !Object.values(holder).includes(a));
    if (user) holder[it] = user;
  }

  return order.map((id, i) => {
    const x = pos(i);
    const t = pose[id].target;
    const tx = t ? pos(order.indexOf(t)) : 0.5;
    const facing: 'left' | 'right' = pose[id].pose === 'flee' || pose[id].pose === 'reject' ? (tx > x ? 'left' : 'right') : tx >= x ? 'right' : 'left';
    const item = Object.entries(holder).find(([, h]) => h === id)?.[0] ?? null;
    return { id, pose: pose[id].pose, target: t, facing: n === 1 && !t ? 'right' : facing, x, holding: item };
  });
}
