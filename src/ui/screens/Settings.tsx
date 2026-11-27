import { useState } from 'react';
import { clearPlaytest, exportPlaytest, loadPlaytest } from '../../game/playtest';
import { exportSaveFile, importSaveFile } from '../../persistence/progress';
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
  const [note, setNote] = useState<string | null>(null);
  const slider = (k: 'musicVolume' | 'sfxVolume', label: string, disabled: boolean) => (
    <div className="setting-row">
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(settings[k] * 100)}
        disabled={disabled}
        aria-label={label}
        onChange={(e) => set(k, Number(e.target.value) / 100)}
      />
    </div>
  );
  const toggle = (k: 'sound' | 'music' | 'haptics' | 'reducedMotion' | 'playtest', label: string) => (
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
        {slider('sfxVolume', t('settings.sfx_volume'), !settings.sound)}
        {toggle('music', t('settings.music'))}
        {slider('musicVolume', t('settings.music_volume'), !settings.sound || !settings.music)}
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
          <span>{t('settings.backup')}</span>
          <span className="seg">
            <button
              onClick={() => {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([exportSaveFile(useApp.getState().save)], { type: 'application/json' }));
                a.download = 'twisted-tales-save.json';
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
              }}
            >
              {t('settings.backup_export')}
            </button>
            <label className="file-btn">
              {t('settings.backup_import')}
              <input
                type="file"
                accept="application/json,.json"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const s = importSaveFile(await f.text(), settings.lang);
                  if (s) useApp.getState().replaceSave(s);
                  setNote(s ? t('settings.backup_ok') : t('settings.backup_bad'));
                  e.target.value = '';
                }}
              />
            </label>
          </span>
        </div>
        {note && <p className="setting-note" role="status">{note}</p>}
        {toggle('playtest', t('settings.playtest'))}
        <p className="setting-note">{t('settings.playtest_note')}</p>
        <div className="setting-row">
          <span>{t('settings.playtest_data')}</span>
          <span className="seg">
            <button
              onClick={async () => {
                const json = JSON.stringify(exportPlaytest(await loadPlaytest()), null, 2);
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
                a.download = 'twisted-tales-playtest.json';
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
              }}
            >
              {t('settings.playtest_export')}
            </button>
            <button onClick={() => void clearPlaytest()}>{t('settings.playtest_clear')}</button>
          </span>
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
