import { Classic, Chronicle } from './screens/Hubs';
import { Feedback, PlaytestConsent } from './screens/Feedback';
import { Grimoire } from './screens/Grimoire';
import { Tale } from './screens/Tale';
import { lazy, Suspense, useEffect } from 'react';
import { configureFeedback } from '../audio/sfx';
import { installUnlock, setBackground, setVolumes } from '../audio/bus';
import { music } from '../audio/music';
import { useApp } from '../store/appStore';
import { ArtDefs } from '../art/defs';
import { Book } from './screens/Book';
import { Complete } from './screens/Complete';
import { Game } from './screens/Game';
import { Characters, Scenes } from './screens/Library';
import { MainMenu } from './screens/MainMenu';
import { Playback } from './screens/Playback';
import { Settings } from './screens/Settings';
import { DEV } from './dev';
import { Achievements, Collection, NoticeBanner, Stats } from './screens/Meta';
import { LEVELS_BY_ID } from '../data/levels';

// Developer tools are split into their own chunks: players never download them.
const Editor = lazy(() => import('./screens/Editor').then((m) => ({ default: m.Editor })));
const ArtSheet = lazy(() => import('./screens/ArtSheet').then((m) => ({ default: m.ArtSheet })));
const Pivots = lazy(() => import('./screens/Pivots').then((m) => ({ default: m.Pivots })));

export function App() {
  const ready = useApp((s) => s.ready);
  const screen = useApp((s) => s.screen);
  const settings = useApp((s) => s.save.settings);
  const init = useApp((s) => s.init);

  useEffect(() => {
    void init().then(() => {
      // Playtest links: ?grimoire opens the campaign directly, ?tale=G01 a tale, ?playtest asks for consent to local statistics.
      const q = new URLSearchParams(window.location.search);
      const tale = q.get('tale');
      if (tale && LEVELS_BY_ID[tale]?.mode === 'grimoire') useApp.getState().go({ name: 'tale', levelId: tale });
      else if (q.has('grimoire') || q.has('playtest')) useApp.getState().go({ name: 'grimoire' });
    });
    installUnlock();
    const onVis = () => {
      const hidden = document.visibilityState === 'hidden';
      music().setHidden(hidden);
      setBackground(hidden);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [init]);

  useEffect(() => {
    configureFeedback({ sound: settings.sound, haptics: settings.haptics });
    setVolumes({ sfx: settings.sfxVolume, music: settings.musicVolume });
    music().setEnabled(settings.sound && settings.music);
    document.documentElement.lang = settings.lang;
    document.documentElement.classList.toggle('reduced-motion', settings.reducedMotion);
  }, [settings]);

  useEffect(() => {
    if (!ready) return;
    const lid = 'levelId' in screen ? screen.levelId : undefined;
    const m = screen.name === 'book' ? (screen.mode ?? 'story') : ((lid ? LEVELS_BY_ID[lid]?.mode : undefined) ?? 'story');
    const play = ['book', 'game', 'playback', 'complete', 'tale', 'grimoire'].includes(screen.name);
    music().setTrack(lid === 'SANDBOX' ? 'sandbox' : play ? (m === 'grimoire' ? 'story' : m) : 'menu');
  }, [screen, ready]);

  if (!ready) return <div className="loading" aria-busy="true" />;
  const levelMode = 'levelId' in screen ? LEVELS_BY_ID[screen.levelId]?.mode : undefined;
  const mode = screen.name === 'book' ? (screen.mode ?? 'story') : (levelMode ?? 'story');

  return (
    <div className={`app quality-${settings.quality ?? 'high'}`} data-mode={mode} key={screen.name + ('levelId' in screen ? screen.levelId : '')}>
      <ArtDefs />
      {screen.name === 'menu' && <MainMenu />}
      {screen.name === 'book' && <Book mode={screen.mode} />}
      {screen.name === 'stats' && <Stats />}
      {screen.name === 'achievements' && <Achievements />}
      {screen.name === 'collection' && <Collection />}
      {screen.name === 'game' && <Game levelId={screen.levelId} />}
      {screen.name === 'playback' && <Playback levelId={screen.levelId} />}
      {screen.name === 'complete' && <Complete levelId={screen.levelId} />}
      {screen.name === 'characters' && <Characters />}
      {screen.name === 'scenes' && <Scenes />}
      {screen.name === 'settings' && <Settings />}
      {screen.name === 'grimoire' && <Grimoire />}
      {screen.name === 'classic' && <Classic />}
      {screen.name === 'chronicle' && <Chronicle />}
      {screen.name === 'feedback' && <Feedback />}
      {screen.name === 'tale' && <Tale levelId={screen.levelId} />}
      {DEV && (
        <Suspense fallback={<div className="loading" aria-busy="true" />}>
          {screen.name === 'editor' && <Editor />}
          {screen.name === 'artsheet' && <ArtSheet />}
          {screen.name === 'pivots' && <Pivots />}
        </Suspense>
      )}
      <NoticeBanner />
      <PlaytestConsent />
    </div>
  );
}
