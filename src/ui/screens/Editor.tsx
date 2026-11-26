import { useEffect, useMemo, useState } from 'react';
import { CHARACTERS } from '../../data/characters';
import { SCENES, ITEMS, DB } from '../../data/world';
import { LEVELS, PANEL_RANGE, registerCustomLevel } from '../../data/levels';
import { isWin } from '../../engine/conditions';
import { simulate } from '../../engine/simulate';
import { validateLevel, type ValidationIssue } from '../../engine/validator';
import { exportLevel, parseLevel } from '../../engine/levelSchema';
import type { Board, Condition, LevelDef } from '../../engine/types';
import { effectiveLocales, translate, type Lang } from '../../i18n';
import { duplicateLevel, newLevel, nextId, TEMPLATES, toggle } from '../../editor/editorOps';
import { loadEditorLevels, saveEditorLevels } from '../../editor/storage';
import { addPiece, clearPanel, emptyBoard, fitBoard, removePiece, setScene } from '../../store/boardOps';
import { useApp } from '../../store/appStore';
import { useGame } from '../../store/gameStore';
import { visibleEvents } from '../../story/narrate';
import { Portrait } from '../art/Portrait';
import { Icon } from '../components/Icon';
import { Inspector } from '../components/Inspector';
import { PanelView } from '../components/PanelView';
import { useName, useT } from '../hooks/useT';

/**
 * Internal, non-public level editor (?dev). Creates/edits levels as data,
 * tests solutions against the real engine, shows state after each panel,
 * validates and exports/imports JSON.
 */
export function Editor() {
  const t = useT();
  const name = useName();
  const go = useApp((s) => s.go);
  const [custom, setCustom] = useState<LevelDef[]>([]);
  const [draft, setDraft] = useState<LevelDef | null>(null);
  const [winText, setWinText] = useState('');
  const [winError, setWinError] = useState<string | null>(null);
  const [bench, setBench] = useState<Board>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [issues, setIssues] = useState<ValidationIssue[] | null>(null);
  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>('en');

  useEffect(() => {
    void loadEditorLevels().then(setCustom);
  }, []);

  const open = (l: LevelDef) => {
    setDraft(structuredClone(l));
    setWinText(JSON.stringify(l.win, null, 2));
    setWinError(null);
    setBench(emptyBoard(l.panels));
    setIssues(null);
    setSelected(null);
  };

  const update = (patch: Partial<LevelDef>) => {
    if (!draft) return;
    const next = { ...draft, ...patch };
    setDraft(next);
    setIssues(null);
    if (patch.panels) setBench((b) => fitBoard(b, patch.panels!));
  };

  const onWinText = (txt: string) => {
    setWinText(txt);
    const r = parseLevel({ ...draft, win: safe(txt) });
    const condErr = r.errors.filter((e) => e.startsWith('win') || e.startsWith('JSON'));
    try {
      const c = JSON.parse(txt) as Condition;
      setWinError(condErr.length ? condErr.join('\n') : null);
      if (!condErr.length) update({ win: c });
    } catch (e) {
      setWinError((e as Error).message);
    }
  };

  const sim = useMemo(() => (draft ? safeSim(draft, bench) : null), [draft, bench]);
  const benchWins = !!(draft && sim && !winError && safeWin(draft, sim));

  const persist = async (list: LevelDef[]) => {
    setCustom(list);
    await saveEditorLevels(list);
  };

  const save = async () => {
    if (!draft) return;
    const parsed = parseLevel(JSON.parse(exportLevel(draft)));
    if (parsed.errors.length) {
      setMessage(parsed.errors.join('; '));
      return;
    }
    registerCustomLevel(draft);
    await persist([...custom.filter((l) => l.id !== draft.id), { ...draft, custom: true }]);
    setMessage(t('editor.saved'));
  };

  const runValidation = () => {
    if (!draft) return;
    registerCustomLevel(draft);
    setIssues(validateLevel(draft, DB, { locales: effectiveLocales(), panelRange: draft.mode === 'story' && !draft.custom ? PANEL_RANGE : undefined, checkPar: true }));
  };

  const playtest = async () => {
    if (!draft) return;
    await save();
    useGame.getState().load(draft.id);
    go({ name: 'game', levelId: draft.id });
  };

  const doImport = async (text: string) => {
    const r = parseLevel(text);
    if (!r.level) {
      setMessage(r.errors.join('\n'));
      return;
    }
    let lvl = { ...r.level, custom: true };
    if (LEVELS.some((l) => l.id === lvl.id) || custom.some((l) => l.id === lvl.id)) lvl = { ...lvl, id: nextId(allIds()) };
    await persist([...custom, lvl]);
    open(lvl);
    setMessage(t('editor.imported', { id: lvl.id }));
    setImportText('');
  };

  const download = () => {
    if (!draft) return;
    const blob = new Blob([exportLevel(draft)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${draft.id}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const allIds = () => [...LEVELS.map((l) => l.id), ...custom.map((l) => l.id)];

  const benchTapPanel = (i: number) => {
    if (!selected || !draft) return;
    if (DB.scenes[selected]) setBench((b) => setScene(b, i, selected));
    else setBench((b) => addPiece(b, i, selected, draft.slotsPerPanel).board);
  };

  if (!draft) {
    return (
      <div className="screen editor">
        <header className="screen-head">
          <button className="icon-btn" onClick={() => go({ name: 'menu' })} aria-label={t('common.back')}>
            <Icon name="back" />
          </button>
          <h2>{t('dev.editor')}</h2>
        </header>
        <section className="ed-card">
          <button className="btn" onClick={() => open(newLevel(nextId(allIds())))}>
            {t('editor.new')}
          </button>
          <h3>{t('editor.custom_levels')}</h3>
          {custom.length === 0 && <p className="muted">{t('editor.none')}</p>}
          <ul className="ed-list">
            {custom.map((l) => (
              <li key={l.id}>
                <button className="link" onClick={() => open(l)}>
                  {l.id} — {l.texts?.[lang]?.title ?? l.texts?.en?.title}
                </button>
                <button className="link danger" onClick={() => void persist(custom.filter((x) => x.id !== l.id))}>
                  {t('editor.delete')}
                </button>
              </li>
            ))}
          </ul>
          <h3>{t('editor.campaign_levels')}</h3>
          <ul className="ed-list">
            {LEVELS.map((l) => (
              <li key={l.id}>
                <span>
                  {l.id} — {t(`level.${l.id}.title`)}
                </span>
                <button className="link" onClick={() => open(duplicateLevel(l, nextId(allIds(), `${l.id}-COPY`), (lg, k) => translate(lg as Lang, k)))}>
                  {t('editor.duplicate')}
                </button>
              </li>
            ))}
          </ul>
          <h3>{t('editor.import')}</h3>
          <textarea className="ed-code" rows={5} value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="{ … }" />
          <div className="dev-row">
            <button className="btn secondary" disabled={!importText.trim()} onClick={() => void doImport(importText)}>
              {t('editor.import_paste')}
            </button>
            <label className="btn secondary">
              {t('editor.import_file')}
              <input type="file" accept="application/json,.json" hidden onChange={(e) => void e.target.files?.[0]?.text().then(doImport)} />
            </label>
          </div>
          {message && <pre className="ed-msg">{message}</pre>}
        </section>
      </div>
    );
  }

  const tx = draft.texts?.[lang] ?? { title: '', goal: '', hint1: '', hint2: '' };
  const setTx = (k: keyof typeof tx, v: string) => update({ texts: { ...draft.texts, [lang]: { ...tx, [k]: v } } });
  const num = (k: 'chapter' | 'index' | 'difficulty' | 'panels' | 'slotsPerPanel' | 'parPanels', min: number, max: number) => (
    <label className="ed-field">
      <span>{t(`editor.f.${k}`)}</span>
      <input type="number" min={min} max={max} value={draft[k]} onChange={(e) => update({ [k]: Math.max(min, Math.min(max, Number(e.target.value) || min)) } as Partial<LevelDef>)} />
    </label>
  );
  const pool = [...draft.scenes, ...draft.cast, ...draft.items];
  const results = (list: Board[]) => list.map((b) => safeWin(draft, safeSim(draft, b)));

  return (
    <div className="screen editor">
      <header className="screen-head">
        <button className="icon-btn" onClick={() => setDraft(null)} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <h2>
          {t('dev.editor')}: {draft.id}
        </h2>
      </header>

      <section className="ed-card">
        <h3>{t('editor.meta')}</h3>
        <div className="ed-grid">
          <label className="ed-field">
            <span>{t('editor.f.id')}</span>
            <input value={draft.id} onChange={(e) => update({ id: e.target.value.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24) })} />
          </label>
          <label className="ed-field">
            <span>{t('editor.f.mode')}</span>
            <select value={draft.mode} onChange={(e) => update({ mode: e.target.value as LevelDef['mode'] })}>
              {['story', 'devil', 'achievement'].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          {num('chapter', 1, 99)}
          {num('index', 1, 99)}
          {num('difficulty', 1, 5)}
          {num('panels', 1, 10)}
          {num('slotsPerPanel', 1, 5)}
          {num('parPanels', 1, 10)}
        </div>
        <div className="seg ed-lang">
          {(['en', 'cs'] as Lang[]).map((l) => (
            <button key={l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>
              {t(`lang.${l}`)}
            </button>
          ))}
        </div>
        {(['title', 'goal', 'hint1', 'hint2'] as const).map((k) => (
          <label key={k} className="ed-field wide">
            <span>{t(`editor.f.${k}`)}</span>
            <input value={tx[k]} onChange={(e) => setTx(k, e.target.value)} />
          </label>
        ))}
      </section>

      <section className="ed-card">
        <h3>
          {t('game.tab.characters')} ({draft.cast.length})
        </h3>
        <div className="chips">
          {CHARACTERS.map((c) => (
            <button key={c.id} className={`chip ${draft.cast.includes(c.id) ? 'on' : ''}`} onClick={() => update({ cast: toggle(draft.cast, c.id) })} aria-pressed={draft.cast.includes(c.id)}>
              <Portrait def={c} size={22} />
              {name(c.id)}
            </button>
          ))}
        </div>
        <h3>{t('game.tab.scenes')}</h3>
        <div className="chips">
          {SCENES.map((s) => (
            <button key={s.id} className={`chip ${draft.scenes.includes(s.id) ? 'on' : ''}`} onClick={() => update({ scenes: toggle(draft.scenes, s.id) })} aria-pressed={draft.scenes.includes(s.id)}>
              {name(s.id)}
            </button>
          ))}
        </div>
        <h3>{t('game.tab.items')}</h3>
        <div className="chips">
          {ITEMS.map((s) => (
            <button key={s.id} className={`chip ${draft.items.includes(s.id) ? 'on' : ''}`} onClick={() => update({ items: toggle(draft.items, s.id) })} aria-pressed={draft.items.includes(s.id)}>
              {name(s.id)}
            </button>
          ))}
        </div>
      </section>

      <section className="ed-card">
        <h3>{t('editor.initial')}</h3>
        <table className="ed-table">
          <thead>
            <tr>
              <th>A</th>
              <th>B</th>
              <th>{t('editor.f.aff')}</th>
              <th>{t('editor.f.trust')}</th>
              <th>{t('editor.f.love')}</th>
              <th>{t('editor.f.mutual')}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(draft.initial?.relations ?? []).map((r, i) => {
              const set = (p: Partial<typeof r>) => {
                const rel = [...(draft.initial?.relations ?? [])];
                rel[i] = { ...r, ...p };
                update({ initial: { ...draft.initial, relations: rel } });
              };
              return (
                <tr key={i}>
                  {(['a', 'b'] as const).map((k) => (
                    <td key={k}>
                      <select value={r[k]} onChange={(e) => set({ [k]: e.target.value })}>
                        {draft.cast.map((c) => (
                          <option key={c} value={c}>
                            {name(c)}
                          </option>
                        ))}
                      </select>
                    </td>
                  ))}
                  {(['aff', 'trust'] as const).map((k) => (
                    <td key={k}>
                      <input type="number" min={-5} max={5} value={r[k] ?? 0} onChange={(e) => set({ [k]: Number(e.target.value) })} />
                    </td>
                  ))}
                  <td>
                    <input type="checkbox" checked={!!r.love} onChange={(e) => set({ love: e.target.checked })} />
                  </td>
                  <td>
                    <input type="checkbox" checked={!!r.mutual} onChange={(e) => set({ mutual: e.target.checked })} />
                  </td>
                  <td>
                    <button className="link danger" onClick={() => update({ initial: { ...draft.initial, relations: draft.initial!.relations!.filter((_, j) => j !== i) } })}>
                      {t('editor.delete')}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <button
          className="btn secondary"
          disabled={draft.cast.length < 2}
          onClick={() => update({ initial: { ...draft.initial, relations: [...(draft.initial?.relations ?? []), { a: draft.cast[0], b: draft.cast[1], aff: 0, trust: 0 }] } })}
        >
          {t('editor.add_relation')}
        </button>
      </section>

      <section className="ed-card">
        <h3>{t('editor.win')}</h3>
        <div className="chips">
          {Object.keys(TEMPLATES).map((k) => (
            <button key={k} className="chip" onClick={() => onWinText(JSON.stringify(TEMPLATES[k].cond, null, 2))}>
              {t(`editor.tpl.${k}`)}
            </button>
          ))}
        </div>
        <textarea className="ed-code" rows={10} value={winText} onChange={(e) => onWinText(e.target.value)} spellCheck={false} />
        {winError ? <pre className="ed-msg error">{winError}</pre> : <p className="ok-line">{t('editor.cond_ok')}</p>}
      </section>

      <section className="ed-card">
        <h3>{t('editor.bench')}</h3>
        <div className="chips">
          {pool.map((id) => (
            <button key={id} className={`chip ${selected === id ? 'on' : ''}`} onClick={() => setSelected(selected === id ? null : id)}>
              {name(id)}
            </button>
          ))}
        </div>
        <div className="board ed-board">
          {bench.map((p, i) => (
            <div key={i} className="panel-wrap">
              <PanelView
                index={i}
                panel={p}
                state={sim?.snapshots[i] ?? null}
                events={visibleEvents(sim?.panelEvents[i] ?? [])}
                skipped={sim?.skipped.find((s) => s.panel === i)?.reason}
                interactive
                onTapPanel={benchTapPanel}
                onTapPiece={(pi, id) => (selected && selected !== id ? benchTapPanel(pi) : setBench((b) => removePiece(b, pi, id)))}
              />
              <button className="link" onClick={() => setBench((b) => clearPanel(b, i))}>
                {t('game.cleared_panel')}
              </button>
            </div>
          ))}
        </div>
        <p className={`goal-state ${benchWins ? 'met' : ''}`}>{benchWins ? t('game.goal_met') : t('game.goal_not_met')}</p>
        <div className="dev-row wrap">
          <button className="btn secondary" onClick={() => update({ solutions: [...draft.solutions, trim(bench)] })}>
            {t('editor.add_solution')}
          </button>
          <button className="btn secondary" onClick={() => update({ counterexamples: [...draft.counterexamples, trim(bench)] })}>
            {t('editor.add_counter')}
          </button>
          <button className="btn secondary" onClick={() => setBench(emptyBoard(draft.panels))}>
            {t('game.reset')}
          </button>
        </div>
        {sim && <Inspector sim={sim} level={draft} inline />}
      </section>

      <section className="ed-card">
        {(['solutions', 'counterexamples'] as const).map((k) => {
          const res = results(draft[k]);
          return (
            <div key={k}>
              <h3>{t(`editor.${k}`)}</h3>
              <ol className="ed-list">
                {draft[k].map((b, i) => {
                  const good = k === 'solutions' ? res[i] : !res[i];
                  return (
                    <li key={i}>
                      <span className={good ? 'ok-line' : 'bad-line'}>{good ? '✓' : '✗'}</span>
                      <span className="mono">{b.map((p) => `${p.scene}[${p.slots.join(',')}]`).join(' → ')}</span>
                      <button className="link" onClick={() => setBench(fitBoard(b, draft.panels))}>
                        {t('editor.load')}
                      </button>
                      <button className="link danger" onClick={() => update({ [k]: draft[k].filter((_, j) => j !== i) } as Partial<LevelDef>)}>
                        {t('editor.delete')}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </section>

      <section className="ed-card">
        <div className="dev-row wrap">
          <button className="btn" onClick={runValidation}>
            {t('editor.validate')}
          </button>
          <button className="btn" onClick={() => void save()}>
            {t('editor.save')}
          </button>
          <button className="btn" onClick={() => void playtest()}>
            {t('editor.playtest')}
          </button>
          <button className="btn secondary" onClick={download}>
            {t('editor.export')}
          </button>
          <button className="btn secondary" onClick={() => void navigator.clipboard?.writeText(exportLevel(draft)).then(() => setMessage(t('editor.copied')))}>
            {t('editor.copy')}
          </button>
        </div>
        {issues && (
          <ul className="ed-issues">
            {issues.length === 0 && <li className="ok-line">{t('editor.valid')}</li>}
            {issues.map((x, i) => (
              <li key={i} className={x.severity === 'error' ? 'bad-line' : 'warn-line'}>
                {x.severity}: {x.message}
              </li>
            ))}
          </ul>
        )}
        {message && <pre className="ed-msg">{message}</pre>}
      </section>
    </div>
  );
}

function safe(txt: string): unknown {
  try {
    return JSON.parse(txt);
  } catch {
    return null;
  }
}

function safeSim(level: LevelDef, b: Board) {
  try {
    return simulate(level, b, DB);
  } catch {
    return null;
  }
}

function safeWin(level: LevelDef, sim: ReturnType<typeof safeSim>) {
  if (!sim) return false;
  try {
    return isWin({ sim, level });
  } catch {
    return false;
  }
}

/** Drop trailing empty panels so stored solutions stay compact. */
function trim(b: Board): Board {
  const out = b.map((p) => ({ scene: p.scene, slots: p.slots.filter(Boolean) }));
  while (out.length && !out[out.length - 1].scene && !out[out.length - 1].slots.length) out.pop();
  return out;
}
