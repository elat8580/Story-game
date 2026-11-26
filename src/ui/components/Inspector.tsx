import { useState } from 'react';
import type { LevelDef, SimulationResult } from '../../engine/types';
import { useT } from '../hooks/useT';
import { Icon } from './Icon';

/** Developer-only view (?dev): world state after each panel and the event history. */
export function Inspector({ sim, level, onClose, inline }: { sim: SimulationResult; level: LevelDef; onClose?: () => void; inline?: boolean }) {
  const t = useT();
  const [panel, setPanel] = useState(Math.max(0, sim.lastPanel));
  const w = sim.snapshots[panel] ?? sim.initial;
  return (
    <div className={`inspector ${inline ? 'inline' : ''}`} role={inline ? 'region' : 'dialog'} aria-label={t('game.inspector')}>
      <div className="inspector-head">
        <strong>{t('dev.state_after', { n: panel + 1 })}</strong>
        <div>
          {sim.snapshots.map((_, i) => (
            <button key={i} className={i === panel ? 'on' : ''} onClick={() => setPanel(i)}>
              {i + 1}
            </button>
          ))}
        </div>
        {onClose && (
          <button className="icon-btn" onClick={onClose} aria-label={t('common.close')}>
            <Icon name="close" size={18} />
          </button>
        )}
      </div>
      <table>
        <thead>
          <tr>
            <th />
            <th>emo</th>
            {level.cast.map((c) => (
              <th key={c}>{c.slice(0, 4)}</th>
            ))}
            <th>{t('dev.knows')}</th>
          </tr>
        </thead>
        <tbody>
          {level.cast.map((a) => (
            <tr key={a}>
              <th>{a}</th>
              <td>{w.chars[a].emotion}</td>
              {level.cast.map((b) => {
                const r = w.chars[a].rel[b];
                return <td key={b}>{a === b ? '—' : r ? `${r.aff}/${r.trust}${r.jeal ? `/j${r.jeal}` : ''}${r.love ? '♥' : ''}` : '·'}</td>;
              })}
              <td>
                {w.chars[a].knows.length} {t('dev.facts')}
                {w.chars[a].flags.length ? ` [${w.chars[a].flags.join(',')}]` : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        romance: {Object.values(w.romances).map((r) => `${r.a}+${r.b}:${r.status}`).join(' ; ') || '—'}
        <br />
        friends: {Object.values(w.friendships).map((r) => `${r.a}+${r.b}:${r.status}`).join(' ; ') || '—'}
        <br />
        promises: {w.promises.map((p) => `${p.from}>${p.to}${p.broken ? ' ✗' : ''}`).join(' ; ') || '—'}
      </p>
      <strong>{t('dev.events')}</strong>
      <ol className="event-log">
        {w.events.map((e) => (
          <li key={e.id} className={e.quiet ? 'quiet' : ''}>
            [{e.id}] {e.type} {e.actor}
            {e.target ? ` → ${e.target}` : ''}
            {e.other ? ` (${e.other})` : ''} {e.data ? JSON.stringify(e.data) : ''}
          </li>
        ))}
      </ol>
    </div>
  );
}
