# ScrollArea

A scroll container with scrollbars redrawn as Radix draws them: a track and a thumb you can drag, a click on the track to jump, and a `type` that decides when they show (`hover`, `scroll`, `auto`, `always`) with a `scrollHideDelay`. The scrolling itself stays native: the viewport is a real overflow box, so the wheel, touch with its momentum, the keyboard and screen readers act on it, and the component handles no wheel and no touch. Only the bar is drawn, and its thumb size and position are set by script from the viewport's scroll metrics.

Before the script runs — and on a server render — the area is a plain scrolling box with a thin native scrollbar. The native bars are hidden only once the script has mounted and drawn its own. On a touch screen the drawn bars never take a touch, so scrolling the content by touch is untouched.

`ScrollBar` is shadcn's part: put one inside a `ScrollArea` to draw a bar of that orientation. Without one, the area draws the bar of its own `orientation`.

A container only scrolls once something bounds it: give it a height — or a width, for a horizontal one.

```sh
ream nebula:add scroll-area
```

Atom · `atoms/ScrollArea.ts` · no dependencies

## Usage

<Demo name="scroll-area" />

```ts
import { html } from '@c9up/aurora'
import { ScrollArea, Separator } from '@c9up/nebula'

const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`)

ScrollArea({
  class: 'h-72 w-48 rounded-md border',
  children: html`<div class="p-4">
    <h4 class="mb-4 text-sm leading-none font-medium">Tags</h4>
    ${tags.map((tag) => html`<div class="text-sm">${tag}</div>${Separator({ class: 'my-2' })}`)}
  </div>`,
})
```

## Examples

### A list

```ts
import { html } from '@c9up/aurora'
import { ScrollArea, Separator } from '@c9up/nebula'

const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`)

ScrollArea({
  class: 'h-72 w-48 rounded-md border',
  children: html`<div class="p-4">
    <h4 class="mb-4 text-sm leading-none font-medium">Tags</h4>
    ${tags.map((tag) => html`<div class="text-sm">${tag}</div>${Separator({ class: 'my-2' })}`)}
  </div>`,
})
```

### Horizontal

shadcn's example: a row wider than the area, with a horizontal `ScrollBar` among the children. The row must be wider than the area — `w-max` — or there is nothing to scroll:

<Demo name="scroll-area-horizontal" />

```ts
import { ScrollArea, ScrollBar } from '@c9up/nebula'

ScrollArea({
  class: 'w-96 rounded-md border whitespace-nowrap',
  children: html`<div class="flex w-max gap-4 p-4">
    ${photos.map((photo) => html`<figure class="shrink-0">
      <img src="${photo.src}" alt="${photo.alt}" class="h-48 w-36 rounded-md object-cover">
      <figcaption class="text-muted-foreground pt-2 text-xs">${photo.author}</figcaption>
    </figure>`)}
  </div>${ScrollBar({ orientation: 'horizontal' })}`,
})
```

`orientation: 'horizontal'` on the area does the same without the part: it scrolls sideways, clips vertically and draws the horizontal bar.

### When the bars show

`type` picks the moment, as in Radix. `scrollHideDelay` (milliseconds, 600 by default) is how long a `hover` or `scroll` bar waits before it hides.

<Demo name="scroll-area-types" />

```ts
ScrollArea({ type: 'always', class: 'h-32', children })
ScrollArea({ type: 'scroll', scrollHideDelay: 1000, class: 'h-32', children })
```

### Both axes

For a table wider and taller than its place:

```ts
ScrollArea({ orientation: 'both', class: 'max-h-96 rounded-md border', children: wideTable })
```

### Content that changes

`children` takes an accessor:

```ts
ScrollArea({ class: 'h-64', children: () => messages().map((message) => html`<p>${message}</p>`) })
```

### The classes alone

An element that already scrolls — a `<pre>`, a dialog body — takes the same scrollbar from `scrollAreaClasses`:

```ts
import { cn, scrollAreaClasses } from '@c9up/nebula'

html`<pre class="${cn(scrollAreaClasses, 'max-h-96 rounded-md bg-muted p-4 text-sm')}">${source}</pre>`
```

## API

### ScrollArea

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | What scrolls. |
| `orientation` | `Reactive<'vertical' \| 'horizontal' \| 'both'>` | `'vertical'` | Which axis may scroll; the other is clipped. |
| `type` | `Reactive<'hover' \| 'scroll' \| 'auto' \| 'always'>` | `'hover'` | When the bars show. `hover`: while the pointer is over the area (and while it scrolls, as touch has no hover). `scroll`: while it scrolls or the pointer is on the bar. `auto`: whenever there is something to scroll. `always`: always. |
| `scrollHideDelay` | `Reactive<number>` | `600` | Milliseconds before a `hover` or `scroll` bar hides. |
| `class` | `Reactive<string>` | — | Merged last, on the root, so a conflicting utility wins. Where the height or width that bounds it goes (`h-72`, `max-h-96`: the viewport follows). |

### ScrollBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | The axis the bar follows. A bar of an axis the area clips lets that axis scroll. |
| `class` | `Reactive<string>` | — | Merged last. |

The area draws the bar of each axis it scrolls unless you place a `ScrollBar` of that orientation yourself. A `ScrollBar` may come and go with the content, such as once a table has loaded. The bar is `aria-hidden`: it duplicates what scrolling already says.

### Parts

The root is `data-slot="scroll-area"`; the scrolling element is `data-slot="scroll-area-viewport"` — the element to give a virtual list as its scroller; the bar is `scroll-area-scrollbar` with `data-orientation` and `data-state` (`visible` or `hidden`), the thumb `scroll-area-thumb`.

### With a virtual list

The viewport is the scroller. Hand it to `virtualList` through `scrollElement`, once mounted:

```ts
const list = virtualList({
  container: () => rows,
  scrollElement: () => host.querySelector('[data-slot=scroll-area-viewport]'),
  count: () => items.length,
  size: 32,
})
```

The thumb follows the list's total size as it grows or is measured.

### scrollAreaClasses

`scrollAreaClasses: string` — the classes of the native thin scrollbar (not the drawn bars), with `relative overflow-auto` and the focus ring, for an element that should scroll like a `ScrollArea` without being one.

## Accessibility

Scrolling is the browser's own: the wheel, touch, and the scroll keys — arrows, <kbd>Page Up</kbd>, <kbd>Page Down</kbd>, <kbd>Space</kbd>, <kbd>Home</kbd>, <kbd>End</kbd> — once focus is inside the area. The component handles no key itself and adds no role. Once mounted, it gives the viewport `tabindex="0"` while there is something to scroll along an axis that has a bar, so the keyboard reaches it even when it holds only text; before the script runs, that is left to browsers that make scroll containers focusable on their own. The drawn bars are not tab stops and are hidden from screen readers. On a touch screen the bars take no touch, so scrolling and its momentum stay the browser's. When the area itself has focus, it draws a ring on `:focus-visible`, as shadcn's viewport does.
