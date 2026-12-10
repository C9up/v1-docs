# orbit-journal API reference

The exports and errors of `@c9up/orbit-journal`. Overview: [orbit-journal](/en/mobile/orbit-journal/).

## Exports

| Export | Kind | Description |
|---|---|---|
| `append` | function | Appends a record at the end of a log. |
| `read` | function | Reads every record of a log, in order. |
| `clear` | function | Deletes a log and its records. |
| `JsonValue` | type | What a record is made of. |
| `errors` | namespace | The package's errors, one class per code, see [Errors](#errors) |

### Functions

| Function | Signature | Description |
|---|---|---|
| `append` | `append(name: string, record: JsonValue): Promise<void>` | Appends `record` at the end of the log `name`, creating the log if needed. Resolves once the record is on storage. |
| `read` | `read(name: string): Promise<JsonValue[]>` | Every record of the log `name`, oldest first, as `JSON.parse` gives them back; `[]` for a log never written. |
| `clear` | `clear(name: string): Promise<void>` | Deletes the log `name` and every record in it. Clearing a log that does not exist does nothing. |

A log's name is 1 to 64 letters, digits, `.`, `_` or `-`, starting with a letter or a digit; every function checks it first and rejects with `E_ORBIT_JOURNAL_INVALID_NAME` otherwise.

### Types

| Type | Definition | Description |
|---|---|---|
| `JsonValue` | `null \| boolean \| number \| string \| JsonValue[] \| { [key: string]: JsonValue }` | A value JSON writes and reads back as it is. A record is one `JsonValue`. |

## Errors

Each code is a class of the `errors` export (`error instanceof errors.E_ORBIT_JOURNAL_FULL`), the same in the browser and on a phone; a platform failure is kept as `cause`.

| Code | Raised when |
|---|---|
| [`E_ORBIT_JOURNAL_UNAVAILABLE`](/en/reference/errors#e-orbit-journal-unavailable) | There is no storage to reach: the server, a browser without IndexedDB, an app built without the module. |
| [`E_ORBIT_JOURNAL_INVALID_NAME`](/en/reference/errors#e-orbit-journal-invalid-name) | The log's name breaks the rule above. |
| [`E_ORBIT_JOURNAL_INVALID_RECORD`](/en/reference/errors#e-orbit-journal-invalid-record) | The record is not something JSON can write: `undefined`, a function, a `bigint`, a cycle. |
| [`E_ORBIT_JOURNAL_FULL`](/en/reference/errors#e-orbit-journal-full) | The device's disk, or the site's quota, has no room left. |
| [`E_ORBIT_JOURNAL_FAILED`](/en/reference/errors#e-orbit-journal-failed) | Reading or writing failed for another reason: an I/O error, a closed database. |

## See also

- [Device APIs](/en/mobile/device-apis)
- [orbit-audio](/en/mobile/orbit-audio/), [orbit-secure-store](/en/mobile/orbit-secure-store/)
