# AspectRatio

A box that keeps its width-to-height ratio as its width changes: a photo in a grid, a video frame, a map. No JavaScript measures it: the height comes from an empty SVG whose `viewBox` carries the ratio, and an SVG at full width is exactly as tall as its viewBox says. The ratio is any number, so it cannot be a utility class, and it is not a `style` attribute either — a Content-Security-Policy without `'unsafe-inline'` blocks those, and a style set by script only lands once the page hydrates. A `viewBox` is in the server's markup and no policy touches it, so the box has its height from the first paint.

The wrapper is `relative w-full`: its width comes from its container and its height from the ratio. The content sits in a box laid `absolute inset-0` over it, and that box is the one `class` styles, as in Radix: a background or a radius covers exactly the ratio's box, and `flex items-center justify-center` centres the content. The content fills it with `size-full`, or positions itself `absolute inset-0` too. To size the whole thing, size its container.

```sh
ream nebula:add aspect-ratio
```

Atom · `atoms/AspectRatio.ts` · no dependencies

## Usage

<Demo name="aspect-ratio" />

```ts
import { html } from '@c9up/aurora'
import { AspectRatio } from '@c9up/nebula'

html`<div class="w-full max-w-sm">
  ${AspectRatio({
    ratio: 16 / 9,
    class: 'rounded-lg bg-muted',
    children: html`<img
      src="/photo.webp"
      alt="Photo"
      class="size-full rounded-lg object-cover grayscale dark:brightness-20"
    >`,
  })}
</div>`
```

## Examples

### Squares in a grid

`ratio` defaults to `1`. With `object-cover`, photos of any shape line up as a grid of squares:

```ts
html`<div class="grid grid-cols-3 gap-2">
  ${photos.map((photo) => AspectRatio({
    class: 'bg-muted overflow-hidden rounded-md',
    children: html`<img src="${photo.src}" alt="${photo.alt}" class="h-full w-full object-cover">`,
  }))}
</div>`
```

### An embedded frame

An `<iframe>` has an intrinsic size of its own; positioned `absolute inset-0`, it fills the box instead:

```ts
AspectRatio({
  ratio: 16 / 9,
  class: 'bg-muted rounded-lg',
  children: html`<iframe src="/embed/tour" title="Product tour" class="absolute inset-0 h-full w-full rounded-lg"></iframe>`,
})
```

### Following a choice

`ratio` takes an accessor, so a preview can switch between portrait and landscape:

```ts
import { signal } from '@c9up/aurora'

const portrait = signal(false)

AspectRatio({
  ratio: () => (portrait() ? 3 / 4 : 4 / 3),
  class: 'bg-muted rounded-lg',
  children: preview,
})
```

## API

### AspectRatio

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | What the box holds. |
| `ratio` | `Reactive<number>` | `1` | Width divided by height: `16 / 9` for widescreen, `1` for a square. A value that is not a positive finite number counts as `1`. |
| `class` | `Reactive<string>` | — | Merged last into the content box's classes (`data-slot="aspect-ratio"`), so a conflicting utility wins. |

## Accessibility

The box has no role and says nothing: what it holds carries the meaning. An `<img>` inside needs its `alt`, an `<iframe>` its `title`.
