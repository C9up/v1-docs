# FileDropzone

A field that takes files, dropped on it or picked in the file dialog, and lists them as [Attachment](/en/nebula/components/attachment) chips: name, size, a thumbnail for an image, and a remove button. Given an `upload` function, it sends each file as soon as it is taken, with a [Progress](/en/nebula/components/progress) bar, a cancel button while it runs and a retry button when it fails. Without one, the files go with the form.

The control is a real `<input type="file">`, named, and reached with <kbd>Tab</kbd> like any field. Once the script runs, the input is laid over the whole zone, transparent: a click anywhere in the zone opens the dialog, and the keyboard opens it as it opens a native file input. Before the script runs, or when it fails, the server's markup shows the native input in the zone, with its own button and the names it holds, and the form posts the files the classic way.

```sh
ream nebula:add file-dropzone
```

Organism · `organisms/FileDropzone.ts` · [attachment](/en/nebula/components/attachment), [progress](/en/nebula/components/progress)

## Usage

<Demo name="file-dropzone" :min-height="420" />

```ts
import { html, signal } from '@c9up/aurora'
import { Field, FieldError, FieldLabel, FileDropzone, fieldIds } from '@c9up/nebula'

const ids = fieldIds()
const error = signal<string | undefined>(undefined)

Field({
  ids,
  invalid: () => error() !== undefined,
  children: () => html`
    ${FieldLabel({ children: 'Attachments' })}
    ${FileDropzone({
      id: ids.control,
      name: 'attachments',
      describedBy: ids.describedBy,
      invalid: () => error() !== undefined,
      accept: 'image/*,.pdf,.txt',
      multiple: true,
      maxFiles: 4,
      maxSize: 5 * 1024 * 1024,
      description: 'Images, PDF or text, up to 5 MB each.',
      upload: (file, options) => documentService.send(file, options),
      onError: (rejected) => error(rejected?.message),
    })}
    ${FieldError({ children: error })}
  `,
})
```

In the demo the upload is a timer, and one attempt in three loses the connection at 60 %, to show the retry button.

## Examples

### Files posted with the form

<Demo name="file-dropzone-form" :min-height="300" />

Without `upload`, the dropzone is a file field of the form. The input's own list is rewritten after every change, so it holds exactly the files shown: those picked in several goes or dropped, minus the ones refused or removed. The form needs `enctype="multipart/form-data"`, as for any file input.

```ts
html`<form method="post" action="/apply" enctype="multipart/form-data">
  ${FileDropzone({ name: 'resume', accept: '.pdf', maxSize: 2 * 1024 * 1024, label: 'CV' })}
  ${Button({ type: 'submit', children: 'Apply' })}
</form>`
```

Without `multiple`, the dropzone holds one file, and a new one replaces it, as the native input does.

### Uploading as files are added

`upload(file, { signal, onProgress })` sends one file and returns a promise:

- `onProgress(fraction)` moves the bar, from `0` to `1`. Until it is first called, the bar is empty and the text says "Uploading…".
- `signal` is aborted when the person cancels the upload or removes the file. Pass it to `fetch`, or abort your request on its `abort` event.
- A rejection marks the file failed, with the error's `message` under its name, and shows a retry button that calls `upload` again.
- A string the promise resolves to (an id, a URL) is posted with the form under the dropzone's `name`, in a hidden input. Once hydrated, the file input loses its `name`, so the files are not posted a second time.

The signature fits Aurora's [`createApi` and `Service`](/en/guides/frontend/aurora/) as it stands: a method of a service passes `signal` and `onProgress` to `api.upload`, which measures the progress and aborts the request. The app writes no `FormData`, `fetch` or `XMLHttpRequest`.

```ts
// services/api.ts
import { createApi } from '@c9up/aurora/api'

export const api = createApi()
```

```ts
// services/document.ts
import { Service } from '@c9up/aurora/api'
import type { FileDropzoneUploadOptions } from '@c9up/nebula'
import { api } from './api.js'

class DocumentService extends Service {
  prefix = 'document'

  send(file: File, { signal, onProgress }: FileDropzoneUploadOptions) {
    return this.api.upload('/documents', { file }, { signal, onUploadProgress: onProgress })
  }
}

export const documentService = new DocumentService(api)
```

```ts
FileDropzone({
  multiple: true,
  // A function, not the method itself, which would lose its `this`.
  upload: (file, options) => documentService.send(file, options),
})
```

To post an id or a URL with the form, resolve to that string: `.then((document) => document.id)`. All the files dropped at once upload together.

### In an Aurora form

`onValueChange` hands over the files held after every addition or removal, to keep them in a `form()`:

```ts
import { form } from '@c9up/aurora'

const application = form({ initial: { resume: [] as readonly File[] }, submit: (values) => post(values) })

FileDropzone({ name: 'resume', onValueChange: (files) => application.set('resume', files) })
```

### Refusals

`accept`, `maxSize` and `maxFiles` are checked on every file, dropped or picked: the dialog filters by `accept`, but a drop does not. The files that pass are added, the others are left out, and one message says why, in the words of `labels` (`rejectedType`, `rejectedSize`, `rejectedCount`). `onError` receives it with the files refused and their reason, then `undefined` once a later addition is all accepted or a file is removed. Put it in the `Field`'s `FieldError`, as in the usage. Without `onError`, the dropzone shows the message under itself.

### In another language

Every text is in `labels`, and the sizes are written by `formatSize`:

```ts
FileDropzone({
  name: 'pieces',
  multiple: true,
  formatSize: (bytes) => formatBytes(bytes, { locale: 'fr', units: ['o', 'Ko', 'Mo', 'Go', 'To'] }),
  labels: {
    prompt: 'Glissez des fichiers ici ou cliquez pour parcourir',
    dropping: 'Déposez les fichiers ici',
    remove: (name) => `Retirer ${name}`,
    added: (names) => (names.length === 1 ? `${names[0]} ajouté` : `${names.length} fichiers ajoutés`),
    // …
  },
})
```

## API

### FileDropzone

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | generated | The file input's id. In a `Field`, pass `ids.control`, so the `FieldLabel` names it. |
| `name` | `string` | — | The file input's name. With `upload`, the name the upload results are posted under. |
| `accept` | `string` | — | The file types taken, as the input's `accept`: MIME types, `type/*`, `.ext`. |
| `multiple` | `boolean` | `false` | Takes several files. Without it, a new file replaces the one held. |
| `maxSize` | `number` | — | The largest file taken, in bytes. |
| `maxFiles` | `number` | — | How many files it holds at most, with `multiple`. |
| `upload` | `(file: File, options: { signal: AbortSignal; onProgress: (fraction: number) => void }) => Promise<unknown>` | — | Sends each file as it is taken. Without it, the files go with the form. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the input and the buttons, and ignores drops. |
| `required` | `boolean` | `false` | Sets the input's `required` (dropped once hydrated with `upload`, where the input stays empty) and `aria-required`. Put `required` on the `Field` too, for its mark. |
| `invalid` | `Reactive<boolean>` | `false` | Sets `aria-invalid` and colours the zone. |
| `describedBy` | `Reactive<string \| undefined>` | — | Elements describing the field, such as a `Field`'s `ids.describedBy`. The prompt and `description` are added. |
| `label` | `Reactive<string \| undefined>` | — | The input's accessible name, when no `FieldLabel` names it. |
| `description` | `Slot` | — | A line under the prompt: the types and the size taken. |
| `icon` | `Slot` | an upload arrow | The glyph in the zone. |
| `onError` | `(error: FileDropzoneError \| undefined) => void` | — | Told when files are left out (`{ message, rejections }`, each rejection `{ file, code }` with `code` `'accept'`, `'max_size'` or `'max_files'`), then `undefined` once that is over. |
| `onValueChange` | `(files: readonly File[]) => void` | — | Told the files held, after every addition or removal. |
| `formatSize` | `(bytes: number) => string` | `formatBytes` | Writes a file's size and `maxSize`. |
| `labels` | `Partial<FileDropzoneLabels>` | English | Every text, below. |
| `class` | `Reactive<string>` | — | The root's classes. |
| `zoneClass` | `Reactive<string>` | — | The zone's classes. |

All but `disabled`, `invalid`, `describedBy`, `label`, `class` and `zoneClass` are read once, at setup.

### FileDropzoneLabels

| Label | Default |
|---|---|
| `prompt` | `"Drag files here, or click to browse"`; one file: `"Drag a file here, or click to browse"` |
| `dropping` | `"Drop files here"`; one file: `"Drop the file here"` |
| `remove(name)` | `"Remove <name>"` |
| `cancel(name)` | `"Cancel upload of <name>"` |
| `retry(name)` | `"Retry <name>"` |
| `uploading(percent)` | `"Uploading… 42%"`, or `"Uploading…"` while `percent` is `null` |
| `uploadFailed` | `"Upload failed"`, for an error with no message |
| `added(names)` | `"Added <name>"`, or `"Added 3 files"` |
| `removed(name)` | `"Removed <name>"` |
| `uploaded(name)` | `"<name> uploaded"` |
| `failed(name, message)` | `"Could not upload <name>: <message>"` |
| `rejectedType(names)` | `"<name> is not an accepted file type."`, or `"2 files are not of an accepted type."` |
| `rejectedSize(names, max)` | `"<name> is larger than 5.0 MB."`, or `"2 files are larger than 5.0 MB."` |
| `rejectedCount(max)` | `"At most 4 files can be added."`, or `"Only one file can be added."` |

### Data attributes

The zone carries `data-dragging="true"` while files are dragged over it, `data-invalid`, `data-disabled`, and `data-enhanced="true"` once hydrated. Each list item carries `data-status`: `idle` (waiting for the form), `uploading`, `done` or `error`; its Attachment's `data-state` follows.

## Accessibility

The control is a native `<input type="file">`: <kbd>Tab</kbd> reaches it, and <kbd>Space</kbd> or <kbd>Enter</kbd> opens the file dialog. The zone shows the focus ring around it. Name it with a `FieldLabel` (pass `ids.control` as `id`) or with `label`; the prompt and the `description` describe it through `aria-describedby`.

Each file is an item of a list, with its name and its size. Its buttons are native `<button>`s named after the file: "Remove report.pdf", "Cancel upload of report.pdf" while it uploads, "Retry report.pdf" when it failed. The progress bar is a `progressbar` named after the file, with its value as a percentage. When a file is removed, the focus goes back to the input; after a retry, to the file's cancel button.

A polite live region (`role="status"`) says when files are added or removed and when an upload ends or fails. A refusal is announced by the error's `role="alert"`: the `Field`'s `FieldError`, or the dropzone's own message without `onError`. The input carries `aria-invalid` with `invalid`, or while its own message shows.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Moves to the input, then to each file's buttons. |
| <kbd>Space</kbd> / <kbd>Enter</kbd> on the input | Opens the file dialog. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> on a button | Removes, cancels or retries the file. |
