/**
 * Dev-only pivot calibration (?dev → Pivots). Shows an imported raster rig in
 * every pose and emotion next to the vector puppet, with pivot markers, and
 * lets the artist nudge the head and each part. Edits preview live everywhere
 * in the game and can be copied/downloaded as the calibration block of rig.json
 * (re-running the importer keeps it).
 */
import { useMemo, useState } from 'react';
import type { Emotion } from '../../engine/types';
import { POSES } from '../../art/puppet/Puppet';
import { Puppet } from '../../art/puppet/Puppet';
import { hasPuppet } from '../../art/puppet/styles';
import { RasterPuppet } from '../../art/raster/RasterPuppet';
import { IMPORTED_RIGS, useRigEdits, type RigCalibration } from '../../art/raster/rig';
import { FACE_CELLS } from '../../art/production';
import type { Pose } from '../../story/staging';
import { useApp } from '../../store/appStore';
import { Icon } from '../components/Icon';
import { useT } from '../hooks/useT';

const Num = ({ label, value, step = 1, onChange }: { label: string; value: number; step?: number; onChange: (v: number) => void }) => (
  <label className="pv-num">
    <span>{label}</span>
    <input type="number" step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
  </label>
);

export function Pivots() {
  const t = useT();
  const go = useApp((s) => s.go);
  const ids = Object.keys(IMPORTED_RIGS);
  const [id, setId] = useState(ids[0] ?? '');
  const [pose, setPose] = useState<Pose>('stand');
  const [emotion, setEmotion] = useState<Emotion>('neutral');
  const [part, setPart] = useState('torso');
  const edits = useRigEdits((s) => s.edits);
  const setEdit = useRigEdits((s) => s.set);
  const rig = IMPORTED_RIGS[id];
  const cal: RigCalibration | undefined = rig && (edits[id] ?? rig.calibration);
  const update = (f: (c: RigCalibration) => RigCalibration) => cal && setEdit(id, f(structuredClone(cal)));
  const json = useMemo(() => (rig && cal ? JSON.stringify({ ...rig, calibration: cal }, null, 2) : ''), [rig, cal]);

  return (
    <div className="screen pivots">
      <header className="screen-head">
        <button className="icon-btn" onClick={() => go({ name: 'menu' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <h2>{t('pivots.title')}</h2>
      </header>
      {!rig || !cal ? (
        <p className="pv-empty">{t('pivots.none')}</p>
      ) : (
        <div className="pv-layout">
          <div className="pv-stage">
            <div className="pv-figure">
              <RasterPuppet rig={{ ...rig, calibration: cal }} pose={pose} emotion={emotion} height={420} showPivots />
            </div>
            {hasPuppet(id) && (
              <div className="pv-figure ref">
                <Puppet id={id} pose={pose} emotion={emotion} height={420} />
              </div>
            )}
          </div>
          <div className="pv-controls">
            <label className="pv-num">
              <span>{t('pivots.character')}</span>
              <select value={id} onChange={(e) => setId(e.target.value)}>
                {ids.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="pv-num">
              <span>{t('pivots.pose')}</span>
              <select value={pose} onChange={(e) => setPose(e.target.value as Pose)}>
                {Object.keys(POSES).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="pv-num">
              <span>{t('pivots.emotion')}</span>
              <select value={emotion} onChange={(e) => setEmotion(e.target.value as Emotion)}>
                {FACE_CELLS.filter((x) => x !== 'blink').map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <Num label={t('pivots.scale')} step={0.01} value={cal.scale} onChange={(v) => update((c) => ({ ...c, scale: v }))} />
            <fieldset>
              <legend>{t('pivots.head')}</legend>
              <Num label="scale" step={0.01} value={cal.head.scale} onChange={(v) => update((c) => ({ ...c, head: { ...c.head, scale: v } }))} />
              <Num label="dx" value={cal.head.dx} onChange={(v) => update((c) => ({ ...c, head: { ...c.head, dx: v } }))} />
              <Num label="dy" value={cal.head.dy} onChange={(v) => update((c) => ({ ...c, head: { ...c.head, dy: v } }))} />
            </fieldset>
            <fieldset>
              <legend>
                {t('pivots.part')}{' '}
                <select value={part} onChange={(e) => setPart(e.target.value)}>
                  {Object.keys(rig.parts).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </legend>
              {(['dx', 'dy', 'scale', 'rot'] as const).map((k) => (
                <Num
                  key={k}
                  label={k}
                  step={k === 'scale' ? 0.01 : 1}
                  value={cal.parts[part]?.[k] ?? (k === 'scale' ? 1 : 0)}
                  onChange={(v) => update((c) => ({ ...c, parts: { ...c.parts, [part]: { ...c.parts[part], [k]: v } } }))}
                />
              ))}
            </fieldset>
            <div className="pv-actions">
              <button className="btn secondary" onClick={() => void navigator.clipboard?.writeText(json)}>
                {t('pivots.copy')}
              </button>
              <a className="btn secondary" download={`${id}_rig.json`} href={`data:application/json;charset=utf-8,${encodeURIComponent(json)}`}>
                {t('pivots.download')}
              </a>
            </div>
            <p className="pv-note">{t('pivots.note')}</p>
          </div>
        </div>
      )}
    </div>
  );
}
