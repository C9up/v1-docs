# Building the app

This guide covers building and running the mobile app.

## Mobile apps

A project with a `mobile` block in `reamrc.ts` builds its Android app with
`ream`, from the same aurora components as its pages. The Android project is
generated into `.ream/android` on every run and never committed.

```ts
// reamrc.ts
export default defineConfig({
  mobile: {
    name: 'Tessel',
    id: 'ch.example.tessel',     // the application id: dotted, each part a letter first
    entry: 'mobile/index.ts',    // calls run(App) from @c9up/orbit/app
    version: '1.2.0',            // versionName
    build: 12,                   // versionCode, raised for each store upload
    icon: 'resources/icon.png',  // optional, a PNG
    css: 'mobile/app.css',       // optional, the Tailwind entry (see below)
    assets: 'assets',            // optional, files shipped in the APK (see below)
    android: {
      permissions: ['CAMERA'],   // android.permission.CAMERA; a dotted name is kept
      abis: ['arm64-v8a', 'x86_64'],
      signing: { keystore: 'android/release.keystore', alias: 'release' },
    },
  },
})
```

```ts
// mobile/index.ts
import { run } from '@c9up/orbit/app'
import { App } from './App.js'

run(App)
```

```bash
ream android:run                # debug build on the attached device, JS served by ream
ream android:run --device <id>  # one of several devices (adb devices)
ream android:run --release      # the signed release build, its JS inside
ream android:build              # app-debug.apk
ream android:build --release    # app-release.apk, signed
ream android:build --aab        # app-release.aab for the Play Store, signed
```

What a run does:

- what the build needs is checked first, and anything missing is named with
  what installs it: the app's bundler (`pnpm add -D esbuild`), and Hermes'
  compiler, which comes with `@c9up/orbit` (`hermes-compiler`);
- the dependencies that declare native parts (`reamNative` in their
  package.json, as `@c9up/orbit` does) are found, direct or not, and wired
  into the generated project: an Android library (`android.gradle`), which
  the app includes; the Kotlin modules it registers in orbit's module
  registry (`android.modules`, as `@c9up/orbit-clipboard` registers
  `OrbitClipboard`), created the first time JS asks for them; platform
  sources, CMake, JSI functions installed before the app's JS runs
  (`android.jsi`), Rust crates, and an `initializer` — a static
  `(Application) -> Unit` the app calls when it starts, before the JS. The
  older `specs` and `android.cxxModules` (React Native's TurboModules) are
  refused, with what to declare instead;
- the app's JS is bundled by the app's esbuild, which takes each package's
  phone build (the `react-native` condition and field), then compiled to
  Hermes bytecode, shipped in the APK;
- their Rust crates are cross-compiled for each ABI with the NDK's linker,
  taken from `ANDROID_NDK_HOME`, else the newest NDK under the SDK. A missing
  Rust target is named with the `rustup target add` that installs it;
- Gradle builds the app. A debug build is signed with the standard debug key;
  a release build with the app's keystore, whose passwords come from
  `REAM_ANDROID_STORE_PASSWORD` and `REAM_ANDROID_KEY_PASSWORD`, never from a
  file;
- `android:run` installs it over adb and starts it. A debug build loads its JS
  from the server `android:run` keeps: a saved change rebuilds the bundle and
  starts the app again, without rebuilding or reinstalling the APK, and the
  app's logs are shown with the lines of its sources. The server takes port
  8081, or the next free one when another server holds it; the phone keeps
  asking 8081 (`adb reverse` maps it).

The app's Tailwind classes style it on the phone as on the web. Each build
runs Tailwind over the app, as the web build does — the entry is
`mobile.css`, else `@import "tailwindcss"` scanning the mobile entry's
directory — and compiles its output into the style table orbit reads: the
theme's variables (light and dark), lengths and colours resolved, variants
turned into conditions (`data-*`, `aria-*`, `disabled`, `dark`, `group-*`,
`peer-*`, `[&_svg]`, `sm:`). The table travels in the JS bundle, so an
over-the-air update carries its own. Without Tailwind installed, the build
says so and no class styles anything. `ream css:compile <css> [-o table.json]`
compiles a stylesheet by hand.

The app's own files — sprites, sounds — go in the folder `mobile.assets` names,
inside the app. Each run copies it into the APK's assets, keeping its
sub-folders, and removes from the APK what the folder no longer has. A file is
then found by its path in the folder: `<img src="sprites/koala.png">` shows
`assets/sprites/koala.png`. Name them for Android:

- a file or folder whose name starts with `.` is left out;
- a folder whose name starts with `_` is refused, since Android would leave it
  out of the APK;
- `ream-updates.json` at the top is ream's own (see below): a file of that
  name is refused.

An over-the-air update carries the JS bundle only: a new file in the folder
reaches phones with the next store build.

`esbuild` is the app's own dependency; Hermes' compiler comes with
`@c9up/orbit`. The app runs on orbit's own host (`JsHost`, `OrbitActivity`):
Hermes runs the JS, and neither React Native nor React is used — orbit
renders the views.

A phone that refuses an install over USB (some manufacturers ask for each new
app) makes `android:run` say so, with the setting that allows it.

### Over-the-air updates

With [@c9up/robledo](https://github.com/C9up/robledo) installed and
`mobile.updates` set, a change to the JS reaches installed apps without a
store release:

```bash
ream generate:update-key     # robledo.key (owner-only; ream new's .gitignore lists it) and the public key to paste
ream android:publish         # bundle, sign, write robledo/android/<runtime>/<id>/
```

```ts
mobile: {
  updates: {
    url: 'https://api.example.com/__robledo',  // the app's ream server
    publicKey: '…',
  },
}
```

The build writes the server, the public key and the app's **native runtime**
(a digest of Hermes' version and every native package's version) into
the app; `android:publish` stamps the same runtime on what it signs, so an
update only reaches the builds that have the native code it needs. The
signing key comes from `REAM_UPDATES_KEY`, else `robledo.key`, and must match
`mobile.updates.publicKey`. Plain http is accepted only to this computer
(`localhost`, `127.0.0.1`, `10.0.2.2`), for development; the app is then
allowed cleartext to that host alone.

A phone only moves forward. `android:publish` stamps each update with the
time it was built (`createdAt`, signed with the rest), and a phone refuses an
update that is not newer than the newest it accepted, with
`E_ROBLEDO_NOT_NEWER`. So a server or a CDN that serves an old update again
cannot take installed apps back to it. To roll back on purpose, publish the
old code again: `android:publish` signs it as a new update.

The build also writes two fields into the app (`assets/ream-updates.json`).
Each one closes a gap:

- `embeddedCreatedAt` is the time of the build, in seconds. The JS inside the
  app is at least that recent. A phone refuses an update published before
  this build, and drops one it already holds when a store release brings a
  newer build. Without it, an app updated from the store keeps launching an
  older over-the-air update.
- `appId` is the app's `mobile.id`, its Android `applicationId`.
  `android:publish` signs the same id into each update, and a phone refuses an
  update that names another app. Without it, an update published for another
  of your apps, signed with the same key, would install.

So a store build does not take an update published before it. If that update
must still apply, publish it again after the build. Both times come from the
clock of the machine that builds or publishes: a clock set ahead makes phones
refuse the updates published before that time.
