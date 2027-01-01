# orbit-clipboard API reference

The exports and errors of `@c9up/orbit-clipboard`. Overview: [orbit-clipboard](/en/mobile/orbit-clipboard/).

## Exports

| Export | Kind | Description |
|---|---|---|
| `writeText` | function | Puts text on the system clipboard. |
| `readText` | function | Reads the text on the system clipboard. |
| `errors` | namespace | The package's errors, one class per code, see [Errors](#errors) |

### Functions

| Function | Signature | Description |
|---|---|---|
| `writeText` | `writeText(text: string): Promise<void>` | Puts `text` on the system clipboard. |
| `readText` | `readText(): Promise<string>` | The text on the system clipboard; `""` when it holds none. |

## Errors

Each code is a class of the `errors` export, the same in the browser and on a phone; a platform failure is kept as `cause`.

| Code | Raised when |
|---|---|
| [`E_ORBIT_CLIPBOARD_UNAVAILABLE`](/en/reference/errors#e-orbit-clipboard-unavailable) | There is no clipboard to reach: the server, a page that is not a secure context, or an app built without the native module. |
| [`E_ORBIT_CLIPBOARD_DENIED`](/en/reference/errors#e-orbit-clipboard-denied) | The platform refused: no permission, or the page or app was not in focus. |
| [`E_ORBIT_CLIPBOARD_TOO_LARGE`](/en/reference/errors#e-orbit-clipboard-too-large) | On a phone, the clipboard holds a file (a `content://` item) of more than 1,048,576 characters of text: `readText` stops reading there rather than load it whole. |

## See also

- [Device APIs](/en/mobile/device-apis)
- [Building the app](/en/mobile/building)
- [orbit-secure-store](/en/mobile/orbit-secure-store/)
