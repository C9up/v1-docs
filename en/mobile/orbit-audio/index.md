# orbit-audio

`@c9up/orbit-audio`: short sound effects an app ships with, such as a purr, a click or a chime. Play one by name, at once, with a rate and a volume, several at a time, with the same calls in the browser and on a phone. Guide: [Device APIs](/en/mobile/device-apis).

## Usage

```ts
import { play, preload, stopAll } from '@c9up/orbit-audio'

await preload('sounds/purr.ogg', 'sounds/chirp.ogg') // load and decode now
await play('sounds/purr.ogg') // resolves once the sound has started
await play('sounds/chirp.ogg', { rate: 1.5, volume: 0.4 })
await stopAll()
```

- **`rate`** is from 0.5 to 2 (1 by default) and changes speed and pitch together: 2 plays twice as fast and an octave higher.
- **`volume`** is from 0 to 1 (1 by default), on top of the device's media volume.
- **Overlap**: each `play` starts a new sound. Up to 8 play together on a phone (past that, the oldest is cut); in the browser, as many as it allows.
- **Preload** the sounds an app plays first: a sound not loaded yet is loaded by its first `play`, which then starts late.
- **Background**: every sound stops when the app goes to the background or the page is hidden.

Music, streaming, loops and spatial sound are not this package's job.

## Installation

```bash
pnpm add @c9up/orbit-audio
```

On a phone, React Native's autolinking adds the native module to an app built by `ream android:*`; there is nothing to wire.

## Where the files go

A sound's name is its path under the app's assets: `sounds/purr.ogg`. Segments of letters, digits, `.`, `_` and `-`, separated by `/`; no segment starts with a dot, so no `..` and no leading `/`.

- **Phone**: name a folder of the app with the `mobile.assets` key of `reamrc.ts`. `ream android:*` copies it into the APK's assets on every run, and `sounds/purr.ogg` is then `assets/sounds/purr.ogg` in the app.

  ```ts
  // reamrc.ts
  export default { mobile: { assets: 'assets' } }
  ```

- **Browser**: at the site's root, `/sounds/purr.ogg` for `sounds/purr.ogg`, fetched on the page's origin.

## Which formats to ship

WAV (16-bit PCM), MP3 and OGG Vorbis play on Android and in Chromium. Ship **OGG Vorbis** for short effects: small, and decoded by both. WAV is the largest; keep it for sounds under a second. Mono at 44.1 kHz or less is enough for an effect. Check another browser before relying on it: a file it cannot decode rejects with `E_ORBIT_AUDIO_UNDECODABLE`.

## Entry points

| Import | Contents |
|---|---|
| `@c9up/orbit-audio` | `preload`, `play`, `stopAll`, the `PlayOptions` type and the error classes. The import resolves per platform: the `react-native` build (the condition and the `react-native` field) on a phone, the default build elsewhere. Both builds export the same names. |

| Platform | What the calls reach |
|---|---|
| Phone (Android) | `SoundPool`, with the media usage: the sounds follow the media volume, and are silent when it is. |
| Browser | Web Audio. Each sound is fetched and decoded once, then played through a gain node. A browser keeps sound off until the user has touched the page (its autoplay policy): a `play` before that resolves, but the sound starts silently or not at all. Play a first sound from a tap. |
| Server | No sound: every call rejects with `E_ORBIT_AUDIO_UNAVAILABLE`. |

iOS is not supported yet.

## Permissions

The package adds no permission to the app.

## See also

- [API reference](/en/mobile/orbit-audio/api)
- [Device APIs](/en/mobile/device-apis)
- [Building the app](/en/mobile/building): `reamrc.ts` and `ream android:*`.
