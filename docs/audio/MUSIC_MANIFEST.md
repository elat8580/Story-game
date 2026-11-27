# Music delivery manifest

Machine-readable version: `docs/audio/MUSIC_MANIFEST.json` (generated from `src/audio/music.ts`, `npx vite-node scripts/music-manifest.ts`).

Drop the files into **`src/assets/audio/music/`** with exactly these names, commit, build. Nothing else changes:
the music manager discovers them at build time, fingerprints them, the service worker precaches them for offline play.
A track that is not delivered stays silent — the game ships no placeholder music.

| Track | Files | Where it plays | Brief | Length |
|---|---|---|---|---|
| `menu` | `menu.ogg`, `menu.m4a` | main menu, libraries, collection, achievements, statistics, settings | warm storybook overture, harp + strings + celesta, curious and inviting, 70–84 BPM | 1:30–3:00 |
| `story` | `story.ogg`, `story.m4a` | Story Mode book, levels, comic playback, completion | gentle fairytale chamber orchestra, woodwinds and pizzicato, light enough to think over, 80–96 BPM | 2:30–4:00 |
| `devil` | `devil.ogg`, `devil.m4a` | Devil Mode book, levels, playback | dark baroque waltz, harpsichord, low strings, choir pads, seductive not scary, 84–100 BPM | 2:30–4:00 |
| `achievement` | `achievement.ogg`, `achievement.m4a` | Achievement Mode codex, challenges, playback | mysterious arcane puzzle theme, music box, glass harmonica, soft pulses, 90–104 BPM | 2:30–4:00 |
| `sandbox` | `sandbox.ogg`, `sandbox.m4a` | Sandbox and its playback | calm improvisational piano and strings, unobtrusive, creative, 66–80 BPM | 3:00–5:00 |

Technical requirements

* Ogg **Opus** 48 kHz stereo 128 kbps (all browsers except Safari, Android, Steam/Electron) **and** AAC-LC `.m4a`
  48 kHz stereo 160 kbps (Safari/iOS). The manager picks the format the device can play.
* Loudness −16 LUFS integrated, true peak ≤ −1 dBTP, all five tracks matched.
* Seamless loop: no silence at start or end, no fade-out (the game loops the file and crossfades between tracks itself, 1.6 s).
* Under the thinking load of a puzzle: no vocals with lyrics, no sudden hits, moderate dynamics.
* Licence: original work or a licence that allows commercial distribution on web, Steam, App Store and Google Play,
  in perpetuity, without attribution requirements inside gameplay (credits screen is fine).

Behaviour already implemented (`src/audio/music.ts`, `src/audio/bus.ts`)

* Equal crossfades between tracks; the same track is never restarted when the screen changes.
* Separate music and effects volumes (Settings), master sound switch, music switch.
* Pauses when the app is hidden/minimised and resumes where it was; the audio context is suspended in the background.
* Endless loop; offline via the service worker.
* iOS/Safari autoplay rules: nothing starts before the first tap; a blocked start is retried after the next gesture.
