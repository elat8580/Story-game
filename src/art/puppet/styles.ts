/**
 * Design sheets for rigged characters (interim vector art, see docs/graphics/ART_BIBLE.md).
 * Each style is a hand-tuned design, not a recolour: proportions, face shape,
 * hair construction, garment cut and details differ per character.
 */
export type HairStyle = 'wavy_short' | 'slick_peak' | 'copper_waves' | 'high_bun';
export type Garment = 'tailcoat' | 'frock_coat' | 'flower_gown' | 'scholar_gown';

export interface PuppetStyle {
  id: string;
  /** Overall height factor (1 = 5.2 heads at panel scale). */
  height: number;
  /** Half shoulder width. */
  shoulders: number;
  /** Half waist width. */
  waist: number;
  jaw: 'soft' | 'square' | 'sharp' | 'delicate';
  nose: 'straight' | 'button' | 'aquiline' | 'fine';
  feminine: boolean;
  skin: { base: string; light: string; shade: string; blush: string };
  eyes: string;
  lips: string;
  hair: { style: HairStyle; base: string; light: string; shade: string };
  garment: Garment;
  cloth: { base: string; light: string; shade: string; trim: string; under: string; underShade: string };
  legs: { base: string; shade: string; boots: string };
  /** Default posture: chin up (proud) or slightly forward (warm). */
  bearing: number;
}

export const PUPPET_STYLES: Record<string, PuppetStyle> = {
  adrian: {
    id: 'adrian',
    height: 1,
    shoulders: 29,
    waist: 20,
    jaw: 'soft',
    nose: 'straight',
    feminine: false,
    skin: { base: '#eac3a0', light: '#f7dcc4', shade: '#c9946f', blush: '#e48f84' },
    eyes: '#3e6fa3',
    lips: '#b86b62',
    hair: { style: 'wavy_short', base: '#6b4126', light: '#a26a3f', shade: '#3e2414' },
    garment: 'tailcoat',
    cloth: { base: '#2f5aa6', light: '#5a86cf', shade: '#1b3466', trim: '#e2b64e', under: '#f3ead8', underShade: '#cbbd9f' },
    legs: { base: '#e9dcc0', shade: '#bba98a', boots: '#3a2416' },
    bearing: 0,
  },
  victor: {
    id: 'victor',
    height: 1.06,
    shoulders: 27,
    waist: 17,
    jaw: 'sharp',
    nose: 'aquiline',
    feminine: false,
    skin: { base: '#e6c3a8', light: '#f4dccb', shade: '#bf9479', blush: '#c98a7f' },
    eyes: '#4b3a2e',
    lips: '#9e5f58',
    hair: { style: 'slick_peak', base: '#1d1715', light: '#4a3c36', shade: '#0c0908' },
    garment: 'frock_coat',
    cloth: { base: '#6a1a2c', light: '#9a3348', shade: '#3c0c18', trim: '#c9a227', under: '#efe6da', underShade: '#c4b6a2' },
    legs: { base: '#1f1a1d', shade: '#0e0b0d', boots: '#0f0c0c' },
    bearing: -5,
  },
  rose: {
    id: 'rose',
    height: 0.93,
    shoulders: 22,
    waist: 15,
    jaw: 'delicate',
    nose: 'button',
    feminine: true,
    skin: { base: '#f2d1b8', light: '#fde8d6', shade: '#d4a688', blush: '#f08f8f' },
    eyes: '#3f7a4f',
    lips: '#cc5a63',
    hair: { style: 'copper_waves', base: '#c0602a', light: '#e88f4e', shade: '#8a3d17' },
    garment: 'flower_gown',
    cloth: { base: '#e07a92', light: '#f6a8b8', shade: '#a8455e', trim: '#fff1e6', under: '#f8e2d6', underShade: '#e2bba8' },
    legs: { base: '#f2d1b8', shade: '#d4a688', boots: '#a8455e' },
    bearing: 3,
  },
  eleanor: {
    id: 'eleanor',
    height: 0.99,
    shoulders: 23,
    waist: 15,
    jaw: 'square',
    nose: 'fine',
    feminine: true,
    skin: { base: '#eccab0', light: '#f8e1cf', shade: '#c99f82', blush: '#d9868a' },
    eyes: '#5a4632',
    lips: '#a85a5c',
    hair: { style: 'high_bun', base: '#2a1c16', light: '#55392b', shade: '#120b08' },
    garment: 'scholar_gown',
    cloth: { base: '#1e6b52', light: '#3c9478', shade: '#0f3d2e', trim: '#efe3c8', under: '#f4ecdc', underShade: '#cdbf9f' },
    legs: { base: '#eccab0', shade: '#c99f82', boots: '#0f3d2e' },
    bearing: -2,
  },
};

export const hasPuppet = (id: string) => id in PUPPET_STYLES;
