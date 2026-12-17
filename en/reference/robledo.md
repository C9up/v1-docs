# robledo

`@c9up/robledo`: over-the-air updates for a ream app's mobile build, signed by `ream android:publish`, served by the app, verified on the phone and rolled back when they never reach their first screen. Guide: [Over-the-air updates](/en/mobile/building#over-the-air-updates).

## Installation

```bash
pnpm add @c9up/robledo
```

Add `() => import('@c9up/robledo/provider')` to the providers in `reamrc.ts`, and set `mobile.updates` there for the app build. The app built by `ream android:*` gets robledo's native side from its `reamNative` declaration: the Rust client, the JSI functions installed as `globalThis.__robledo` before the app's JS runs, and the bundle provider that picks the update to launch.

## Entry points

| Import | Contents |
|---|---|
| `@c9up/robledo` | The server side: the `Robledo` class, its config type, the route helper and the error class. |
| `@c9up/robledo/provider` | `RobledoProvider` (default export): binds `Robledo` and hands it the host router. |
| `@c9up/robledo/services/main` | The application's `Robledo` instance (default export), usable once the provider booted. |
| `@c9up/robledo/mobile` | The app's side, run on the phone: check, download and stage updates, and confirm the running one. |

## Exports

### `@c9up/robledo`

| Export | Kind | Description |
|---|---|---|
| `Robledo` | class | Serves the updates `ream android:publish` signed and wrote under the app's `robledo/` directory. |
| `RobledoConfig` | interface | The `robledo` config. |
| `LatestUpdate` | interface | `{ manifest: string; signature: string }`: the newest update's manifest text and its signature. |
| `registerRobledoRoutes` | function | Mounts robledo's two routes on a router. |
| `RobledoRouter` | interface | The router shape the routes need: `get(path, handler)`. |
| `RobledoHttpContext` | interface | The part of an HTTP context the routes use. |
| `errors` | namespace | The package's errors, one class per code, see [Errors](#errors) |

### `Robledo`

The server signs nothing and holds no key: each update is checked on the phone against the key built into the app.

| Member | Signature | Description |
|---|---|---|
| constructor | `new Robledo(config?: RobledoConfig, resolvePath?: (path: string) => string)` | `resolvePath` resolves against the app's root. Throws `E_ROBLEDO_INVALID_PREFIX` for a bad `prefix`. |
| `directory` | `readonly directory: string` | The resolved directory of published updates. |
| `prefix` | `readonly prefix: string` | The routes' prefix. |
| `latest` | `latest(platform: string, runtime: string): Promise<LatestUpdate \| null>` | The newest update published for this platform (`android`, `ios`) and runtime, or `null`. |
| `filePath` | `filePath(platform: string, runtime: string, id: string, segments: readonly string[]): string \| null` | Where a file of an update is on disk, or `null` for a path that is not one (unknown platform, malformed runtime or id, a segment leaving the update's `files/`). |
| `registerRoutes` | `registerRoutes(): void` | Puts the two routes on the router; call it from a preload so they exist before the server listens. Calling it again does nothing. |
| `hasRegisteredRoutes` | `hasRegisteredRoutes(): boolean` | Whether `registerRoutes` ran. |

The routes:

| Route | Answer |
|---|---|
| `GET <prefix>/:platform/:runtime/latest` | The newest update as JSON (`cache-control: no-store`), or 204 when there is none. |
| `GET <prefix>/:platform/:runtime/:id/files/*` | One of its files, cached as immutable; 404 for a path that is not one. |

### `registerRobledoRoutes`

| Function | Signature | Description |
|---|---|---|
| `registerRobledoRoutes` | `registerRobledoRoutes(router: RobledoRouter, robledo: Robledo): void` | Mounts the routes on `router` directly, for a host that wires them itself. |

### `@c9up/robledo/provider`

| Export | Kind | Description |
|---|---|---|
| `RobledoProvider` | provider (default) | `register()` binds the `Robledo` singleton from the `robledo` config; `boot()` gives it the `router` binding when there is one. It mounts no route itself. |
| `RobledoAppContext` | interface | What the provider reads of the application: `container`, `config`, `makePath`. |

### `@c9up/robledo/services/main`

| Export | Kind | Description |
|---|---|---|
| `default` | const | The application's `Robledo`. Before the provider booted, any property access throws `E_ROBLEDO_NOT_BOOTED`. |

```ts
// start/routes.ts
import robledo from '@c9up/robledo/services/main'

robledo.registerRoutes()
```

### `@c9up/robledo/mobile`

| Export | Kind | Description |
|---|---|---|
| `checkForUpdate` | function | Asks the server for a newer update and stages it for the next start. |
| `markReady` | function | Tells robledo the running update reached its first screen. |
| `updateStatus` | function | What the native side knows: server, runtime, platform, current and pending update. |
| `CheckResult` | type | What `checkForUpdate` resolves to. |
| `UpdateStatus` | interface | What `updateStatus` returns. |
| `CheckOptions` | interface | `checkForUpdate`'s options: `request?: () => UpdateRequest`. |
| `UpdateRequest` | interface | The part of an `XMLHttpRequest` `checkForUpdate` uses. |
| `NativeRobledo` | interface | The native functions, structurally: `status()`, `verify(manifest, signature)`, `receive(path, file)`, `finish()`, `ready()`. |
| `MAX_LATEST_BYTES` | const | `1048576`: the largest `latest` answer `checkForUpdate` reads. |
| `PARALLEL_DOWNLOADS` | const | `4`: how many files `checkForUpdate` fetches at once. |
| `NATIVE_GLOBAL` | const | `"__robledo"`: the global the app's library puts robledo's JSI functions on. |
| `errors` | namespace | The same namespace as `@c9up/robledo`'s, see [Errors](#errors) |

| Function | Signature | Description |
|---|---|---|
| `checkForUpdate` | `checkForUpdate(options?: CheckOptions): Promise<CheckResult>` | Fetches `<url>/<platform>/<runtime>/latest` (at most `MAX_LATEST_BYTES`), and has the native side check the manifest first: its signature, runtime, platform, and that it is newer than every update this phone accepted. Only then does it download the files the manifest lists, `PARALLEL_DOWNLOADS` at a time, each refused as soon as it runs past its signed size, and hand each one to the native side as it arrives, which checks its digest. The update takes effect at the next start. Each request is made by `request`, which defaults to `new XMLHttpRequest()`. |
| `markReady` | `markReady(): void` | Keeps the running update. An update that never calls it is abandoned at the start after, and the previous one runs again. |
| `updateStatus` | `updateStatus(): UpdateStatus` | Reads the native status. |

#### How a download stays within its size

The host's `fetch` gives the body only once it has all arrived, so a server that sends no `Content-Length` could make the phone hold any amount. `checkForUpdate` uses `XMLHttpRequest` instead:

- It asks for the body as stored (`Accept-Encoding: identity`).
- When the headers arrive, it aborts a download that announces more than its limit, or that comes compressed.
- While the body arrives, it aborts the download at the first progress event past the limit.

The limit is the file's signed size, or `MAX_LATEST_BYTES` for `latest`. orbit's `XMLHttpRequest` keeps the body on the native side until it is complete, so an aborted body never reaches JavaScript. It reports progress after each read of at most 16 KiB, so the native side holds little more than the limit when the abort arrives. When one download fails, the others under way are aborted.

```ts
type CheckResult =
  | { kind: 'none' }
  | { kind: 'current'; id: string }
  | { kind: 'staged'; id: string }
```

| `UpdateStatus` field | Type | Description |
|---|---|---|
| `url` | `string` | The update server the app was built with. |
| `runtimeVersion` | `string` | The app's native runtime. |
| `platform` | `string` | The platform. |
| `current` | `string \| null` | The update running now, or `null` for the bundle inside the app. |
| `pending` | `string \| null` | An update staged for the next start. |

## Configuration

The `robledo` key, from `config/robledo.ts` or the config store.

| Option | Type | Default | Description |
|---|---|---|---|
| `directory` | `string` | `'robledo'` | Where the published updates are, from the app's root. |
| `prefix` | `string` | `'/__robledo'` | The routes' prefix: starts with `/` and does not end with one. |

The app side reads `mobile.updates` (`url`, `publicKey`) in `reamrc.ts` at build time; see the guide.

## Container bindings

| Token | Resolves to |
|---|---|
| `Robledo` | The `Robledo` singleton. |
| `'robledo'` | The same instance. |

## Errors

| Code | Raised when |
|---|---|
| [`E_ROBLEDO_INVALID_PREFIX`](/en/reference/errors#e-robledo-invalid-prefix) | The routes' prefix does not start with `/`, or ends with one. |
| [`E_ROBLEDO_NOT_BOOTED`](/en/reference/errors#e-robledo-not-booted) | `@c9up/robledo/services/main` is used before the provider booted. |
| [`E_ROBLEDO_NO_NATIVE_MODULE`](/en/reference/errors#e-robledo-no-native-module) | The app has no robledo native functions (`globalThis.__robledo`): it was not built with robledo installed. |
| [`E_ROBLEDO_NO_HTTP_CLIENT`](/en/reference/errors#e-robledo-no-http-client) | `checkForUpdate` found no `XMLHttpRequest`: it runs outside an orbit app and was given no `request`. |
| [`E_ROBLEDO_BAD_RESPONSE`](/en/reference/errors#e-robledo-bad-response) | The server answered an update check, or a file download, with something other than an update. |
| [`E_ROBLEDO_REFUSED`](/en/reference/errors#e-robledo-refused) | The phone refused the update: bad signature, altered file, wrong runtime, another app's update. |
| [`E_ROBLEDO_NOT_NEWER`](/en/reference/errors#e-robledo-not-newer) | The update is not newer than the newest this phone accepted, or than the bundle inside the app: an old update served again. Publish a rollback as a new update. |

## Migration

- `RobledoError` is gone: test `error.code`, or `error instanceof errors.E_ROBLEDO_*` with `import { errors } from '@c9up/robledo'` (or from `@c9up/robledo/mobile` on the phone).
- The `RobledoErrorCode` type is gone: `error.code` is a `string`.
- A phone now refuses an update whose `createdAt` is not later than the newest it accepted (`E_ROBLEDO_NOT_NEWER`). To roll back, do not point `latest` back at an old update: publish the old code again with `ream android:publish`, which signs it as a new update.
- `checkForUpdate` has the manifest's signature checked before it downloads anything, and refuses a file larger than its signed size or a `latest` answer over `MAX_LATEST_BYTES` (`E_ROBLEDO_BAD_RESPONSE`).
- `checkForUpdate` takes `request` (a function that returns an `XMLHttpRequest`) in place of `fetch`. A test that faked `fetch` now fakes an `UpdateRequest`.
- `NativeRobledo` has `verify`, `receive` and `finish` in place of `stage`: a test that fakes the native module implements those.
- robledo's native side is no longer a React Native TurboModule: its functions are JSI functions on `globalThis.__robledo`. `NATIVE_MODULE_NAME` is gone; `NATIVE_GLOBAL` names the global. Build the app again with `ream android:*`.
- The phone also reads `embeddedCreatedAt` and `appId` from the `ream-updates.json` that `ream android:build` writes into the app. With `embeddedCreatedAt`, an update older than the bundle inside a store release is refused, so a store release is never replaced by an older update. With `appId`, an update signed for another app is refused (the signed manifest names its app). An app built before these fields existed has neither check: rebuild it, then publish its updates with the same version of the CLI.

## See also

- [Building the app](/en/mobile/building)
- [orbit](/en/mobile/orbit/)
