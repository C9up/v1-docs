# orbit-secure-store

`@c9up/orbit-secure-store`: strings kept encrypted on the phone (Android Keystore), optionally behind a biometric check. Guide: [Device APIs](/en/mobile/device-apis).

## Usage

```ts
import { biometricStatus, deleteItem, getItem, setItem } from '@c9up/orbit-secure-store'

await setItem('session', token)
const token = await getItem('session') // null when there is none
await deleteItem('session')

if ((await biometricStatus()).enrolled) {
  await setItem('db-key', key, { requireAuthentication: true })
  const key = await getItem('db-key', { prompt: { title: 'Unlock' } })
}
```

With orbit's server connection, an API token survives an app restart: see [Device APIs](/en/mobile/device-apis).

## Installation

```bash
pnpm add @c9up/orbit-secure-store
```

On a phone, `ream android:*` includes the package's Android library in the app and registers its `OrbitSecureStore` module in orbit's native module registry (`reamNative.android.modules` in the package's `package.json`); there is nothing to wire. `@c9up/orbit` 0.1.4 or later is a peer dependency.

## Entry points

| Import | Contents |
|---|---|
| `@c9up/orbit-secure-store` | The four store calls, their option types and the error class. The import resolves per platform: the `react-native` build (the condition and the `react-native` field) on a phone, the default build elsewhere. Both builds export the same names. |

| Platform | Behaviour |
|---|---|
| Phone (Android) | Each value is AES-256-GCM ciphertext under a key that never leaves the Android Keystore, kept in the app's no-backup directory. A value set with `requireAuthentication` has its own key, unlocked only by a strong biometric check, each time; enrolling a new biometric invalidates it. Nothing logs a value. |
| Browser, server | No secure store: `setItem`, `getItem` and `deleteItem` reject with `E_ORBIT_SECURE_STORE_UNAVAILABLE` (after the key check), and `biometricStatus()` answers `{ hardware: false, enrolled: false }`. |

iOS is not supported yet.

## See also

- [API reference](/en/mobile/orbit-secure-store/api)
- [Device APIs](/en/mobile/device-apis)
- [orbit](/en/mobile/orbit/): `connectServer` takes a `tokenStore` built on these calls.
- [orbit-clipboard](/en/mobile/orbit-clipboard/)
