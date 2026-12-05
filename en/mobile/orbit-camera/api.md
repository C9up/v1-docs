# orbit-camera API reference

The exports and errors of `@c9up/orbit-camera`. Overview: [orbit-camera](/en/mobile/orbit-camera/).

## Exports

| Export | Kind | Description |
|---|---|---|
| `takePhoto` | function | Takes a photo with the camera. |
| `pickImages` | function | Picks pictures from the library. |
| `appendPicture` | function | Adds a picture to a `FormData`, for an upload. |
| `discardPicture` | function | Frees a picture once it is no longer needed. |
| `PictureOptions` | interface | Options of `takePhoto`. |
| `PickOptions` | interface | Options of `pickImages`. |
| `Picture` | interface | A picture the package wrote. |
| `errors` | namespace | The package's errors, one class per code, see [Errors](#errors) |

### Functions

| Function | Signature | Description |
|---|---|---|
| `takePhoto` | `takePhoto(options?: PictureOptions): Promise<Picture \| null>` | Opens the camera (a file chooser on a computer); `null` when the user backs out. |
| `pickImages` | `pickImages(options?: PickOptions): Promise<Picture[]>` | Lets the user pick up to `limit` pictures; `[]` when they back out. |
| `appendPicture` | `appendPicture(form: FormData, field: string, picture: Picture): void` | Adds `picture` to `form` as a file under `field`, named `picture.name`. Throws `E_ORBIT_CAMERA_FOREIGN_PICTURE` for a picture this run (or this page) did not write, or already discarded. |
| `discardPicture` | `discardPicture(picture: Picture): Promise<void>` | Deletes the picture's file from the app's cache (in the browser, frees its `blob:` URL). Same check as `appendPicture`. |

### Types

| Type | Field | Type | Description |
|---|---|---|---|
| `PictureOptions` | `maxWidth`, `maxHeight` | `number` | Scale down, never up, so the side is at most this, in pixels: a whole number from 1 to 16384. No bound by default. |
| `PictureOptions` | `quality` | `number` | JPEG quality, 0 to 1 (default `0.9`). A PNG is lossless and ignores it. |
| `PickOptions` | `limit` | `number` | How many pictures the user may pick: a whole number from 1 (the default) to 100. Also takes the `PictureOptions` fields. |
| `Picture` | `uri` | `string` | `file:///…` in the app's cache on a phone, `blob:…` in the browser. orbit's `<img src>` shows it. |
| `Picture` | `name` | `string` | A file name for the upload, `<uuid>.jpg` or `<uuid>.png`. |
| `Picture` | `mimeType` | `'image/jpeg' \| 'image/png'` | The picture's format. |
| `Picture` | `width`, `height` | `number` | Its size in pixels, after scaling. |
| `Picture` | `size` | `number` | The file's size in bytes. |

An option outside these bounds rejects with `E_ORBIT_CAMERA_INVALID_OPTIONS` before anything opens.

## Errors

Each code is a class of the `errors` export, the same in the browser and on a phone; a platform failure is kept as `cause`. A user who backs out is not an error.

| Code | Raised when |
|---|---|
| [`E_ORBIT_CAMERA_UNAVAILABLE`](/en/reference/errors#e-orbit-camera-unavailable) | There is no camera here: the server, an app built without the module, a phone without a camera app. |
| [`E_ORBIT_CAMERA_PERMISSION_DENIED`](/en/reference/errors#e-orbit-camera-permission-denied) | The app declares `CAMERA` and the user refused it. |
| [`E_ORBIT_CAMERA_BUSY`](/en/reference/errors#e-orbit-camera-busy) | On a phone: a camera or a picker is already open for an earlier call. |
| [`E_ORBIT_CAMERA_INVALID_OPTIONS`](/en/reference/errors#e-orbit-camera-invalid-options) | An option outside the bounds of [Types](#types). |
| [`E_ORBIT_CAMERA_UNREADABLE`](/en/reference/errors#e-orbit-camera-unreadable) | The picture cannot be decoded (a format the platform does not read, a damaged file). |
| [`E_ORBIT_CAMERA_FOREIGN_PICTURE`](/en/reference/errors#e-orbit-camera-foreign-picture) | `appendPicture` or `discardPicture` was given a picture this package did not write in this run, or one already discarded. |
| [`E_ORBIT_CAMERA_FAILED`](/en/reference/errors#e-orbit-camera-failed) | Anything else the platform reported, a picture too large for memory or a browser that refused to open the chooser included. |

## See also

- [Device APIs](/en/mobile/device-apis)
- [orbit-clipboard](/en/mobile/orbit-clipboard/), [orbit-secure-store](/en/mobile/orbit-secure-store/)
