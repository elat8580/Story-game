import type { CharacterDef } from '../engine/types';

/**
 * The full roster of 30 characters. Traits, rank and love style drive the
 * engine; the portrait spec drives the vector renderer. Names, descriptions
 * and motivations live in the locale files (char.<id>.name / .desc).
 *
 * Silhouette rule: every character differs from the others in at least two
 * of headwear / build / outfit / main colour so they read at thumbnail size.
 */
const C = (d: CharacterDef) => d;

export const CHARACTERS: CharacterDef[] = [
  C({
    id: 'adrian', traits: ['romantic', 'brave'], role: 'commoner', species: 'human', loveStyle: 'instant', motivation: 'true_love',
    portrait: { skin: '#f1c9a5', hair: { style: 'wild', color: '#6b3a1e' }, outfit: { style: 'tunic', color: '#3f6fb5', accent: '#e8c15a' }, headwear: 'none', accessory: 'none', build: 'regular' },
  }),
  C({
    id: 'eleanor', traits: ['independent', 'wise', 'curious', 'honest'], role: 'commoner', species: 'human', loveStyle: 'slow', motivation: 'knowledge',
    portrait: { skin: '#f3d2b8', hair: { style: 'bun', color: '#2a1d18' }, outfit: { style: 'dress', color: '#2f7a6d', accent: '#f0e6cf' }, headwear: 'none', accessory: 'glasses', build: 'slim' },
  }),
  C({
    id: 'victor', traits: ['ambitious', 'proud', 'jealous'], role: 'noble', species: 'human', loveStyle: 'status', motivation: 'power',
    portrait: { skin: '#eccab0', hair: { style: 'slick', color: '#16120f' }, outfit: { style: 'suit', color: '#5a1f3a', accent: '#d4af37' }, headwear: 'tophat', accessory: 'monocle', build: 'tall' },
  }),
  C({
    id: 'rose', traits: ['kind', 'romantic', 'honest'], role: 'peasant', species: 'human', loveStyle: 'instant', motivation: 'family',
    portrait: { skin: '#f6d5bd', hair: { style: 'braid', color: '#c0662b' }, outfit: { style: 'dress', color: '#c8455a', accent: '#fff4e0' }, headwear: 'flower', accessory: 'none', build: 'small' },
  }),
  C({
    id: 'aldric', traits: ['proud', 'honest'], role: 'monarch', species: 'human', loveStyle: 'status', motivation: 'legacy',
    portrait: { skin: '#e6bf9c', hair: { style: 'curly', color: '#d9d4c7' }, outfit: { style: 'robe', color: '#8a1c1c', accent: '#f2d16b' }, headwear: 'crown', accessory: 'cape', build: 'broad' },
  }),
  C({
    id: 'isadora', traits: ['manipulative', 'ambitious', 'deceitful'], role: 'monarch', species: 'human', loveStyle: 'status', motivation: 'power',
    portrait: { skin: '#efd6c6', hair: { style: 'long', color: '#1b1324' }, outfit: { style: 'gown', color: '#3b1e5a', accent: '#c9a227' }, headwear: 'tiara', accessory: 'none', build: 'tall' },
  }),
  C({
    id: 'lucian', traits: ['naive', 'romantic'], role: 'royal', species: 'human', loveStyle: 'instant', motivation: 'approval',
    portrait: { skin: '#f6dcc4', hair: { style: 'curly', color: '#e3b649' }, outfit: { style: 'tunic', color: '#e8e1f5', accent: '#5f7fd1' }, headwear: 'crown', accessory: 'none', build: 'slim' },
  }),
  C({
    id: 'aurora', traits: ['brave', 'independent'], role: 'royal', species: 'human', loveStyle: 'slow', motivation: 'freedom',
    portrait: { skin: '#d9a57f', hair: { style: 'long', color: '#f0c75e' }, outfit: { style: 'gown', color: '#2e8b57', accent: '#f6e27a' }, headwear: 'tiara', accessory: 'sword', build: 'regular' },
  }),
  C({
    id: 'roland', traits: ['brave', 'loyal', 'honest', 'proud'], role: 'knight', species: 'human', loveStyle: 'slow', motivation: 'duty',
    portrait: { skin: '#d8ae8a', hair: { style: 'short', color: '#8a5a2b' }, outfit: { style: 'armor', color: '#9aa4b1', accent: '#2c4f9e' }, headwear: 'helmet', accessory: 'sword', build: 'broad' },
  }),
  C({
    id: 'cedric', traits: ['cowardly', 'romantic'], role: 'knight', species: 'human', loveStyle: 'instant', motivation: 'safety',
    portrait: { skin: '#f0cfb2', hair: { style: 'curly', color: '#b5652d' }, outfit: { style: 'armor', color: '#b9a78a', accent: '#7a9a3a' }, headwear: 'none', accessory: 'none', build: 'small' },
  }),
  C({
    id: 'morgana', traits: ['magical', 'vengeful', 'proud'], role: 'outcast', species: 'human', loveStyle: 'never', motivation: 'revenge',
    portrait: { skin: '#d9e0c8', hair: { style: 'long', color: '#0f0f14' }, outfit: { style: 'robe', color: '#1f2a1c', accent: '#7fd36b' }, headwear: 'witchhat', accessory: 'staff', build: 'tall', eyes: '#7fd36b' },
  }),
  C({
    id: 'elara', traits: ['magical', 'curious', 'clumsy', 'kind'], role: 'commoner', species: 'human', loveStyle: 'instant', motivation: 'knowledge',
    portrait: { skin: '#f4d9c4', hair: { style: 'wild', color: '#8e5cc9' }, outfit: { style: 'robe', color: '#4d6fcf', accent: '#ffd76a' }, headwear: 'witchhat', accessory: 'book', build: 'small' },
  }),
  C({
    id: 'grim', traits: ['immortal', 'wise'], role: 'cosmic', species: 'death', loveStyle: 'never', motivation: 'balance',
    portrait: { skin: '#e9e4d8', hair: { style: 'bald', color: '#000' }, outfit: { style: 'cloak', color: '#141418', accent: '#5b5b66' }, headwear: 'hood', accessory: 'scythe', build: 'tall', head: 'skull', eyes: '#9be7ff' },
  }),
  C({
    id: 'lucifer', traits: ['manipulative', 'charming', 'immortal'], role: 'cosmic', species: 'demon', loveStyle: 'never', motivation: 'souls',
    portrait: { skin: '#e0a089', hair: { style: 'slick', color: '#1a0a0a' }, outfit: { style: 'suit', color: '#7d0f14', accent: '#e2b33c' }, headwear: 'horns', accessory: 'tail', build: 'tall', eyes: '#ffcc33' },
  }),
  C({
    id: 'lilith', traits: ['deceitful', 'magical', 'charming'], role: 'cosmic', species: 'demon', loveStyle: 'never', motivation: 'chaos',
    portrait: { skin: '#c99ab5', hair: { style: 'long', color: '#5a0d2e' }, outfit: { style: 'gown', color: '#250b1d', accent: '#d94c7a' }, headwear: 'horns', accessory: 'wings', build: 'slim', eyes: '#ff5c8a' },
  }),
  C({
    id: 'dracula', traits: ['undead', 'lonely', 'romantic', 'proud'], role: 'noble', species: 'vampire', loveStyle: 'slow', motivation: 'companionship',
    portrait: { skin: '#dfe1ea', hair: { style: 'slick', color: '#0b0b10' }, outfit: { style: 'cloak', color: '#121218', accent: '#9e1020' }, headwear: 'none', accessory: 'fangs', build: 'tall', eyes: '#c4182b' },
  }),
  C({
    id: 'fenrir', traits: ['beastly', 'loyal', 'vengeful', 'brave'], role: 'creature', species: 'werewolf', loveStyle: 'slow', motivation: 'pack',
    portrait: { skin: '#7b6a5a', hair: { style: 'wild', color: '#4a3b2f' }, outfit: { style: 'rags', color: '#5b4a3a', accent: '#a38b6b' }, headwear: 'none', accessory: 'tail', build: 'broad', head: 'wolf', eyes: '#f2c14e' },
  }),
  C({
    id: 'ember', traits: ['beastly', 'greedy', 'proud'], role: 'creature', species: 'dragon', loveStyle: 'status', motivation: 'treasure',
    portrait: { skin: '#c4472c', hair: { style: 'bald', color: '#000' }, outfit: { style: 'rags', color: '#9c3220', accent: '#f2b33d' }, headwear: 'none', accessory: 'wings', build: 'broad', head: 'dragon', eyes: '#ffe066' },
  }),
  C({
    id: 'blake', traits: ['wise', 'curious', 'honest'], role: 'official', species: 'human', loveStyle: 'slow', motivation: 'truth', office: 'detective',
    portrait: { skin: '#e7c3a2', hair: { style: 'short', color: '#4b3a2a' }, outfit: { style: 'coat', color: '#8a6a3c', accent: '#3d2b1a' }, headwear: 'deerstalker', accessory: 'pipe', build: 'regular' },
  }),
  C({
    id: 'sebastian', traits: ['loyal', 'shy', 'kind'], role: 'servant', species: 'human', loveStyle: 'slow', motivation: 'duty',
    portrait: { skin: '#f1d0b5', hair: { style: 'slick', color: '#6d6d6d' }, outfit: { style: 'suit', color: '#22262e', accent: '#ffffff' }, headwear: 'none', accessory: 'tray', build: 'slim' },
  }),
  C({
    id: 'felix', traits: ['deceitful', 'greedy', 'charming'], role: 'outcast', species: 'human', loveStyle: 'instant', motivation: 'gold',
    portrait: { skin: '#e8bf98', hair: { style: 'wild', color: '#d4a12a' }, outfit: { style: 'coat', color: '#a7472a', accent: '#3a6b4a' }, headwear: 'cap', accessory: 'none', build: 'slim' },
  }),
  C({
    id: 'arthur', traits: ['proud', 'greedy'], role: 'official', species: 'human', loveStyle: 'status', motivation: 'gold', office: 'judge',
    portrait: { skin: '#eac7aa', hair: { style: 'curly', color: '#f2f2f2' }, outfit: { style: 'robe', color: '#15151b', accent: '#b02a2a' }, headwear: 'wig', accessory: 'gavel', build: 'broad' },
  }),
  C({
    id: 'oliver', traits: ['kind', 'shy', 'lonely'], role: 'peasant', species: 'human', loveStyle: 'instant', motivation: 'belonging',
    portrait: { skin: '#e9c09a', hair: { style: 'short', color: '#a8742f' }, outfit: { style: 'tunic', color: '#7a8c3c', accent: '#d9c79a' }, headwear: 'cap', accessory: 'none', build: 'regular' },
  }),
  C({
    id: 'alice', traits: ['brave', 'curious'], role: 'commoner', species: 'human', loveStyle: 'slow', motivation: 'adventure',
    portrait: { skin: '#f7dcc6', hair: { style: 'long', color: '#f2d27a' }, outfit: { style: 'dress', color: '#4f8fd8', accent: '#ffffff' }, headwear: 'none', accessory: 'none', build: 'small' },
  }),
  C({
    id: 'chronos', traits: ['wise', 'immortal'], role: 'cosmic', species: 'timekeeper', loveStyle: 'never', motivation: 'order',
    portrait: { skin: '#d6c3a5', hair: { style: 'long', color: '#ececec' }, outfit: { style: 'robe', color: '#2f4f6f', accent: '#e0b84c' }, headwear: 'none', accessory: 'hourglass', build: 'tall' },
  }),
  C({
    id: 'echo', traits: ['curious', 'independent'], role: 'outcast', species: 'human', loveStyle: 'slow', motivation: 'home',
    portrait: { skin: '#c7a891', hair: { style: 'short', color: '#47e0d0' }, outfit: { style: 'coat', color: '#3c2f6b', accent: '#47e0d0' }, headwear: 'none', accessory: 'none', build: 'slim', eyes: '#47e0d0' },
  }),
  C({
    id: 'phantom', traits: ['undead', 'lonely', 'vengeful'], role: 'outcast', species: 'ghost', loveStyle: 'slow', motivation: 'peace',
    portrait: { skin: '#cfe6ff', hair: { style: 'long', color: '#9fc3e8' }, outfit: { style: 'cloak', color: '#a9c8ea', accent: '#e8f3ff' }, headwear: 'none', accessory: 'none', build: 'regular', head: 'mask', translucent: true },
  }),
  C({
    id: 'gabriel', traits: ['kind', 'honest', 'immortal', 'holy'], role: 'cosmic', species: 'angel', loveStyle: 'slow', motivation: 'grace',
    portrait: { skin: '#f5e1cc', hair: { style: 'curly', color: '#f7e7a1' }, outfit: { style: 'robe', color: '#f4f1ea', accent: '#e0b84c' }, headwear: 'halo', accessory: 'wings', build: 'tall' },
  }),
  C({
    id: 'beast', traits: ['beastly', 'proud', 'lonely', 'brave'], role: 'noble', species: 'beast', loveStyle: 'slow', motivation: 'redemption',
    portrait: { skin: '#6e4b33', hair: { style: 'wild', color: '#3b2717' }, outfit: { style: 'coat', color: '#2b3f7a', accent: '#d4af37' }, headwear: 'horns', accessory: 'cape', build: 'broad', head: 'beast', eyes: '#f0c14b' },
  }),
  C({
    id: 'narrator', traits: ['wise', 'meta'], role: 'cosmic', species: 'meta', loveStyle: 'never', motivation: 'story',
    portrait: { skin: '#e8d6bd', hair: { style: 'short', color: '#2b2b2b' }, outfit: { style: 'coat', color: '#3a2c1f', accent: '#d4af37' }, headwear: 'none', accessory: 'quill', build: 'regular' },
  }),
];
