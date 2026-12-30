# Attachment

A file carried by a message. Two shapes from one component: an image renders as a thumbnail, anything else as a chip with its extension, its name and its size. The choice is made from the MIME type, which the caller usually has, rather than pushed onto the caller as two components.

The size is in binary units — 1024 bytes to the kilobyte — because that is what a file manager shows for the same file, and "1.2 MB" here beside "1.1 MB" there for one upload reads as a bug. A removable attachment gets a separate remove `<button>` beside the link, never a click handler on the chip: merged, "open" and "delete" would be the same gesture, told apart only by where you land.

```sh
ream nebula:add attachment
```

Molecule · `molecules/Attachment.ts` · no dependencies

## Usage

<Demo name="attachment" />

```ts
import { html } from '@c9up/aurora'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  FileCodeIcon,
  Spinner,
  XIcon,
} from '@c9up/nebula'

const images = [
  { name: 'workspace.webp', meta: 'WEBP · 820 KB', src: '/images/features/frontend.webp', alt: 'Workspace' },
  { name: 'desk-reference.webp', meta: 'WEBP · 1.1 MB', src: '/images/features/database.webp', alt: 'Desk' },
  { name: 'office-reference.webp', meta: 'WEBP · 940 KB', src: '/images/features/realtime.webp', alt: 'Office' },
]

html`<div class="mx-auto flex w-full max-w-sm flex-col gap-3 py-12">
  ${AttachmentGroup({
    children: images.map((image) =>
      Attachment({
        orientation: 'vertical',
        children: html`
          ${AttachmentMedia({ variant: 'image', children: html`<img src="${image.src}" alt="${image.alt}" />` })}
          ${AttachmentContent({
            children: html`
              ${AttachmentTitle({ children: image.name })}
              ${AttachmentDescription({ children: image.meta })}
            `,
          })}
        `,
      }),
    ),
  })}
  ${Attachment({
    state: 'uploading',
    class: 'w-full',
    children: html`
      ${AttachmentMedia({ children: Spinner() })}
      ${AttachmentContent({
        children: html`
          ${AttachmentTitle({ children: 'sales-dashboard.pdf' })}
          ${AttachmentDescription({ children: 'Uploading · 64%' })}
        `,
      })}
      ${AttachmentActions({
        children: AttachmentAction({ label: 'Cancel upload', children: XIcon() }),
      })}
    `,
  })}
  ${Attachment({
    class: 'w-full',
    children: html`
      ${AttachmentMedia({ children: FileCodeIcon() })}
      ${AttachmentContent({
        children: html`
          ${AttachmentTitle({ children: 'message-renderer.tsx' })}
          ${AttachmentDescription({ children: 'TypeScript · 12 KB' })}
        `,
      })}
      ${AttachmentActions({
        children: AttachmentAction({
          label: 'Remove message-renderer.tsx',
          children: XIcon(),
        }),
      })}
    `,
  })}
</div>`
```

## Examples

### A file, an image

```ts
Attachment({ name: 'report.final.pdf', size: 2_048 })                    // "PDF" tile, "2.0 KB"
Attachment({ name: 'photo.jpg', type: 'image/jpeg', href: '/files/photo.jpg' })
Attachment({
  name: 'diagram.png',
  type: 'image/png',
  href: '/files/diagram.png',
  previewSrc: '/files/diagram.thumb.png',
})
```

The tile shows the extension — up to four letters after the last dot, `?` when there is none. An image needs a source to be drawn as a thumbnail: `previewSrc`, or `href` when there is no smaller preview. An image with neither is drawn as a file chip. Without `href` the chip is inert: no link, nothing to open.

### Removable, in a composer

Before a message is sent, its files are a list the user can still edit:

```ts
import { html, signal } from '@c9up/aurora'
import { Attachment } from '@c9up/nebula'

interface Pending { file: File; preview?: string }

const pending = signal<readonly Pending[]>([])

function add(file: File): void {
  const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
  pending([...pending(), { file, preview }])
}

function remove(item: Pending): void {
  if (item.preview !== undefined) URL.revokeObjectURL(item.preview)
  pending(pending().filter((other) => other !== item))
}

html`<div class="flex flex-wrap gap-2">
  ${() =>
    pending().map((item) =>
      Attachment({
        name: item.file.name,
        size: item.file.size,
        type: item.file.type,
        previewSrc: item.preview,
        onRemove: () => remove(item),
      }),
    )}
</div>`
```

A file not yet uploaded has no `href`; its thumbnail comes from `previewSrc`. The object URL is made once, when the file is added, and released when it is removed: made inside the accessor, a new one would be created for every file each time the list changes, and none would ever be freed. Leave `size` out for something whose size is not known yet.

### Following an upload

The `state` and the text are reactive, so both can follow a request. Aurora's [`createApi` and `Service`](/en/guides/frontend/aurora/) measure it: `api.upload` calls `onUploadProgress` with a fraction from `0` to `1`, and `signal` aborts it. The app writes no `FormData` or `XMLHttpRequest`.

```ts
// services/document.ts
import { Service } from '@c9up/aurora/api'
import { api } from './api.js'

interface SendOptions {
  signal: AbortSignal
  onUploadProgress: (fraction: number) => void
}

class DocumentService extends Service {
  prefix = 'document'

  send(file: File, options: SendOptions) {
    return this.api.upload('/documents', { file }, options)
  }
}

export const documentService = new DocumentService(api)
```

```ts
import { component, html, onMount, signal } from '@c9up/aurora'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  type AttachmentState,
  AttachmentTitle,
  XIcon,
} from '@c9up/nebula'
import { documentService } from './services/document.js'

const SentFile = component<{ file: File }>(({ file }) => {
  const state = signal<AttachmentState>('uploading')
  const progress = signal(0)
  const request = new AbortController()

  onMount(() => {
    documentService
      .send(file, {
        signal: request.signal,
        onUploadProgress: (fraction) => {
          progress(fraction)
          // All is sent: the server has yet to answer.
          if (fraction === 1) state('processing')
        },
      })
      .then(
        () => state('done'),
        () => state('error'),
      )
    // Leaving the page aborts the request.
    return () => request.abort()
  })

  const text = () => {
    if (state() === 'uploading') return `Uploading · ${Math.round(progress() * 100)}%`
    if (state() === 'processing') return 'Processing…'
    return state() === 'error' ? 'Not sent' : 'Sent'
  }

  return html`${Attachment({
    state,
    children: html`
      ${AttachmentContent({
        children: html`
          ${AttachmentTitle({ children: file.name })}
          ${AttachmentDescription({ children: text })}
        `,
      })}
      ${AttachmentActions({
        children: () =>
          state() === 'uploading'
            ? AttachmentAction({
                label: `Cancel the upload of ${file.name}`,
                onClick: () => request.abort(),
                children: XIcon(),
              })
            : null,
      })}
    `,
  })}`
})
```

A cancelled upload is rejected as a failed one is, so it ends on `error`; the button goes once there is nothing left to cancel. To let the person pick the files, [FileDropzone](/en/nebula/components/file-dropzone) does all this from the same service.

### Under a message

```ts
import { html } from '@c9up/aurora'
import { Attachment, Message } from '@c9up/nebula'

Message({
  author: 'Ada',
  children: 'Both versions attached.',
  attachments: html`
    ${Attachment({ name: 'draft-v1.docx', size: 81_920, href: '/files/1' })}
    ${Attachment({ name: 'draft-v2.docx', size: 90_112, href: '/files/2' })}
  `,
})
```

### formatBytes

The size formatting is exported, for a table of files or an upload limit that must read the same as the chips:

```ts
import { formatBytes } from '@c9up/nebula'

formatBytes(999)                      // "999 B"
formatBytes(1024)                     // "1.0 KB"
formatBytes(9.4 * 1024 * 1024)        // "9.4 MB"
formatBytes(941.3 * 1024 * 1024)      // "941 MB"
formatBytes(-1)                       // ""
```

One decimal below 10, none above — "9.4 MB" is useful, "941.3 MB" is noise. Units stop at TB. By default the unit names and the decimal point are English ones. `locale` sets the decimal separator, `units` the five unit names:

```ts
const units = ['o', 'Ko', 'Mo', 'Go', 'To'] as const

formatBytes(1.2 * 1024 * 1024, { locale: 'fr', units })   // "1,2 Mo"
```

A chip takes the same choice through `formatSize`:

```ts
Attachment({
  name: 'contrat.pdf',
  size: 1_258_291,
  formatSize: (bytes) => formatBytes(bytes, { locale: 'fr', units }),
})
```

## API

### Attachment

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | — | Required. The file name: the thumbnail's `alt`, and where the extension comes from. |
| `size` | `number` | — | Bytes. Omit for something not uploaded yet. |
| `type` | `string` | — | MIME type. Anything under `image/` renders as a thumbnail. |
| `href` | `string` | — | Opens the file. Without it the chip is inert. |
| `previewSrc` | `string` | `href` | The thumbnail's source, for an image. |
| `onRemove` | `() => void` | — | Shows a remove button, which calls it. |
| `removeLabel` | `(name: string) => string` | `` `Remove ${name}` `` | The remove button's accessible name. |
| `formatSize` | `(bytes: number) => string` | `formatBytes` | Writes the size. Use it to show the size in the page's language. |
| `state` | `Reactive<'idle' \| 'uploading' \| 'processing' \| 'error' \| 'done'>` | `'done'` | Where the file is in its life: a dashed border while idle, a shimmering name while it uploads or is processed, a red tint on error. Written to `data-state`. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | The tile beside the name, or above it. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |

All but `class` are read once, at setup.

Given `children` and no `name`, `Attachment` is a bare root for the parts below. It then takes `children: Slot`, `size?: 'default' | 'sm' | 'xs'`, `state`, `orientation` and `class`.

### AttachmentGroup, AttachmentMedia, AttachmentContent, AttachmentTitle, AttachmentDescription, AttachmentActions

The parts, for an attachment assembled by hand. `AttachmentGroup` is a row that scrolls and snaps to each attachment. `AttachmentMedia` is the tile, with `variant?: 'icon' | 'image'` (default `'icon'`). `AttachmentContent` holds `AttachmentTitle` (the name) and `AttachmentDescription` (a size, a progress, an error). `AttachmentActions` holds the buttons, above the trigger. Each takes `children?: Slot` and `class?: Reactive<string>`.

### AttachmentAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The icon. |
| `label` | `Reactive<string \| undefined>` | — | Sets `aria-label`. Required in practice: the action is an icon. |
| `variant` | Button variant | `'ghost'` | The look. |
| `size` | Button size | `'icon-xs'` | The size. |
| `disabled` | `Reactive<boolean>` | `false` | Sets the native `disabled`. |
| `onClick` | `(event: MouseEvent) => void` | — | Click handler. |
| `class` | `Reactive<string>` | — | Merged last. |

### AttachmentTrigger

Laid over the whole attachment, so the chip is one target. A link with `href`, a button without.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | Hidden text naming the target, usually in `sr-only`. |
| `href` | `string` | — | Opens the file. |
| `label` | `Reactive<string \| undefined>` | — | Sets `aria-label`. |
| `onClick` | `(event: MouseEvent) => void` | — | Click handler. |
| `class` | `Reactive<string>` | — | Merged last. |

### formatBytes

`formatBytes(bytes: number, options?: { locale?: string; units?: ByteUnits }): string` — a byte count in binary units (`B`, `KB`, `MB`, `GB`, `TB` by default); an empty string for a negative or non-finite value. `locale` sets the decimal separator. `units` replaces the five unit names, from bytes to terabytes.

## Accessibility

A thumbnail is an `<img>` with the file name as its `alt`, loaded lazily. A chip's extension tile is `aria-hidden`: the name beside it already says it. With `href`, the thumbnail or the chip is a link, reached with <kbd>Tab</kbd> and followed with <kbd>Enter</kbd>.

The remove button is a separate native `<button>` named `"Remove <name>"` — `"Remove contract.pdf"`. `removeLabel` replaces that name: `` removeLabel: (name) => `Retirer ${name}` ``.
