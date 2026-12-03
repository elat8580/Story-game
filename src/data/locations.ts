/**
 * Places of the story. A tale with a `map` does not take the panel's scene card at face value:
 * the card is where the characters *try to go*; the engine decides where the panel really happens
 * from where everyone is, what they know and who leads them (src/engine/fate/routes.ts).
 *
 * This catalogue is also the source of the scene art brief for the art team
 * (scripts/scene-art-manifest.ts → docs/graphics/scenes/scene-art-manifest.json).
 */
import type { StoryMap } from '../engine/types';

export interface LocationSpec {
  /** Stable id = scene id = art folder name. */
  id: string;
  name: { cs: string; en: string };
  /** Campaign cycle (1 = Wolf). 0 = Classic Tales / shared. */
  chapter: number;
  /** P0 = needed now for the Wolf cycle; P1 = later campaign cycles; P2 = Classic-only or enhancement. */
  priority: 'P0' | 'P1' | 'P2';
  /** How the story brings characters here. */
  visit: string;
  /** What the place does to the story (interactions). */
  interactions: string;
  /** Background composition brief. */
  composition: string;
  /** Foreground framing layer brief. */
  front: string;
  light: string;
  /** Where characters stand (zone kept clear for the puppets). */
  actorZone: string;
  /** Already has an implemented rule handler in the engine. */
  implemented: boolean;
}

const ZONE_GROUND = 'feet between 88 % and 95 % of the height, heads around 30–40 %; the central 60 % of the width stays readable and uncluttered';

export const LOCATIONS: LocationSpec[] = [
  // ------------------------------------------------------------------ Cycle 1: the Wolf (P0)
  {
    id: 'village', name: { cs: 'Vesnice', en: 'Village' }, chapter: 1, priority: 'P0', implemented: true,
    visit: 'Home of Little Red, Rose and Oliver; every tale of the cycle starts here. Reachable from the forest edge and the tavern.',
    interactions: 'Neighbours build trust; a hunter faces any wild beast that comes here; whom two or more people hate is banished; a banished character cannot enter.',
    composition: 'small village square at the edge of a dark forest: half-timbered houses with steep roofs, a well, a lane leading towards a line of black firs on the horizon',
    front: 'a wooden fence post bottom-left, an overhanging branch top-right', light: 'pale overcast daylight, the forest beyond darker', actorZone: ZONE_GROUND,
  },
  {
    id: 'tavern', name: { cs: 'Hospoda', en: 'Tavern' }, chapter: 1, priority: 'P0', implemented: true,
    visit: 'Next to the village square.', interactions: 'Ale loosens tongues: enemies brawl, friends toast, and at closing time every notable fact present spreads as gossip (never a secret).',
    composition: 'low-beamed village tavern at night: long wooden tables, barrels, a big fireplace, tankards, hanging lanterns',
    front: 'a barrel bottom-right and a hanging lantern top-left', light: 'warm firelight from the left', actorZone: ZONE_GROUND,
  },
  {
    id: 'forest_edge', name: { cs: 'Okraj lesa', en: 'Forest Edge' }, chapter: 1, priority: 'P0', implemented: false,
    visit: 'The Hunter\'s lodge; the only way from the village into the deep woods. Anyone can come here.',
    interactions: 'Safe ground: beasts do not hunt here, travellers walking together grow closer; a hunter here faces any beast that comes out of the woods.',
    composition: 'the last meadow before the forest: the Hunter\'s small log lodge with antlers over the door, a woodpile, a path disappearing between the first huge trees',
    front: 'tall grass and a split-rail fence bottom-left, the first fir branches top-right', light: 'late afternoon, warm on the meadow, cold blue in the trees', actorZone: ZONE_GROUND,
  },
  {
    id: 'deep_woods', name: { cs: 'Hluboký les', en: 'Deep Woods' }, chapter: 1, priority: 'P0', implemented: true,
    visit: 'From the forest edge. The Wolf roams here.',
    interactions: 'A hunter faces every beast; without one the Wolf sweet-talks the naive (and learns the way), everyone else flees — to the cottage if they know the way, otherwise deeper into the thicket.',
    composition: 'ancient dark forest at dusk: huge moss-covered oaks and black firs, a narrow path of fallen leaves winding into fog',
    front: 'black fir branches into the top corners, a gnarled root with ferns bottom-left', light: 'cold blue-green dusk with one warm golden shaft from the upper left', actorZone: ZONE_GROUND,
  },
  {
    id: 'thicket', name: { cs: 'Houština', en: 'Thicket' }, chapter: 1, priority: 'P0', implemented: false,
    visit: 'Where you end up: going for the cottage without knowing the way, or fleeing in the woods without knowing it. Leaving needs a guide (the Hunter, or someone who knows the way).',
    interactions: 'The lost are afraid; a beast finds them and swallows one unless a hunter is there; a hunter or someone who knows the way leads them out.',
    composition: 'claustrophobic thicket deep in the forest: brambles, fallen trunks, roots, no path, almost no sky, faint eyes glinting in the dark',
    front: 'thorny brambles closing in from both bottom corners and branches from the top', light: 'almost dark, one thin moonbeam from the upper left', actorZone: ZONE_GROUND,
  },
  {
    id: 'cottage', name: { cs: 'Babiččina chaloupka', en: "Grandmother's Cottage" }, chapter: 1, priority: 'P0', implemented: true,
    visit: 'From the deep woods, only for someone who knows the way (Little Red does; the Wolf learns it; others learn it from what they are told).',
    interactions: 'A beast invited in by someone who trusts it is tamed; a hunter faces beasts; otherwise the beast swallows a visitor — or Grandmother.',
    composition: 'interior of a small timber cottage at night: a curtained box bed with a patchwork quilt, a stone hearth, a table with bread',
    front: 'dried herbs top-left, a chair back bottom-right', light: 'amber firelight from the left, moonlight from a window on the right', actorZone: ZONE_GROUND,
  },
  {
    id: 'wolf_den', name: { cs: 'Vlčí doupě', en: "Wolves' Den" }, chapter: 1, priority: 'P0', implemented: false,
    visit: 'Deep in the woods; only a tracker (the Hunter) finds it. Fenrir lives here (Tale III).',
    interactions: 'Beasts at home do not run: they swallow anyone who comes without a hunter; a hunter faces them here; a tamed beast welcomes guests.',
    composition: 'a rocky den under the roots of a fallen giant tree: bones, a bed of leaves, a cave mouth, wolf tracks in the mud',
    front: 'a gnarled root arch across the top and a rock bottom-right', light: 'dim green light from above, a cold glow from the cave', actorZone: ZONE_GROUND,
  },
];

/** Later cycles (designed, not implemented): GRIMOIRE_CAMPAIGN_DESIGN.md §4. Existing scenes are reused where they fit. */
const later = (id: string, cs: string, en: string, chapter: number, visit: string, composition: string, implemented: boolean, priority: 'P1' | 'P2' = 'P1'): LocationSpec => ({
  id, name: { cs, en }, chapter, priority, visit, interactions: implemented ? 'Existing rule handler (Classic Tales); campaign variants decided when the cycle is implemented.' : 'To be designed with the cycle.',
  composition, front: 'one framing element in a bottom corner and one hanging into a top corner, matching the place', light: 'one warm key light from the upper left, violet shadows', actorZone: ZONE_GROUND, implemented,
});
export const LATER_LOCATIONS: LocationSpec[] = [
  later('throne_room', 'Trůnní sál', 'Throne Room', 2, 'Court tales of the Crown cycle.', 'majestic throne, marble columns, red carpet, banners', true),
  later('royal_hall', 'Královská síň', 'Royal Hall', 2, 'Court gatherings, whispers at court.', 'bright hall with tapestries and long tables', true),
  later('secret_chamber', 'Tajná komnata', 'Secret Chamber', 2, 'Conspiracies of the usurper.', 'hidden room behind a tapestry, candles, maps', true),
  later('royal_crypt', 'Královská krypta', 'Royal Crypt', 2, 'The heir learns the truth about the old king.', 'vaulted crypt with stone effigies of kings', false),
  later('magic_mirror', 'Kouzelné zrcadlo', 'Magic Mirror', 3, 'Identity and truth in the Mirror cycle.', 'tall enchanted mirror in a dark room', true),
  later('hall_of_illusions', 'Síň iluzí', 'Hall of Illusions', 3, 'Identity swaps.', 'endless mirrored hall', true),
  later('thorn_maze', 'Trnové bludiště', 'Thorn Maze', 4, 'Love and jealousy in the Rose cycle.', 'hedge maze of black roses at night', false),
  later('garden', 'Zahrada', 'Garden', 4, 'Courtship scenes.', 'romantic castle garden', true),
  later('spindle_tower', 'Věž s vřetenem', 'Spindle Tower', 5, 'The Curse cycle.', 'tower room with a spinning wheel', false),
  later('witch_hut', 'Chýše čarodějnice', "Witch's Hut", 5, 'Bargains and curses.', 'cluttered hut with potions', true),
  later('cemetery', 'Hřbitov', 'Cemetery', 6, 'The Death cycle.', 'foggy graveyard', true),
  later('river_lethe', 'Řeka zapomnění', 'River of Forgetting', 6, 'The Ferryman.', 'black still river with a ferry jetty', false),
  later('hell', 'Peklo', 'Hell', 7, 'The Devil cycle.', 'gothic infernal hall', true),
  later('devil_contract', 'Ďáblova smlouva', "Devil's Contract", 7, 'Pacts.', 'dark study with a burning contract', true),
  later('time_portal', 'Brána času', 'Time Portal', 8, 'The Time cycle.', 'swirling portal in a clockwork room', true),
  later('archive', 'Archiv', 'The Archive', 9, 'The Forgetting cycle.', 'endless shelves of identical bound tales', false),
  later('blank_page', 'Prázdná stránka', 'The Blank Page', 9, 'Where the forgotten end up.', 'a landscape drawn only in faint pencil', false),
  later('page_margin', 'Okraj stránky', 'The Margin', 10, 'The Narrator cycle.', 'the margin of a giant open book', false),
  later('scriptorium', 'Skriptorium', 'Scriptorium', 10, 'The Narrator\'s room inside the book.', 'a writing desk, quills, the Grimoire on a lectern', false),
  later('trial_hall', 'Soud postav', 'Trial of Characters', 10, 'The final judgement.', 'a court made of book pages', false),
];

const knowsWay = { kind: 'knowsWay' as const };
const guide = { kind: 'guide' as const };
const tracker = { kind: 'tracker' as const };

/**
 * The Wolf cycle's map. One panel = one step along a path. An edge with a need that no one in the
 * panel meets sends the group to `otherwise` (or keeps them where they are).
 */
export const WOLF_MAP: StoryMap = {
  start: 'village',
  nodes: ['village', 'tavern', 'forest_edge', 'deep_woods', 'thicket', 'cottage', 'wolf_den'],
  edges: [
    { a: 'village', b: 'tavern' },
    { a: 'village', b: 'forest_edge' },
    { a: 'forest_edge', b: 'deep_woods' },
    { a: 'deep_woods', b: 'cottage', needs: knowsWay, otherwise: 'thicket' },
    { a: 'cottage', b: 'deep_woods' },
    { a: 'deep_woods', b: 'thicket' },
    { a: 'thicket', b: 'deep_woods', needs: guide },
    { a: 'deep_woods', b: 'wolf_den', needs: tracker },
    { a: 'wolf_den', b: 'deep_woods' },
  ],
  /** Fleeing: from a dangerous place to the cottage if you know the way, otherwise deeper into the thicket. */
  flee: [
    { from: ['deep_woods', 'wolf_den', 'thicket'], to: 'cottage', needs: knowsWay, otherwise: 'thicket' },
    { from: ['forest_edge', 'village', 'tavern'], to: 'village' },
    { from: ['cottage'], to: 'deep_woods' },
  ],
};
