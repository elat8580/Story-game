/** Writes docs/audio/MUSIC_MANIFEST.json from src/audio/music.ts (single source of truth). */
import { writeFileSync } from 'node:fs';
import { MUSIC_MANIFEST, MUSIC_TRACKS } from '../src/audio/music';
const spec = {
  targetDir: 'src/assets/audio/music/',
  format: {
    primary: 'Ogg Opus, 48 kHz stereo, 128 kbps (Chrome, Firefox, Android, Steam/Electron)',
    fallback: 'AAC-LC in .m4a, 48 kHz stereo, 160 kbps (Safari / iOS)',
    loudness: '-16 LUFS integrated, true peak <= -1 dBTP',
    loop: 'seamless: the last bar flows into the first; no fade-out, no silence at start or end',
  },
  tracks: MUSIC_TRACKS.map((id) => ({ id, ...MUSIC_MANIFEST[id], targetPaths: MUSIC_MANIFEST[id].files.map((f) => `src/assets/audio/music/${f}`) })),
};
writeFileSync('docs/audio/MUSIC_MANIFEST.json', JSON.stringify(spec, null, 2) + '\n');
console.log('written docs/audio/MUSIC_MANIFEST.json');
