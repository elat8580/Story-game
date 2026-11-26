import { useState } from 'react';
import { LANGS } from '../../i18n';
import { useApp } from '../../store/appStore';
import { Icon } from '../components/Icon';
import { Frame } from '../components/Ornament';
import { useT } from '../hooks/useT';

export function Settings() {
  const t = useT();
  const go = useApp((s) => s.go);
  const settings = useApp((s) => s.save.settings);
  const set = useApp((s) => s.setSetting);
  const resetProgress = useApp((s) => s.resetProgress);
  const [confirm, setConfirm] = useState(false);
  const toggle = (k: 'sound' | 'haptics' | 'reducedMotion', label: string) => (
    <div className="setting-row">
      <span>{label}</span>
      <button className={`switch ${settings[k] ? 'on' : ''}`} role="switch" aria-checked={settings[k]} onClick={() => set(k, !settings[k])}>
        {settings[k] ? t('settings.on') : t('settings.off')}
      </button>
    </div>
  );
  return (
    <div className="screen settings">
      <header className="screen-head">
        <button className="icon-btn" onClick={() => go({ name: 'menu' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <h2>{t('settings.title')}</h2>
      </header>
      <Frame className="settings-card">
        <div className="setting-row">
          <span>{t('settings.language')}</span>
          <div className="seg">
            {LANGS.map((l) => (
              <button key={l} className={settings.lang === l ? 'on' : ''} aria-pressed={settings.lang === l} onClick={() => set('lang', l)}>
                {t(`lang.${l}`)}
              </button>
            ))}
          </div>
        </div>
        {toggle('sound', t('settings.sound'))}
        {toggle('haptics', t('settings.haptics'))}
        {toggle('reducedMotion', t('settings.motion'))}
        <div className="setting-row">
          <span>{t('settings.quality')}</span>
          <div className="seg">
            {(['high', 'low'] as const).map((q) => (
              <button key={q} className={settings.quality === q ? 'on' : ''} aria-pressed={settings.quality === q} onClick={() => set('quality', q)}>
                {t(`settings.quality_${q}`)}
              </button>
            ))}
          </div>
        </div>
        <div className="setting-row">
          <span>{confirm ? t('settings.reset_confirm') : t('settings.reset_progress')}</span>
          <button
            className="btn danger"
            onClick={() => {
              if (confirm) {
                resetProgress();
                setConfirm(false);
              } else setConfirm(true);
            }}
          >
            {confirm ? t('settings.on') : t('settings.reset_progress')}
          </button>
        </div>
      </Frame>
    </div>
  );
}
