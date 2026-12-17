# orbit-camera

`@c9up/orbit-camera`: take a photo or pick pictures from the library, then upload them, with the same calls in the browser and on a phone. Guide: [Device APIs](/en/mobile/device-apis).

## Usage

```ts
import { appendPicture, discardPicture, pickImages, takePhoto } from '@c9up/orbit-camera'

const photo = await takePhoto({ maxWidth: 1600, maxHeight: 1600, quality: 0.85 })
if (photo !== null) {
  const form = new FormData()
  appendPicture(form, 'photo', photo)
  await server.fetch('/photos', { method: 'POST', body: form })
  await discardPicture(photo) // the file is no longer needed
}

const pictures = await pickImages({ limit: 5, maxWidth: 2048 }) // [] when the user backs out
```

`takePhoto` answers `null` and `pickImages` answers `[]` when the user backs out: that is not an error. `server` is the connection [`connectServer`](/en/mobile/orbit/api#server-connection) made; a ream route reads the upload with `request.file('photo')`.

## Installation

```bash
pnpm add @c9up/orbit-camera
```

On a phone, `ream android:*` includes the package's Android library in the app and registers its `OrbitCamera` module in orbit's native module registry (`reamNative.android.modules` in the package's `package.json`); there is nothing to wire. `@c9up/orbit` 0.1.4 or later is a peer dependency.

## Entry points

| Import | Contents |
|---|---|
| `@c9up/orbit-camera` | `takePhoto`, `pickImages`, `appendPicture`, `discardPicture`, their types and the error classes. The import resolves per platform: the `react-native` build (the condition and the `react-native` field) on a phone, the default build elsewhere. Both builds export the same names. |

| Platform | What the calls reach |
|---|---|
| Phone (Android) | The system camera app takes the photo, the Android photo picker chooses pictures. Pictures live in the app's cache under `orbit-camera/pictures/`. |
| Browser | `<input type="file" accept="image/*">`, with `capture` for a photo (a phone's browser opens its camera). Call it from a click, or the browser refuses to open the chooser and the call rejects with `E_ORBIT_CAMERA_FAILED`. The picture is drawn again on a canvas; a format the browser cannot decode (HEIC in most of them) rejects with `E_ORBIT_CAMERA_UNREADABLE`. |
| Server | No camera: every call rejects with `E_ORBIT_CAMERA_UNAVAILABLE`. |

iOS is not supported yet.

## What you get

Every picture is written again before the app sees it:

- turned upright (the EXIF orientation is applied to the pixels);
- scaled down to fit `maxWidth` × `maxHeight` and 16 777 216 pixels, aspect kept, never enlarged;
- encoded as PNG when it was a PNG, as JPEG at `quality` otherwise (a transparent background becomes white);
- without its metadata: no EXIF, so no GPS position, no camera serial, no date.

A picture's `uri` shows as is in an `<img src>`. A server that takes the upload can make other sizes from it with [prism](/en/guides/digging-deeper/images/).

## Permissions

The package adds no permission to the app. The photo picker needs none, and the system camera needs none either, unless the app declares `CAMERA` for another reason: Android then refuses to open the camera for an app that has not been granted it. In that case `takePhoto` asks for it first, and rejects with `E_ORBIT_CAMERA_PERMISSION_DENIED` if the user refuses.

```ts
// reamrc.ts, only if the app uses the camera itself
export default { mobile: { android: { permissions: ['CAMERA'] } } }
```

## Uploading only what this package wrote

`appendPicture` and `discardPicture` accept only a picture that this run of the app (or this page) wrote and has not discarded yet. Anything else, such as a `Picture` built by hand with the path of another file of the app, rejects with `E_ORBIT_CAMERA_FOREIGN_PICTURE`: a forged `uri` cannot send the app's database to a server.

## See also

- [API reference](/en/mobile/orbit-camera/api)
- [Device APIs](/en/mobile/device-apis)
- [orbit](/en/mobile/orbit/): `connectServer` makes the connection the upload goes through.
