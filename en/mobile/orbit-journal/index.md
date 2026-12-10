# orbit-journal

`@c9up/orbit-journal`: named logs an app keeps on the device, without network. Append a JSON record, read the whole log back in order, with the same calls in the browser and on a phone. Guide: [Device APIs](/en/mobile/device-apis).

## Usage

```ts
import { append, clear, read } from '@c9up/orbit-journal'

await append('care', { kind: 'fed', at: Date.now() })
const care = await read('care') // every record, oldest first; [] when none
await clear('care')
```

A game keeps what happened to its pet, a habit tracker what was done each day, a field app what was noted offline: history that belongs to the device and must still be there after a restart.

## Installation

```bash
pnpm add @c9up/orbit-journal
```

On a phone, React Native's autolinking adds the native module to an app built by `ream android:*`; there is nothing to wire.

## Entry points

| Import | Contents |
|---|---|
| `@c9up/orbit-journal` | `append`, `read`, `clear`, the `JsonValue` type and the error classes. The import resolves per platform: the `react-native` build (the condition and the `react-native` field) on a phone, the default build elsewhere. Both builds export the same names. |

| Platform | Where the logs live |
|---|---|
| Phone (Android) | One file of JSON lines per log in the app's private files, `files/orbit-journal/<name>.jsonl`. |
| Browser | IndexedDB, in a database named `orbit-journal`. |
| Server | No device: every call rejects with `E_ORBIT_JOURNAL_UNAVAILABLE`. |

iOS is not supported yet.

## Records

- **A record** is what `JSON.stringify` writes and `JSON.parse` gives back: a `Date` comes back as a string, `NaN` as `null`. A value JSON cannot write (a cycle, a function, a `bigint`, `undefined`) rejects with `E_ORBIT_JOURNAL_INVALID_RECORD`.
- **A log's name** is 1 to 64 letters, digits, `.`, `_` or `-`, starting with a letter or a digit. Anything else rejects with `E_ORBIT_JOURNAL_INVALID_NAME`.
- **Order**: `read` gives the records in the order they were appended. A log never written reads as `[]`.

## Durable once appended

`append` resolves once the record is on storage. A record whose `append` resolved survives the app being killed and the device rebooting:

- on a phone, each append is written and synced to disk before its promise resolves. A line cut by a crash in the middle of an append is dropped, and the log is as it was before that append;
- in the browser, every transaction is committed with `durability: "strict"`.

A full disk, or a site over its storage quota, rejects with `E_ORBIT_JOURNAL_FULL`.

## Permissions

The package adds no permission to the app. Uninstalling the app, or clearing the site's data, removes the logs.

## See also

- [API reference](/en/mobile/orbit-journal/api)
- [Device APIs](/en/mobile/device-apis)
- [orbit-secure-store](/en/mobile/orbit-secure-store/): for a secret, such as a session token, rather than a history.
