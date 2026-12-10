# orbit-audio API reference

The exports and errors of `@c9up/orbit-audio`. Overview: [orbit-audio](/en/mobile/orbit-audio/).

## Exports

| Export | Kind | Description |
|---|---|---|
| `preload` | function | Loads and decodes sounds ahead of their first play. |
| `play` | function | Starts a sound. |
| `stopAll` | function | Stops every sound playing. |
| `PlayOptions` | interface | Options of `play`. |
| `errors` | namespace | The package's errors, one class per code, see [Errors](#errors) |

### Functions

| Function | Signature | Description |
|---|---|---|
| `preload` | `preload(...names: string[]): Promise<void>` | Loads and decodes these sounds now, so that `play` starts them at once. A sound is loaded once; preloading it again does nothing. |
| `play` | `play(name: string, options?: PlayOptions): Promise<void>` | Starts the sound `name`; resolves once it has started, not when it ends. Several plays overlap. A sound not preloaded is loaded first. |
| `stopAll` | `stopAll(): Promise<void>` | Stops every sound playing now. |

A sound's name is a path under the app's assets (`sounds/purr.ogg`), at most 255 characters: segments of letters, digits, `.`, `_` and `-` separated by `/`, none starting with a dot. A name that breaks this rule rejects with `E_ORBIT_AUDIO_NOT_FOUND`, as it cannot name a file.

### Types

| Type | Field | Type | Description |
|---|---|---|---|
| `PlayOptions` | `rate` | `number` | Speed and pitch together, from 0.5 (an octave lower, twice as long) to 2 (an octave higher, half as long). `1` by default. |
| `PlayOptions` | `volume` | `number` | From 0 (silent) to 1 (the file as it is, at the device's media volume). `1` by default. |

An option outside these bounds rejects with `E_ORBIT_AUDIO_INVALID_OPTION` before anything plays.

## Errors

Each code is a class of the `errors` export (`error instanceof errors.E_ORBIT_AUDIO_NOT_FOUND`), the same in the browser and on a phone; a platform failure is kept as `cause`.

| Code | Raised when |
|---|---|
| [`E_ORBIT_AUDIO_UNAVAILABLE`](/en/reference/errors#e-orbit-audio-unavailable) | There is no sound to play: the server, a browser without Web Audio, an app built without the module. |
| [`E_ORBIT_AUDIO_NOT_FOUND`](/en/reference/errors#e-orbit-audio-not-found) | No file of that name in the app's assets or at the site's root, or a name that breaks the rule above. |
| [`E_ORBIT_AUDIO_UNDECODABLE`](/en/reference/errors#e-orbit-audio-undecodable) | The file is there but is not a sound the platform decodes. |
| [`E_ORBIT_AUDIO_INVALID_OPTION`](/en/reference/errors#e-orbit-audio-invalid-option) | A `rate` outside 0.5–2 or a `volume` outside 0–1. |
| [`E_ORBIT_AUDIO_FAILED`](/en/reference/errors#e-orbit-audio-failed) | The platform failed for another reason: no stream started, a read error. |

## See also

- [Device APIs](/en/mobile/device-apis)
- [orbit-journal](/en/mobile/orbit-journal/), [orbit-clipboard](/en/mobile/orbit-clipboard/)
