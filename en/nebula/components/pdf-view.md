# PdfView

The pages of a document as images, asked for as they come near the screen: a lease, a report, a long scan, on a phone as on a computer. The place of each page is held before its image arrives, so nothing moves while reading.

nebula does not read PDF files. Your application gives the size of each page and, on demand, the address of its image, made on the server for instance. To zoom into one image, see [ImageView](/en/nebula/components/image-view).

```sh
ream nebula:add pdf-view
```

Organism · `organisms/PdfView.ts` · [Button](/en/nebula/components/button)

## Usage

<Demo name="pdf-view" :min-height="520" />

```ts
import { PdfView } from '@c9up/nebula'

PdfView({
  label: 'Lease',
  pages: [
    { width: 595, height: 842 },
    { width: 595, height: 842 },
  ],
  loadPage: (index) => `/documents/12/pages/${index}.png`,
})
```

`pages` gives each page's size, in any unit: only the proportion counts. `loadPage` receives the page's number, from 0, and returns the address of its image, at once or as a promise.

## Examples

### Fetching the image yourself

A page that goes far from the screen before its answer is aborted through `signal`, and asked again when it comes back. Pass `signal` on to your request.

```ts
PdfView({
  label: 'Lease',
  pages,
  loadPage: async (index, { signal }) => {
    const response = await fetch(`/documents/12/pages/${index}`, { signal })
    if (!response.ok) throw new Error(`page ${index}: ${response.status}`)
    return URL.createObjectURL(await response.blob())
  },
})
```

A promise that rejects, or an address that gives no image, shows a message and a "Retry" button in the page's place. A page that has its address keeps it. An object URL you create is yours to revoke when the document is closed.

### Pages that arrive later

`pages` may be a signal or a function.

```ts
import { signal } from '@c9up/aurora'

const pages = signal<readonly { width: number; height: number }[]>([])

PdfView({
  label: 'Lease',
  pages,
  loadPage: (index) => `/documents/12/pages/${index}.png`,
})

pages(await readSizes())
```

A new array is another document: every page starts again, and the answers still on their way are ignored. Keep the same array while the document is the same. Adding pages to a new array loads the whole list again.

### In a panel that scrolls

The component works in a page that scrolls and in a box that scrolls. The box needs a limited height: it can be one around the list, or the list itself through `class`.

```ts
import { html } from '@c9up/aurora'

html`<div class="h-96 overflow-y-auto" tabindex="0" role="region" aria-label="Lease">
  ${PdfView({ label: 'Pages of the lease', pages, loadPage })}
</div>`
```

### How far ahead

By default, pages are asked for as far as one visible height above and below. `margin` takes a percentage of that height, or one CSS length.

```ts
PdfView({ label: 'Lease', pages, loadPage, margin: '200%' })
PdfView({ label: 'Lease', pages, loadPage, margin: '0px' })
```

### The width of the pages

A page takes the width of the list. `pageClass` sets the classes of each page.

```ts
PdfView({
  label: 'Lease',
  pages,
  loadPage,
  pageClass: 'mx-auto max-w-3xl border',
})
```

### Language

```ts
PdfView({
  label: 'Bail',
  pages,
  loadPage,
  labels: {
    page: 'Page {page} sur {count}',
    failed: 'Cette page n’a pas pu être affichée.',
    retry: 'Réessayer',
  },
})
```

`{page}` and `{count}` are replaced where they appear — see [languages](/en/nebula/languages).

## API

### PdfView

| Prop | Type | Default | Description |
|---|---|---|---|
| `pages` | `Reactive<readonly PdfViewPage[]>` | — | The size of each page, in order. Required. |
| `loadPage` | `(index: number, options: { signal: AbortSignal }) => string \| Promise<string>` | — | The address of a page's image. Required. |
| `label` | `Reactive<string>` | — | The list's accessible name. Required. |
| `margin` | `string` | `'100%'` | How far ahead pages are asked for, above and below. |
| `labels` | `Partial<PdfViewLabels>` | English | The words the component writes itself. |
| `class` | `Reactive<string>` | — | Merged into the list's classes. |
| `pageClass` | `string` | — | Classes of each page. |

`PdfViewPage` is `{ width, height }`.

`PdfViewLabels` and its English defaults:

| Key | Default | Placeholders |
|---|---|---|
| `page` | `Page {page} of {count}` | `{page}`, `{count}` |
| `failed` | `This page could not be shown.` | — |
| `retry` | `Retry` | — |

## Touch behaviour

The component takes no gesture: a finger scrolls as usual.

## Accessibility

The pages are a list named by `label`. Each page is named by the `page` label, which is also its image's description. A failure is announced with the page's name. "Retry" is reached with <kbd>Tab</kbd> and pressed with <kbd>Enter</kbd> or <kbd>Space</kbd>; the focus then stays on the page.

The images are pictures of the text: a screen reader cannot read their words. Offer the PDF file itself next to the view.

If you put the view in a box that scrolls, give that box `tabindex="0"` and a name, so the keyboard can scroll it.

## Before the script

The place of every page is there, at the right proportions, with no image. The pages are asked for once the script runs.
