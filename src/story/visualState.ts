import type { StoryEvent, WorldState } from '../engine/types';
import { pairKey } from '../engine/world';

/**
 * Pure mapping from simulation output to visual state (layer 5 input).
 * Keeps the renderer free of story logic and makes visuals testable.
 */
export type Effect =
  | 'hearts'
  | 'crack'
  | 'dust'
  | 'sparkle'
  | 'run'
  | 'sweat'
  | 'vow'
  | 'snap'
  | 'exclaim'
  | 'storm'
  | 'aura'
  | 'swirl'
  | 'speech'
  | 'shine'
  | 'blush';

export type SceneMood = 'none' | 'romance' | 'celebration' | 'ruined' | 'storm' | 'danger' | 'gossip' | 'peace';

export type Badge = 'couple' | 'engaged' | 'married' | 'friends' | 'enemies' | 'crush' | 'broken';

type Rule = { actor?: Effect; target?: Effect; other?: Effect; mood?: SceneMood };

export const EVENT_VISUALS: Record<string, Rule> = {
  // Grimoire of Fate
  went_astray: { actor: 'sweat', mood: 'danger' },
  still_lost: { actor: 'sweat', mood: 'danger' },
  too_far: { actor: 'dust' },
  fled_to: { actor: 'run' },
  lost_in_thicket: { actor: 'sweat', mood: 'danger' },
  asked_the_way: { actor: 'aura', target: 'sparkle' },
  walked_together: { actor: 'sparkle', target: 'sparkle', mood: 'peace' },
  shared_bread: { actor: 'shine', target: 'sparkle', mood: 'peace' },
  devoured: { actor: 'storm', target: 'swirl', mood: 'danger' },
  devoured_grandma: { actor: 'storm', mood: 'danger' },
  found_grandma_gone: { actor: 'sweat', mood: 'ruined' },
  visited_grandma: { actor: 'sparkle', mood: 'peace' },
  freed_grandma: { actor: 'shine', mood: 'celebration' },
  cut_free: { actor: 'shine', target: 'sparkle', mood: 'celebration' },
  slew: { actor: 'snap', target: 'dust', mood: 'danger' },
  became_the_beast: { actor: 'crack', mood: 'storm' },
  spared: { actor: 'shine', target: 'sparkle', mood: 'peace' },
  drove_off: { actor: 'storm', target: 'sweat' },
  banished: { actor: 'storm', target: 'crack', mood: 'ruined' },
  whisper_told: { actor: 'aura' },
  whisper_lost: { actor: 'dust' },
  whisper_unheard: { actor: 'dust' },
  whisper_doubted: { actor: 'sweat' },
  rumour_unheard: { actor: 'dust' },
  soul_redeemed: { actor: 'shine', target: 'sparkle', mood: 'peace' },
  contract_rewritten: { actor: 'shine', target: 'sparkle' },
  potion_no_effect: { actor: 'sweat' },
  false_happiness: { actor: 'aura' },
  riches_granted: { actor: 'sparkle' },
  devil_outwitted: { actor: 'shine', target: 'storm' },
  contract_broken: { actor: 'snap', mood: 'storm' },
  taken_back: { target: 'swirl', mood: 'ruined' },
  love_revoked: { actor: 'crack', target: 'crack', mood: 'storm' },
  crown_vanished: { actor: 'dust' },
  treasure_vanished: { actor: 'dust' },
  illusion_shattered: { actor: 'crack' },
  identity_restored: { actor: 'shine', target: 'sparkle', other: 'sparkle' },
  identity_swapped: { actor: 'swirl', target: 'swirl', other: 'swirl' },
  repelled: { actor: 'run' },
  devil_powerless: { actor: 'sweat' },
  hell_froze: { actor: 'sparkle', mood: 'peace' },
  freed_from_hell: { actor: 'shine' },
  mirrors_empty: { actor: 'sweat' },
  vision_shown: { actor: 'swirl', target: 'exclaim' },
  refused_gift: { actor: 'shine' },
  opened_gift: { actor: 'aura' },
  heart_turned_to_stone: { actor: 'crack' },
  illusion_dispelled: { actor: 'exclaim', mood: 'peace' },
  heart_inverted: { actor: 'swirl', target: 'storm', mood: 'storm' },
  secrets_spilled: { actor: 'speech', mood: 'gossip' },
  lost_power: { actor: 'hearts' },
  devil_regret: { actor: 'sweat', target: 'shine', mood: 'peace' },
  kiss_failed: { actor: 'crack' },
  funeral_no_mourners: { actor: 'sweat' },
  fell_in_love: { actor: 'hearts', mood: 'romance' },
  too_shy: { actor: 'blush' },
  rejected: { target: 'crack' },
  became_couple: { actor: 'hearts', target: 'hearts', mood: 'romance' },
  left_for_another: { actor: 'run', target: 'crack' },
  engaged: { actor: 'sparkle', target: 'sparkle', mood: 'celebration' },
  proposal_refused: { target: 'crack' },
  broke_up: { actor: 'crack', target: 'crack', mood: 'storm' },
  alone: { actor: 'sweat' },
  brawl: { actor: 'dust', target: 'dust', mood: 'storm' },
  toasted: { actor: 'sparkle', target: 'sparkle' },
  gossip_spread: { actor: 'speech', mood: 'gossip' },
  danger: { mood: 'danger' },
  fled: { actor: 'run' },
  abandoned: { target: 'exclaim' },
  lost_in_forest: { actor: 'sweat' },
  rescued: { actor: 'shine', target: 'sparkle' },
  fought_together: { actor: 'shine', target: 'shine' },
  faced_danger: { actor: 'shine' },
  promised: { actor: 'vow', target: 'vow' },
  wedding_not_ready: { actor: 'exclaim' },
  wedding_objection: { actor: 'exclaim', target: 'crack', other: 'crack', mood: 'ruined' },
  married: { actor: 'hearts', target: 'hearts', mood: 'celebration' },
  wedding_no_couple: { actor: 'sweat' },
  argued: { actor: 'storm', target: 'storm', mood: 'storm' },
  reconcile_sabotaged: { actor: 'swirl', target: 'storm', other: 'storm' },
  reconciled: { actor: 'shine', target: 'shine', other: 'sparkle', mood: 'peace' },
  reconcile_failed: { actor: 'storm', target: 'storm' },
  promise_broken: { actor: 'snap', target: 'crack' },
  jealous: { actor: 'aura' },
  heartache: { actor: 'crack' },
  became_friends: { actor: 'sparkle', target: 'sparkle', mood: 'peace' },
  friendship_ended: { actor: 'crack', target: 'crack' },
  // chapter 2
  too_late: { actor: 'crack', target: 'exclaim' },
  held_back: { actor: 'sweat', target: 'sweat', other: 'storm' },
  forbidden_romance: { actor: 'hearts', target: 'hearts', other: 'storm', mood: 'romance' },
  forbade: { actor: 'storm', target: 'crack', mood: 'storm' },
  defied: { actor: 'shine', target: 'storm' },
  suspicious: { actor: 'aura' },
  jealous_rage: { actor: 'aura', target: 'storm', other: 'exclaim', mood: 'storm' },
  news_spread: { actor: 'speech', mood: 'gossip' },
  // chapter 3
  charmed_court: { actor: 'sparkle', target: 'blush' },
  whispered: { actor: 'swirl', other: 'storm' },
  kept_distance: { actor: 'exclaim' },
  theft_foiled: { actor: 'shine', target: 'sweat', mood: 'danger' },
  stole_crown: { actor: 'swirl', target: 'sweat' },
  lost_wager: { actor: 'sparkle', target: 'crack' },
  betrayed: { actor: 'snap', target: 'crack', mood: 'storm' },
  persuaded: { actor: 'swirl', target: 'swirl' },
  usurper_overthrown: { actor: 'shine', target: 'run', other: 'shine', mood: 'celebration' },
  heir_imprisoned: { actor: 'storm', target: 'crack', mood: 'ruined' },
  crown_reclaimed: { actor: 'shine', target: 'exclaim' },
  coronation_refused: { actor: 'exclaim', target: 'sweat' },
  crowned: { actor: 'sparkle', mood: 'celebration' },
  abdicated: { actor: 'shine', target: 'sparkle' },
  became_consort: { actor: 'sparkle', target: 'hearts', mood: 'celebration' },
  // chapter 4
  crown_missing: { actor: 'exclaim' },
  fooled_by_disguise: { actor: 'hearts', target: 'swirl', mood: 'romance' },
  identity_revealed: { actor: 'shine', target: 'exclaim' },
  disguised: { actor: 'swirl' },
  lie: { actor: 'swirl', mood: 'gossip' },
  believed_lie: { actor: 'aura', target: 'crack' },
  accused: { actor: 'exclaim', target: 'sweat', mood: 'ruined' },
  released: { actor: 'shine', target: 'sparkle', mood: 'peace' },
  lie_spiraled: { actor: 'snap', target: 'crack', mood: 'storm' },
  lie_exposed: { actor: 'shine', target: 'exclaim', other: 'sparkle', mood: 'peace' },
  discovered_unfaithful: { actor: 'crack', target: 'exclaim' },
  truth_revealed: { actor: 'shine', target: 'sweat', other: 'exclaim', mood: 'gossip' },
  wrote_letter: { actor: 'speech' },
  read_letter: { actor: 'exclaim' },
  // chapter 5
  cursed: { actor: 'swirl', target: 'storm', mood: 'danger' },
  spell_misfired: { actor: 'sweat', target: 'exclaim' },
  curse_broken: { actor: 'shine', target: 'sparkle', mood: 'peace' },
  curse_reflected: { actor: 'shine', target: 'swirl', mood: 'storm' },
  mirror_revealed: { actor: 'blush', target: 'hearts', mood: 'romance' },
  ritual_failed: { actor: 'storm' },
  drank_potion: { actor: 'swirl' },
  // chapter 6
  taken_by_death: { actor: 'shine', target: 'run', mood: 'ruined' },
  became_ghost: { actor: 'swirl' },
  final_goodbye: { actor: 'hearts', target: 'crack', mood: 'peace' },
  found_peace: { actor: 'shine', mood: 'peace' },
  haunted: { actor: 'swirl', target: 'sweat', mood: 'danger' },
  apologized: { actor: 'blush', target: 'sparkle' },
  befriended_ghost: { actor: 'sparkle', target: 'sparkle', mood: 'peace' },
  funeral: { actor: 'crack', mood: 'ruined' },
  funeral_mistake: { actor: 'exclaim', target: 'sweat', mood: 'ruined' },
  funeral_no_body: { actor: 'exclaim' },
  not_on_my_list: { actor: 'speech', target: 'exclaim' },
  fate_averted: { actor: 'shine', target: 'sparkle', mood: 'peace' },
  confessed: { actor: 'blush' },
  return_denied: { actor: 'storm', other: 'crack' },
  returned_from_beyond: { actor: 'shine', target: 'hearts', mood: 'celebration' },
  ascended: { actor: 'shine', mood: 'peace' },
  turned_away: { actor: 'crack' },
  drank_draught: { actor: 'swirl' },
  // chapter 7
  hid_from_sun: { actor: 'run' },
  frightened: { actor: 'sweat', target: 'exclaim' },
  lost_the_way: { actor: 'sweat' },
  tiptoed: { actor: 'sweat' },
  took_treasure: { actor: 'sparkle', target: 'exclaim' },
  dragon_woke: { actor: 'storm', target: 'sweat', mood: 'danger' },
  dragon_took_crown: { actor: 'sparkle', target: 'crack' },
  found_courage: { actor: 'shine', mood: 'celebration' },
  fled_dragon: { actor: 'run' },
  dragon_tamed: { actor: 'hearts', target: 'sparkle', other: 'shine', mood: 'peace' },
  dragon_driven_off: { actor: 'shine', target: 'run', mood: 'celebration' },
  fled_manor: { actor: 'run' },
  hospitality: { actor: 'sparkle', target: 'blush' },
  found_map: { actor: 'exclaim' },
  revealed_good: { actor: 'shine', target: 'hearts', mood: 'peace' },
  dragon_took_jewel: { actor: 'sparkle', target: 'crack' },
  // chapter 8
  stole_jewel: { actor: 'swirl', target: 'sweat' },
  jewel_missing: { actor: 'exclaim' },
  clue_found: { actor: 'exclaim', target: 'sweat' },
  named_culprit: { actor: 'exclaim', target: 'sweat', mood: 'danger' },
  no_judge: { actor: 'sweat' },
  bribed: { actor: 'sparkle', target: 'swirl' },
  acquitted: { actor: 'speech', target: 'sparkle' },
  testified: { actor: 'shine', target: 'exclaim' },
  convicted: { actor: 'exclaim', target: 'crack', mood: 'ruined' },
  wrongly_convicted: { actor: 'exclaim', target: 'crack', mood: 'ruined' },
  prison_visit: { actor: 'speech', target: 'blush' },
  freed_innocent: { actor: 'shine', mood: 'celebration' },
  // chapter 9
  prevented: { actor: 'shine', target: 'sweat', mood: 'peace' },
  time_guarded: { actor: 'exclaim' },
  portal_closed: { actor: 'sweat' },
  time_rewound: { actor: 'swirl', mood: 'danger' },
  time_loop: { actor: 'swirl', mood: 'storm' },
  reality_closed: { actor: 'sweat' },
  stayed_behind: { actor: 'sweat' },
  met_other_self: { actor: 'swirl', target: 'sparkle', mood: 'peace' },
  road_unclear: { actor: 'sweat' },
  destiny_changed: { actor: 'shine', target: 'sparkle', mood: 'celebration' },
  recognized_loop: { actor: 'exclaim' },
  // chapter 10
  throne_empty: { mood: 'ruined' },
  kingdom_deceived: { actor: 'swirl', target: 'crack', mood: 'storm' },
  destiny_rewritten: { actor: 'shine', target: 'sparkle', mood: 'celebration' },
  empty_contract: { actor: 'sweat' },
  not_tempted: { actor: 'shine' },
  temptation_resisted: { actor: 'shine', target: 'storm', other: 'sparkle', mood: 'peace' },
  no_deal: { actor: 'storm' },
  deal_struck: { actor: 'aura', target: 'swirl', mood: 'danger' },
  soul_rescued: { actor: 'shine', target: 'hearts', mood: 'celebration' },
  soul_claimed: { actor: 'swirl', target: 'crack', mood: 'ruined' },
};

/** Mood priority: the most dramatic event of the panel decides. */
const MOOD_RANK: SceneMood[] = ['none', 'peace', 'gossip', 'romance', 'danger', 'storm', 'celebration', 'ruined'];

export function panelVisuals(events: StoryEvent[]) {
  const effects: Record<string, Effect[]> = {};
  let mood: SceneMood = 'none';
  const add = (who: string | undefined, e: Effect | undefined) => {
    if (!who || !e) return;
    const list = (effects[who] ??= []);
    if (!list.includes(e)) list.push(e);
  };
  for (const ev of events) {
    const r = EVENT_VISUALS[ev.type];
    if (!r) continue;
    add(ev.actor, r.actor);
    add(ev.target, r.target);
    add(ev.other, r.other);
    if (r.mood && MOOD_RANK.indexOf(r.mood) > MOOD_RANK.indexOf(mood)) mood = r.mood;
  }
  // Fled characters run off-stage: drop their other effects.
  return { effects, mood };
}

/** Relationship badge between two neighbouring characters in a panel. */
export function bondBadge(w: WorldState | null, a: string, b: string): Badge | null {
  if (!w || !w.chars[a] || !w.chars[b]) return null;
  const r = w.romances[pairKey(a, b)];
  if (r) {
    if (r.status === 'married') return 'married';
    if (r.status === 'engaged') return 'engaged';
    if (r.status === 'together') return 'couple';
    if (r.status === 'broken') return 'broken';
  }
  if (w.friendships[pairKey(a, b)]?.status === 'friends') return 'friends';
  const ab = w.chars[a].rel[b];
  const ba = w.chars[b].rel[a];
  if ((ab?.aff ?? 0) <= -2 && (ba?.aff ?? 0) <= -2) return 'enemies';
  if (ab?.love || ba?.love) return 'crush';
  return null;
}
