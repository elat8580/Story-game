import type { CharacterDef } from '../engine/types';

/**
 * Characters introduced by the Grimoire of Fate campaign (Wolf cycle). Kept apart from
 * the 30 classic characters so the Classic Tales roster stays exactly as it was.
 * Raster art briefs: src/art/production.ts (GRIMOIRE_CHARACTER_SPECS) and docs/graphics/ART_BIBLE.md.
 */
export const GRIMOIRE_CHARACTERS: CharacterDef[] = [
  {
    id: 'redhood', traits: ['naive', 'kind', 'curious'], role: 'peasant', species: 'human', loveStyle: 'slow', motivation: 'family',
    portrait: { skin: '#f6d5bf', hair: { style: 'braid', color: '#7a3b1c' }, outfit: { style: 'cloak', color: '#a3202c', accent: '#f1e4c8' }, headwear: 'hood', accessory: 'none', build: 'small' },
  },
  {
    id: 'wolf', traits: ['beastly', 'deceitful', 'charming', 'lonely'], role: 'creature', species: 'beast', loveStyle: 'never', motivation: 'hunger',
    portrait: { skin: '#5d5a57', hair: { style: 'wild', color: '#3a3836' }, outfit: { style: 'rags', color: '#4a4440', accent: '#c9b27a' }, headwear: 'none', accessory: 'tail', build: 'tall', head: 'wolf', eyes: '#e8c547' },
  },
  {
    id: 'hunter', traits: ['brave', 'vengeful', 'loyal'], role: 'commoner', species: 'human', loveStyle: 'slow', motivation: 'protect',
    portrait: { skin: '#d9a982', hair: { style: 'short', color: '#4b3a2a' }, outfit: { style: 'coat', color: '#4f5b34', accent: '#8a5a32' }, headwear: 'cap', accessory: 'none', build: 'broad' },
  },
];
