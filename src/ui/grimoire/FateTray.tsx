import { useMemo } from 'react';
import { isMemorable, rumourOf, whisperOf } from '../../engine/fate/tokens';
import type { LevelDef, SimulationResult, StoryEvent } from '../../engine/types';
import { useDragSource } from '../hooks/useDrag';
import { useName, useT } from '../hooks/useT';
import { tokenLabel } from './labels';

/** Deeds worth retelling come first in the tray. */
const DEEDS = ['asked_the_way', 'shared_bread', 'devoured', 'devoured_grandma', 'cut_free', 'freed_grandma', 'slew', 'became_the_beast', 'drove_off', 'spared', 'banished', 'visited_grandma'];
/** Reactions to other facts are not worth a card of their own. */
const NOT_CARDS = new Set(['believed_lie', 'chatted', 'toasted', 'brawl', 'walked_together', 'became_friends', 'found_grandma_gone']);

function Card({ id, kind, selected, onSelect, events }: { id: string; kind: 'whisper' | 'rumour'; selected: boolean; onSelect: (id: string) => void; events: StoryEvent[] }) {
  const t = useT();
  const name = useName();
  const drag = useDragSource({ kind: 'piece', id }, () => onSelect(id));
  const label = tokenLabel(id, t, name, events);
  return (
    <div data-token={id} className={`fate-card ${kind} ${selected ? 'selected' : ''}`} role="button" tabIndex={0} aria-pressed={selected} title={label} {...drag}>
      <span className="fate-card-kind">{t(`grimoire.card.${kind}`)}</span>
      <span className="fate-card-text">{label}</span>
    </div>
  );
}

/**
 * Ink, Whispers and Rumours. Whisper cards are born from the player's own story
 * (and from Echoes of earlier tales); Rumours are offered by the tale and cost ink.
 */
export function FateTray({ level, sim, selected, onSelect }: { level: LevelDef; sim: SimulationResult; selected: string | null; onSelect: (id: string | null) => void }) {
  const t = useT();
  const whispers = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    const ranked = [...sim.final.events].reverse().sort((a, b) => (DEEDS.includes(a.type) ? 0 : 1) - (DEEDS.includes(b.type) ? 0 : 1));
    for (const e of ranked) {
      if (!isMemorable(e) || NOT_CARDS.has(e.type)) continue;
      const k = whisperOf(e);
      if (!seen.has(k)) {
        seen.add(k);
        out.push(k);
      }
    }
    return out.slice(0, 12);
  }, [sim]);
  const rumours = (level.rumours ?? []).map(rumourOf);
  const total = level.ink ?? 0;
  const spent = sim.ink?.spent ?? 0;
  return (
    <section className="fate-tray" aria-label={t('grimoire.tray')}>
      {total > 0 && (
        <div className="ink" aria-label={t('grimoire.ink_left', { n: total - spent, total })}>
          <span className="ink-label">{t('grimoire.ink')}</span>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`ink-drop ${i < total - spent ? 'full' : 'spent'}`} aria-hidden>
              ●
            </span>
          ))}
        </div>
      )}
      <div className="fate-cards">
        {whispers.length === 0 && rumours.length === 0 && <p className="fate-empty">{t('grimoire.no_whispers')}</p>}
        {whispers.map((id) => (
          <Card key={id} id={id} kind="whisper" selected={selected === id} onSelect={(x) => onSelect(x)} events={sim.final.events} />
        ))}
        {rumours.map((id) => (
          <Card key={id} id={id} kind="rumour" selected={selected === id} onSelect={(x) => onSelect(x)} events={sim.final.events} />
        ))}
      </div>
    </section>
  );
}
