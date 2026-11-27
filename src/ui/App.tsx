import { useEffect } from 'react';
import { configureFeedback } from '../audio/sfx';
import { useApp } from '../store/appStore';
import { ArtDefs } from '../art/defs';
import { Book } from './screens/Book';
import { Complete } from './screens/Complete';
import { Game } from './screens/Game';
import { Characters, Scenes } from './screens/Library';
import { MainMenu } from './screens/MainMenu';
import { Playback } from './screens/Playback';
import { Settings } from './screens/Settings';
import { Editor } from './screens/Editor';
import { ArtSheet } from './screens/ArtSheet';
import { DEV } from './dev';
import { Achievements, Collection, NoticeBanner, Stats } from './screens/Meta';
import { Pivots } from './screens/Pivots';
import { LEVELS_BY_ID } from '../data/levels';

export function App() {
  const ready = useApp((s) => s.ready);
  const screen = useApp((s) => s.screen);
  const settings = useApp((s) => s.save.settings);
  const init = useApp((s) => s.init);

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    configureFeedback({ sound: settings.sound, haptics: settings.haptics });
    document.documentElement.lang = settings.lang;
    document.documentElement.classList.toggle('reduced-motion', settings.reducedMotion);
  }, [settings]);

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
      {DEV && screen.name === 'editor' && <Editor />}
      {DEV && screen.name === 'artsheet' && <ArtSheet />}
      {DEV && screen.name === 'pivots' && <Pivots />}
      <NoticeBanner />
    </div>
  );
}
