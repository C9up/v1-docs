# orbit-clipboard

`@c9up/orbit-clipboard`: the system clipboard, with the same two calls in the browser and on a phone. Guide: [Device APIs](/en/mobile/device-apis).

## Usage

```ts
import { readText, writeText } from '@c9up/orbit-clipboard'

await writeText(safetyCode)
const pasted = await readText() // "" when it holds no text
```

## Installation

```bash
pnpm add @c9up/orbit-clipboard
```

On a phone, `ream android:*` includes the package's Android library in the app and registers its `OrbitClipboard` module in orbit's native module registry (`reamNative.android.modules` in the package's `package.json`); there is nothing to wire. `@c9up/orbit` 0.1.4 or later is a peer dependency.

## Entry points

| Import | Contents |
|---|---|
| `@c9up/orbit-clipboard` | `writeText`, `readText` and the error class. The import resolves per platform: the default build in the browser and on the server, the `react-native` build (the condition and the `react-native` field) on a phone. Both builds export the same names. |

| Platform | What the calls reach |
|---|---|
| Browser | `navigator.clipboard`, on a secure page (https, localhost). Reading asks the user. |
| Phone (Android) | The app's `OrbitClipboard` module, on orbit's native module registry, over `ClipboardManager`. Android lets an app read the clipboard only while it has focus (10+) and tells the user when it reads what another app copied (12+). |
| Server | No clipboard: both calls reject with `E_ORBIT_CLIPBOARD_UNAVAILABLE`. |

Plain text only.

## See also

- [API reference](/en/mobile/orbit-clipboard/api)
- [Device APIs](/en/mobile/device-apis)
- [Building the app](/en/mobile/building)
- [orbit-secure-store](/en/mobile/orbit-secure-store/)
