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

`setApi` hands you the carousel's API once, when it is mounted and measured. Its `selectedIndex` and `count` are signals, so a counter is one accessor:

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

### Options

`opts` takes the embla options a scroll strip can honour. It is read once.

| Option | Effect |
|---|---|
| `loop` | The last slide goes on to the first, and back, with no rewind. |
| `align` | Where the selected slide sits in the view: `'start'` (default), `'center'` or `'end'`. It sets the slides' `snap-start`, `snap-center` or `snap-end`. |
| `slidesToScroll` | How many slides an arrow moves: a number, or `'auto'` for as many as fit in the view. |
| `startIndex` | The snap shown first, with no animation. |
| `dragFree` | No snapping: the strip rests where the gesture ends, and the selection follows. |

A snap is a place the strip rests at. There is one every `slidesToScroll` slides, and, without `loop`, the ones past the end of the strip are merged into the last reachable one, as embla trims them: five slides in a view of three have three snaps, and `selectedIndex` goes up to 2 (`snapCount` is 3, `count` is 5).

### Loop

<Demo name="carousel-loop" />

```ts
Carousel({ opts: { loop: true }, children: () => html`…` })
```

Once the script has run, the strip is padded with a copy of the slides on each side. Those copies are `aria-hidden` and `inert`, and a screen reader never meets them. An arrow past the last slide scrolls on into the copy of the first; when the scroll rests, the strip jumps by one lap to the real slide, which looks exactly the same, so the strip never scrolls back across itself. Without script the strip is the plain snap strip, with no copies and the two arrows at its edges.

Limits: the copies are taken once, when the carousel mounts, so a slide added later is not looped, and a copy is a snapshot of its slide: a listener or a reactive text in a slide does not run in the copy.

### Autoplay

<Demo name="carousel-autoplay" />

```ts
import { Carousel, CarouselContent, CarouselNext, CarouselPlayPause, CarouselPrevious } from '@c9up/nebula'

Carousel({
  opts: { loop: true },
  autoplay: { delay: 2500 },
  children: () => html`
    ${CarouselContent({ children: slides })}
    ${CarouselPrevious()}
    ${CarouselNext()}
    ${CarouselPlayPause()}
  `,
})
```

The strip moves one step each `delay` milliseconds (4000 by default), from the end back to the first slide, or round the loop. It holds, and resumes, while the pointer is over the carousel (`pauseOnHover`) or focus is inside it (`pauseOnFocus`). A press on the strip or an arrow key stops it for good (`stopOnInteraction`), until `CarouselPlayPause` or `api.play()` starts it again. It never starts, and stops if the preference turns on, under `prefers-reduced-motion: reduce`. It waits while the page is hidden.

Always add a `CarouselPlayPause`: moving content that starts on its own must be stoppable (WCAG 2.2.2). Its name says what a press does ("Pause autoplay", then "Start autoplay").

### shadcn's API example

shadcn's `carousel-api` example runs as written, with embla's method names:

<Demo name="carousel-embla-api" />

```ts
Carousel({
  setApi: (api) => {
    count(api.scrollSnapList().length)
    current(api.selectedScrollSnap() + 1)
    api.on('select', () => current(api.selectedScrollSnap() + 1))
  },
  children: () => html`…`,
})
```

`setApi` is called once the carousel is mounted and measured, so `scrollSnapList()` already holds the snaps.

## API

### Carousel

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | A `CarouselContent`, then the arrows. |
| `label` | `string` | `'Carousel'` | The region's accessible name. |
| `roleDescription` | `string` | `'carousel'` | What a screen reader calls the region. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | The scroll axis, and which arrow keys move it. |
| `opts` | `CarouselOptions` | — | Embla's options, read once: `loop`, `align` (`'start' \| 'center' \| 'end'`), `slidesToScroll` (a number or `'auto'`), `startIndex`, `dragFree`. |
| `autoplay` | `boolean \| number \| CarouselAutoplayOptions` | — | Rotate on its own: `true`, a delay in milliseconds, or `{ delay, pauseOnHover, pauseOnFocus, stopOnInteraction, playOnInit, stopOnLastSnap }` (defaults `4000`, `true`, `true`, `true`, `true`, `false`). Never starts under `prefers-reduced-motion`. |
| `setApi` | `(api: CarouselApi) => void` | — | Handed the carousel's API once, when it is ready (mounted and measured). |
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
| `snapCount` | `ReadSignal<number>` | How many snaps the strip has. `slidesToScroll` and the end of the strip shape them, so it can be below `count`. |
| `isPlaying` | `ReadSignal<boolean>` | Whether the autoplay is on. A hover or the focus holds it without turning it off. |
| `selectedScrollSnap()` | `() => number` | Embla's name for the selected snap, from 0. |
| `scrollSnapList()` | `() => number[]` | Each snap's place along the strip, from 0 to 1. Its `length` is the number of snaps. |
| `on(event, listener)`, `off(event, listener)` | `(event: 'select' \| 'settle', listener: (api: CarouselApi) => void) => CarouselApi` | Embla's listeners: `select` when the selected snap changes, `settle` when the strip comes to rest. |
| `scrollTo(index, jump?)` | `(index: number, jump?: boolean) => void` | `jump` skips the animation. |
| `play()`, `stop()` | `() => void` | Start or stop the autoplay (a no-op without the `autoplay` prop). |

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

### CarouselPlayPause

The button that stops and restarts the autoplay. It is hidden until the script runs (without script nothing rotates) and disabled under `prefers-reduced-motion`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `pauseLabel` | `string` | `'Pause autoplay'` | Its name while the carousel rotates. |
| `playLabel` | `string` | `'Start autoplay'` | Its name while it is stopped. |
| `variant` | `ButtonVariants['variant']` | `'outline'` | The button variant. |
| `size` | `ButtonVariants['size']` | `'icon-sm'` | The button size. |
| `class` | `Reactive<string>` | — | Merged after the button classes and the placement (above the strip, at its right). |

## Accessibility

The root is `role="region"` with `aria-roledescription="carousel"` and `aria-label` from `label`. Each slide is `role="group"` with `aria-roledescription="slide"` and an `aria-label` like "3 of 7". The arrows are native `<button>`s named by `label`, and disabled at the start and at the end of the strip, read from the scroll position.

When the selected slide changes, a visually hidden live region (`aria-live="polite"`) says "Slide 2 of 5", as the WAI-ARIA carousel pattern asks of a carousel that does not rotate on its own. Scrolling moves no focus and changes no markup, so nothing else would be announced. The region is empty on load, so nothing is read before the first change.

While the carousel rotates, the live region is `aria-live="off"`: a new slide every few seconds would talk over the reader. It turns polite again as soon as a hover or the focus holds the rotation, and when the rotation stops, so the current slide is announced only when a person is the one moving it. `CarouselPlayPause` is a native `<button>` named by what it does; it is disabled under `prefers-reduced-motion`, where nothing rotates.

The scroll container is focusable (`tabindex="0"`), so the strip can be reached and scrolled from the keyboard even without the arrows.

| Key | Action |
|---|---|
| <kbd>←</kbd> / <kbd>→</kbd> | Scroll back / forward by one slide (horizontal). |
| <kbd>↑</kbd> / <kbd>↓</kbd> | The same, when `orientation` is `vertical`. |

The keys are handled on the whole region, so they work with focus on the strip, on an arrow, or on anything inside a slide — a text field in a slide included, whose caret the arrows then no longer move.

Every built-in text is a prop — `label`, `roleDescription` and `announcement(position, count)` on `Carousel`, `roleDescription` and `label(position, count)` on `CarouselItem`, `label` on each arrow: see [languages](/en/nebula/languages).
