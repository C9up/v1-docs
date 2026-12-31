# ImageView

An image to zoom into and move around, inside a frame: a plan, a scan, a photo whose details matter. At scale 1 the whole image shows, and it never gets smaller. A zoomed image cannot be dragged out of its frame.

For an image that is only looked at, an `<img>` is enough. For the pages of a document, see [PdfView](/en/nebula/components/pdf-view).

```sh
ream nebula:add image-view
```

Organism · `organisms/ImageView.ts`, `lib/zoom.ts` · [Button](/en/nebula/components/button)

## Usage

<Demo name="image-view" />

```ts
import { ImageView } from '@c9up/nebula'

ImageView({
  src: '/plans/ground-floor.png',
  alt: 'Ground floor plan',
})
```

`alt` is required: it describes the image and names the frame. Say what the image shows.

## Examples

### The size of the frame

The frame is as wide as its container and `h-96` tall. `class` changes that; the image fits inside, whatever its proportions.

```ts
ImageView({
  src: '/plans/ground-floor.png',
  alt: 'Ground floor plan',
  class: 'h-[70dvh]',
})
```

### Changing the image

`src` and `alt` may be signals. A new `src` shows the new image whole.

```ts
import { signal } from '@c9up/aurora'

const floor = signal({ src: '/plans/0.png', alt: 'Ground floor plan' })

ImageView({
  src: () => floor().src,
  alt: () => floor().alt,
})
```

### Following the scale

`onScaleChange` receives each new scale, from 1 to `maxScale`. It is called during a gesture too, many times a second: keep it cheap.

```ts
const scale = signal(1)

ImageView({
  src: '/plans/ground-floor.png',
  alt: 'Ground floor plan',
  maxScale: 4,
  onScaleChange: (value) => scale(value),
})
```

### Without buttons

`controls: false` hides the three buttons. Gestures and keys still work. Keep the buttons unless you offer another way to zoom: not everyone can pinch or double click.

```ts
ImageView({
  src: '/plans/ground-floor.png',
  alt: 'Ground floor plan',
  controls: false,
})
```

### Language

```ts
ImageView({
  src: '/plans/rez.png',
  alt: 'Plan du rez-de-chaussée',
  labels: {
    zoomIn: 'Agrandir',
    zoomOut: 'Réduire',
    reset: 'Image entière',
    hint: 'Plus et moins agrandissent et réduisent, 0 montre l’image entière, les flèches déplacent une image agrandie.',
  },
})
```

See [languages](/en/nebula/languages).

## API

### ImageView

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `Reactive<string>` | — | The image's address. Required. |
| `alt` | `Reactive<string>` | — | What the image shows; also names the frame. Required. |
| `maxScale` | `number` | `8` | The largest scale. Never under 1. |
| `controls` | `boolean` | `true` | The zoom in, zoom out and whole image buttons. |
| `labels` | `Partial<ImageViewLabels>` | English | The words the component writes itself. |
| `onScaleChange` | `(scale: number) => void` | — | Called with each new scale. |
| `class` | `Reactive<string>` | — | Merged into the root's classes, which give the frame its size (`h-96 w-full`). |

`ImageViewLabels` and its English defaults:

| Key | Default |
|---|---|
| `zoomIn` | `Zoom in` |
| `zoomOut` | `Zoom out` |
| `reset` | `Whole image` |
| `hint` | `Plus and minus zoom, 0 shows the whole image, the arrow keys move a zoomed image.` |

## Touch and mouse behaviour

| Gesture | Action |
|---|---|
| Two fingers | Zooms around the point between them, and moves at the same time. |
| One finger, mouse drag | Moves a zoomed image. |
| Double tap, double click | Goes to 2.5 around that point (or to `maxScale` if it is lower); from a zoomed image, back to the whole image. |
| <kbd>Ctrl</kbd> or <kbd>Cmd</kbd> + wheel, trackpad pinch | Zooms around the pointer. |
| Wheel alone | Scrolls the page. |

At scale 1, one finger on the image scrolls the page as anywhere else. Once the image is zoomed, that finger moves the image and no longer scrolls the page: leave some room around a tall frame on a phone.

## Accessibility

The frame is a focusable group named by `alt`, described by `hint`. Once the scale has stopped changing, it is announced as a percentage. The buttons at a limit are marked `aria-disabled` and keep the focus.

| Key, on the frame | Action |
|---|---|
| <kbd>+</kbd> or <kbd>=</kbd> | Zooms in. |
| <kbd>-</kbd> or <kbd>_</kbd> | Zooms out. |
| <kbd>0</kbd> | Shows the whole image. |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> | On a zoomed image, shows what lies that way. At scale 1 they scroll the page. |
| <kbd>Shift</kbd> + arrow | Moves four times as far. |

## Before the script

The image shows whole, with no button and no focusable frame.
