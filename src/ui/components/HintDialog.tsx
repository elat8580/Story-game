import type { Hint } from '../../engine/hints';
import { useName, useT } from '../hooks/useT';
import { Icon } from './Icon';

export function HintDialog({ hint, tier, onClose, onMore }: { hint: Hint; tier: number; onClose: () => void; onMore?: () => void }) {
  const t = useT();
  const name = useName();
  const text = hint.reveal
    ? t('hint.reveal', {
        panel: hint.reveal.panel + 1,
        scene: name(hint.reveal.scene),
        who: hint.reveal.slots.map(name).join(', '),
      })
    : t(hint.key);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal hint-modal" role="dialog" aria-modal="true" aria-label={t('hint.title')} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label={t('common.close')}>
          <Icon name="close" />
        </button>
        <div className="hint-tier">
          {[1, 2, 3].map((n) => (
            <span key={n} className={n <= tier ? 'on' : ''} />
          ))}
          <small>{t('hint.tier', { n: tier })}</small>
        </div>
        <p className="hint-text">{text}</p>
        <div className="modal-actions">
          {onMore && (
            <button className="btn secondary" onClick={onMore}>
              {t('hint.next')}
            </button>
          )}
          <button className="btn" onClick={onClose}>
            {t('common.continue')}
          </button>
        </div>
      </div>
    </div>
  );
}
