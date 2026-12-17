# orbit

`@c9up/orbit`: aurora components as native views on a phone, laid out and diffed by a Rust host. Guide: [Introduction](/en/mobile/).

## Installation

```bash
pnpm add @c9up/orbit
```

Peer dependencies: `@c9up/aurora` (required) and `@c9up/photon` (only for `@c9up/orbit/pages`). The app is built and run by `ream android:*`, which adds the native host and the app's style table; see [Building the app](/en/mobile/building).

## Entry points

| Import | Contents |
|---|---|
| `@c9up/orbit` | The core, free of React Native: mounting a template on the native host, stacks of screens, the style table, motion values, the server connection, and the standard `URL` and `TextDecoder`. |
| `@c9up/orbit/app` | The app's entry on the phone, on orbit's own host, which `ream android:*` builds: `run(App)` gives orbit its host and style table, follows the phone's light / dark setting and wires the back button; `onLaunch` hears how the app was opened. Importing it installs the web APIs of `@c9up/orbit/hermes`. |
| `@c9up/orbit/react-native` | The entry of an app on React Native, wired by hand (`ream android:*` does not build one): `run(App)` registers the app with React Native, gives orbit the host its `NativeOrbit` TurboModule installs, and wires the back button. Importing it installs the standard `URL` and `TextDecoder`. |
| `@c9up/orbit/modules` | A package's native module, from JS: `nativeModule(name)` and `hasNativeModule(name)` reach the Kotlin modules registered in orbit's registry. |
| `@c9up/orbit/modules/testing` | `installFakeModules`: plain objects stand in for native modules in a package's tests, in Node. |
| `@c9up/orbit/hermes` | The globals a browser has, on orbit's Hermes host: `console`, `performance`, `window`, `self`, and the web APIs the engine lacks (`fetch`, `XMLHttpRequest`, `WebSocket`, `URL`, `TextDecoder`, `crypto`…). ream's bundle imports it before the app. |
| `@c9up/orbit/web` | `installWebApis()` and `webApis`: those web APIs, each installed only where it is missing. |
| `@c9up/orbit/pages` | Pages driven by the ream server, shown as screens of a stack (needs `@c9up/photon`). |

The package has no `react-native` export condition: the phone entry is a subpath, `./app` (or `./react-native` on React Native), imported by the app's entry file.

## See also

- [API reference](/en/mobile/orbit/api)
- [Introduction](/en/mobile/)
- [Styles and screens](/en/mobile/styles-and-screens)
- [Gestures and motion](/en/mobile/gestures-and-motion)
- [Server-driven pages](/en/mobile/server-driven)
- [Building the app](/en/mobile/building)
- [orbit-clipboard](/en/mobile/orbit-clipboard/), [orbit-secure-store](/en/mobile/orbit-secure-store/), [robledo](/en/reference/robledo)
