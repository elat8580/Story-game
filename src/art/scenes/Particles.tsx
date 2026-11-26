import { memo } from 'react';
import type { SceneMood } from '../../story/visualState';

/** Deterministic CSS particles (no JS per frame). Count is reduced by the "low" quality setting via CSS. */
const KIND: Partial<Record<SceneMood | 'none', string>> = {
  celebration: 'petal',
  romance: 'petal',
  storm: 'rain',
  danger: 'ember',
  peace: 'mote',
  none: 'mote',
  gossip: 'mote',
  ruined: 'ash',
};

export const Particles = memo(function Particles({ mood }: { mood: SceneMood | 'none' }) {
  const kind = KIND[mood] ?? 'mote';
  const n = kind === 'rain' ? 22 : kind === 'mote' ? 8 : 14;
  return (
    <div className={`particles p-${kind}`} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37 + 11) % 100}%`,
            animationDelay: `${((i * 53) % 40) / 10}s`,
            animationDuration: `${(kind === 'rain' ? 0.7 : 5) + ((i * 17) % 30) / 10}s`,
            ['--drift' as string]: `${((i * 29) % 40) - 20}px`,
          }}
          className={i % 3 === 0 ? 'alt' : undefined}
        />
      ))}
    </div>
  );
});
