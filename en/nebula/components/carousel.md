# Carousel

A horizontally scrolling strip of slides, built on CSS scroll-snap and `scrollBy` rather than on a script that animates a transform. Native scrolling brings touch momentum, trackpad gestures, the platform's own overscroll and keyboard scrolling — everything a transform-based carousel has to rebuild and usually gets partly wrong. The browser's smooth scrolling does the animation.

The root is a `region` that announces itself as a carousel, and each slide a `group` labelled "3 of 7": a screen reader user otherwise has no way to tell how much is off-screen, since the strip running off the edge says nothing to them. When the current slide changes, a polite live region says "Slide 2 of 5".

```sh
ream nebula:add carousel
```

Organism · `organisms/Carousel.ts` · [Button](/en/nebula/components/button)

## Usage

<Demo name="carousel" />

```ts
import { html } from '@c9up/aurora'
import {
  Card, CardContent, Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious,
} from '@c9up/nebula'

Carousel({
  class: 'w-full max-w-[12rem] sm:max-w-xs',
  children: () => html`
    ${CarouselContent({
      children: Array.from({ length: 5 }, (_unused, index) =>
        CarouselItem({
          children: html`<div class="p-1">${Card({
            children: CardContent({
              class: 'flex aspect-square items-center justify-center p-6',
              children: html`<span class="text-4xl font-semibold">${index + 1}</span>`,
            }),
          })}</div>`,
        }),
      ),
    })}
    ${CarouselPrevious()}
    ${CarouselNext()}
  `,
})
```

`Carousel`'s `children` is typed `Parts`: the `() =>` is what lets the slides and the arrows find it — see [composition](/en/nebula/composition). The arrows sit outside the strip, three rem to each side: leave them room around the carousel.

## Examples

### Slides from data

Each slide claims its position as it is built, and the count is read when the labels are written, so a list mapped once is numbered "1 of 5" to "5 of 5":

```ts
import { html } from '@c9up/aurora'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, Image } from '@c9up/nebula'

Carousel({
  label: 'Gallery',
  class: 'mx-12',
  children: () => html`
    ${CarouselContent({
      children: photos.map((photo) =>
        CarouselItem({ children: Image({ src: photo.src, alt: photo.alt, layout: 'full-width' }) }),
      ),
    })}
    ${CarouselPrevious()}
    ${CarouselNext()}
  `,
})
```

Build the slides as a value, as here. Positions are only ever handed out, never taken back: slides rebuilt by an accessor would claim new positions after the old ones, and their labels would stop matching.

### Several slides per view

A slide is the full width of the strip. Give it a smaller basis to show more than one. Each slide pads its own gutter (`pl-4`), so the fraction needs no correction:

```ts
CarouselItem({ class: 'md:basis-1/2 lg:basis-1/3', children: 'One' })
```

Next and Previous scroll by one slide, so with three per view each press brings one new slide in, and scroll-snap settles the strip on a slide's edge.

### Vertical

```ts
Carousel({
  orientation: 'vertical',
  class: 'my-12',
  children: () => html`
    ${CarouselContent({ class: 'h-72', children: html`${CarouselItem({ children: 'One' })}${CarouselItem({ children: 'Two' })}` })}
    ${CarouselPrevious()}
    ${CarouselNext()}
  `,
})
```

The strip becomes a column capped at `max-h-96`, the arrows move above and below it and turn to point up and down, and the arrow keys become <kbd>↑</kbd> and <kbd>↓</kbd>. `orientation` is read once.

### Reading the current slide

`setApi` hands you the carousel's API once, while it is set up. Its `selectedIndex` and `count` are signals, so a counter is one accessor:

<Demo name="carousel-api" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Card, CardContent, Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious,
} from '@c9up/nebula'

const api = signal<CarouselApi | undefined>(undefined)

html`<div class="mx-auto max-w-[10rem] sm:max-w-xs">
  ${Carousel({
    setApi: api,
    class: 'w-full max-w-xs',
    children: () => html`
      ${CarouselContent({
        children: Array.from({ length: 5 }, (_unused, index) =>
          CarouselItem({
            children: Card({
              class: 'm-px',
              children: CardContent({
                class: 'flex aspect-square items-center justify-center p-6',
                children: html`<span class="text-4xl font-semibold">${index + 1}</span>`,
              }),
            }),
          }),
        ),
      })}
      ${CarouselPrevious()}
      ${CarouselNext()}
    `,
  })}
  <div class="py-2 text-center text-sm text-muted-foreground">${() => {
    const carousel = api()
    return carousel === undefined ? '' : `Slide ${carousel.selectedIndex() + 1} of ${carousel.count()}`
  }}</div>
</div>`
```

A signal is a setter too, so `setApi: api` stores the API directly. A part of your own inside the carousel — dots, a counter in a slide — calls `useCarousel()` during its setup and gets the same API. To run code on each change, call `api.onSelect((index) => …)`; it returns what removes the listener.

The selected slide is the one at the start of the view. The arrows and `scrollNext()` move it at once; a drag, a wheel or a swipe moves it when the strip comes to rest. With several slides in view, the last ones never start the view, so `selectedIndex` stops before `count - 1`.

## API

### Carousel

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | A `CarouselContent`, then the arrows. |
| `label` | `string` | `'Carousel'` | The region's accessible name. |
| `roleDescription` | `string` | `'carousel'` | What a screen reader calls the region. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | The scroll axis, and which arrow keys move it. |
| `setApi` | `(api: CarouselApi) => void` | — | Handed the carousel's API once, while it is set up. |
| `announcement` | `(position: number, count: number) => string` | `` `Slide ${position} of ${count}` `` | What the live region says when the selected slide changes. `position` counts from 1. |
| `class` | `Reactive<string>` | — | Merged into the region's classes. |

### CarouselApi, useCarousel

What `setApi` receives, and what `useCarousel()` returns to a part inside a `Carousel` (called outside one, it throws).

| Member | Type | Description |
|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | The carousel's axis. |
| `selectedIndex` | `ReadSignal<number>` | The slide at the start of the view, from 0. |
| `count` | `ReadSignal<number>` | How many slides the strip holds. |
| `canScrollPrev`, `canScrollNext` | `ReadSignal<boolean>` | Whether the strip can scroll back or forward. The arrows read these. |
| `scrollTo(index)` | `(index: number) => void` | Scrolls so that slide `index` starts the view. Out-of-range indexes are clamped. |
| `scrollPrev()`, `scrollNext()` | `() => void` | One slide back or forward, as the arrows do. |
| `onSelect(listener)` | `(listener: (index: number) => void) => () => void` | Calls `listener` on each change of the selected slide. Returns what removes it. |

### CarouselContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The `CarouselItem`s. |
| `class` | `Reactive<string>` | — | Merged into the scroll container's classes. |

### CarouselItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The slide's content. |
| `roleDescription` | `string` | `'slide'` | What a screen reader calls one slide. |
| `label` | `(position: number, count: number) => string` | `` `${position} of ${count}` `` | The slide's name from its position. |
| `class` | `Reactive<string>` | — | Merged into the slide's classes; `basis-*` sets how much of the strip it takes. |

### CarouselPrevious, CarouselNext

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | `'Previous slide'` / `'Next slide'` | The arrow's accessible name. |
| `variant` | `ButtonVariants['variant']` | `'outline'` | The arrow's button variant. |
| `size` | `ButtonVariants['size']` | `'icon-sm'` | The arrow's button size. |
| `class` | `Reactive<string>` | — | Merged after the button classes and the placement. |

## Accessibility

The root is `role="region"` with `aria-roledescription="carousel"` and `aria-label` from `label`. Each slide is `role="group"` with `aria-roledescription="slide"` and an `aria-label` like "3 of 7". The arrows are native `<button>`s named by `label`, and disabled at the start and at the end of the strip, read from the scroll position.

When the selected slide changes, a visually hidden live region (`aria-live="polite"`) says "Slide 2 of 5", as the WAI-ARIA carousel pattern asks of a carousel that does not rotate on its own. Scrolling moves no focus and changes no markup, so nothing else would be announced. The region is empty on load, so nothing is read before the first change.

The scroll container is focusable (`tabindex="0"`), so the strip can be reached and scrolled from the keyboard even without the arrows.

| Key | Action |
|---|---|
| <kbd>←</kbd> / <kbd>→</kbd> | Scroll back / forward by one slide (horizontal). |
| <kbd>↑</kbd> / <kbd>↓</kbd> | The same, when `orientation` is `vertical`. |

The keys are handled on the whole region, so they work with focus on the strip, on an arrow, or on anything inside a slide — a text field in a slide included, whose caret the arrows then no longer move.

Every built-in text is a prop — `label`, `roleDescription` and `announcement(position, count)` on `Carousel`, `roleDescription` and `label(position, count)` on `CarouselItem`, `label` on each arrow: see [languages](/en/nebula/languages).
