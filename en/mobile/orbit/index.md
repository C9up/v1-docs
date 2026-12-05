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
| `@c9up/orbit/react-native` | The app's entry on the phone: `run(App)` registers the app with React Native, gives orbit its host and style table, and wires the back button. Importing it installs the standard `URL` and `TextDecoder`. |
| `@c9up/orbit/pages` | Pages driven by the ream server, shown as screens of a stack (needs `@c9up/photon`). |

The package has no `react-native` export condition: the phone entry is the `./react-native` subpath, imported by the app's entry file.

## See also

- [API reference](/en/mobile/orbit/api)
- [Introduction](/en/mobile/)
- [Styles and screens](/en/mobile/styles-and-screens)
- [Gestures and motion](/en/mobile/gestures-and-motion)
- [Server-driven pages](/en/mobile/server-driven)
- [Building the app](/en/mobile/building)
- [orbit-clipboard](/en/mobile/orbit-clipboard/), [orbit-secure-store](/en/mobile/orbit-secure-store/), [robledo](/en/reference/robledo)
