# Styles and screens

This guide covers styles, screens, lists and images:

- Styles
- Fonts
- Screens
- Menus and dialogs
- Long lists
- Images and vector drawings

## Styles

The app's classes are its Tailwind classes, styled by its own Tailwind build.
`ream android:*` runs Tailwind over the app (its `mobile.css`) and compiles
the output into a style table: every rule with its values resolved against
the theme — lengths in px, colours light and dark — and only what classes
compose at run time left open (`--tw-shadow`, `--tw-leading`…). The table
travels in the JS bundle.

Orbit applies it as a browser applies the stylesheet: rules matched by class,
cascaded by specificity and order, the base layer's element rules included
(a component set's `* { border-color }`, `body { background; color }` on the
root), custom properties resolved. Variants are conditions on orbit's own
tree, followed when they change:

- an attribute of the element: `data-[state=open]:`, `aria-invalid:`,
  `disabled:` (aurora's `?disabled`), `[class*=…]`;
- `dark:` and the theme's dark values, through `colorScheme('dark')`;
- an ancestor (`group-data-[…]:`), a previous sibling (`peer-checked:`), the
  element's children and descendants (`*:`, `space-y-*`, `[&_svg]:size-4`);
- what the element contains (`has-[>svg]:`, `has-checked:`, `group-has-[…]:`,
  `peer-has-[…]:`): a child (`>`) or a descendant matching a tag, classes,
  attributes, `:checked` or `:disabled`;
- its place among its siblings (`first:`, `last:`, `only:`, `odd:`, `even:`,
  `nth-3:`, `first-of-type:`…), followed as a list grows or is reordered;
- the viewport's width (`sm:`, `md:`).

```ts
import { colorScheme, unknownClasses } from '@c9up/orbit'

colorScheme('dark')          // dark: variants and the theme's dark values
console.log(unknownClasses)  // classes the app's stylesheet does not have
```

Text gets its line height (`leading-*`, and a size's own) as CSS's line box —
every line exactly that tall, the glyphs centred — and its exact weight.

On Android, text sizes and line heights follow the font size the user set in
the system settings, as React Native's text does: a `text-base` of 16px is
16sp, larger when the user asks for larger text. The layout grows with the
text, so leave room for it rather than fixing a height around a line.
Changing that setting, the display size or the language keeps the app
running: typed text, caret, focus and scroll position stay where they were.

### Grids and gradients

A `grid` lays out as in the browser: `grid-cols-*` and `grid-rows-*` with
lengths, percentages, `fr`, `minmax()` and `repeat()` (`auto-fill` and
`auto-fit` included), `col-*` and `row-*`, `grid-flow-*`, and the
`justify-items-*` and `place-*` alignments.

Linear gradients are drawn: `bg-linear-to-*`, `bg-linear-<angle>`, `from-*`,
`via-*`, `to-*` and their positions (`from-10%`), up to 32 stops. A stop placed
in a length (`10px`) is not.

### An element's own style

`style="…"` takes the CSS properties the classes read, and wins over them;
colours are written `#…`, `rgb()` or `hsl()`. A style object,
`style=${{ … }}`, takes values, getters and, for the first row below, motion
values. Each property costs what it touches:

| Property | Cost of a change |
|---|---|
| `opacity`, `translateX`, `translateY`, `scale`, `visible` | applied by the host: no layout, no redraw |
| `backgroundColor`, `borderColor`, `borderRadius` | a redraw |
| `width`, `height`, `padding`, `margin`, `gap`, `top`… | a layout |

`null` gives the property back to the classes. A style object has no effect on
a `span` inside a text.

```ts
const progress = signal(0)
html`<div class="h-2 bg-primary" style=${{ width: () => progress() * 2 }}></div>`
```

## Fonts

The app uses the fonts its stylesheet declares:

```css
@font-face {
  font-family: 'Inter';
  src: url('/fonts/inter.woff2');
  font-weight: 400;
}
```

With ream-cli 0.3.26 or later, `ream android:*` looks for the file in the
[`mobile.assets`](/en/mobile/building) folder by the end of its path, here
`fonts/inter.woff2`, and puts it in the APK. WOFF and WOFF2 files are decoded.
When no file is found, the build warns and the text falls back to the system
font. A weight without a file takes the nearest one.

Like any asset, a new font reaches phones with a store build, not with an
over-the-air update.

## Screens

A stack of screens, each an aurora component:

```ts
import { createStack, useScreen } from '@c9up/orbit'

export const App = component(() => html`${createStack(Home)}`)

const Home = component(() => {
  const screen = useScreen()
  return html`<div @click=${() => screen.push(Detail, { id: 3 })}>…</div>`
})
```

- `push(Screen, props)` shows a screen on top, `pop()` ends the top one,
  `replace(Screen, props)` swaps it. The Android back button and back gesture
  pop the innermost stack shown; with nothing to pop, the app goes back as any
  Android app does.
- A covered screen stays built — its views laid out (a scroll view keeps its
  offset), its signals and effects running — and is hidden once covered.
  `screen.focused()` is true while a screen is the one shown; an effect that
  should pause reads it.
- A popped or replaced screen ends at once: its effects stop and its
  `onUnmount` runs; its views go when its transition is over.
- Transitions play on the UI thread: the new screen slides in from the right
  edge while the covered one drifts left (`transition: 'none'` switches at
  once; `duration`, default 300 ms).
- A screen sees what was provided around its stack (`provide` / `inject`), even
  one pushed long after; a stack can sit in a screen (a tab with its own
  history).

## Menus and dialogs

`overlay(content, { at })` shows a template above the app, outside any scroll
or clipping, and returns the function that closes it. `watchBox(id, listener)`
tells where an element is, each time it moves:

```ts
import { overlay, type Place, watchBox } from '@c9up/orbit'
import { component, html, onUnmount, signal } from '@c9up/aurora'

const More = component(() => {
  const at = signal<Place | null>(null)
  let close = () => {}

  const open = () => {
    close()
    const stop = watchBox('more', (box) => at(box && { x: box.x, y: box.y + box.height }))
    const offBackdrop = overlay(() => html`<div class="h-full w-full" @click=${() => close()}></div>`)
    const offMenu = overlay(() => html`<div class="rounded-md bg-card p-4">…</div>`, { at })
    close = () => {
      stop()
      offMenu()
      offBackdrop()
      close = () => {}
    }
  }
  onUnmount(() => close())

  return html`<button id="more" @click=${open}>More</button>`
})
```

- Without `at`, the layer covers the window and takes every press: a dialog, or
  the backdrop that closes the menu above.
- While `at()` is `null`, the layer is laid out but does not show, so `boxOf`
  can measure it before you place it.
- A layer does not close with the component that opened it: close it from
  `onUnmount`.

`onPressOutside` reports mouse presses only: on a phone, use the backdrop.

## Long lists

`each(items, key, render, { lazy: { estimate, overscan, from } })` builds only
the rows intersecting its scroll view's viewport, plus `overscan` dp on each
side, between two spacers standing for the others at their measured heights
(`estimate` for a row not shown yet). It picks its rows with aurora's own
window math, so a list behaves as on the web; `from: 'end'` starts at the
bottom and follows new rows while the reader is there — a conversation.

`reveal(id, key)` scrolls to the row with that key in the lazy list the element
`id` holds, and builds it if needed. `revealEnd(id)` goes to the end,
`scrollTo(id, y)` to a position, and `watchScroll(id, listener)` follows it. See
the [reference](/en/mobile/orbit/api#layers-and-scrolling).

## Images and vector drawings

`<img src>` takes `https://` URLs, `file:` and `content://` paths, `asset:`
files bundled with the app and bytes handed over from JS; it is decoded off the
UI thread at the size it is shown, and `object-*` sets its fit. An address
written in the template that orbit will not load (`http:`, `data:`, `//host/…`)
throws. One that comes from data, such as a user's avatar, shows nothing for
that image and goes to `mount`'s `onError`; the rest of the screen is shown.
A bare path, such as `sprites/koala.png`, is an `asset:` file: the app ships
it from the folder `mobile.assets` names ([Building the app](/en/mobile/building)).

Pixel art scaled up stays sharp with `[image-rendering:pixelated]` (Tailwind has
no utility for it): every source pixel is drawn as a block of one colour, still,
moved by `motion` or clipped by `overflow-hidden`, on the phone as in the
browser. `crisp-edges` is drawn the same way. Without it, a scaled image is
smoothed.

```ts
html`<img src="sprites/koala.png" class="size-96 [image-rendering:pixelated]" />`
```

A sprite cut from an atlas is one `<img>` with `object-view-box`: `xywh(x y w
h)` or `inset(top right bottom left)`, in the image's own pixels, shows that
rectangle as if it were the whole image, and `object-*` fits it to the box.
Every sprite cut from the same file shares one decoded copy of it, and showing
another rectangle only draws again: change the class to animate a sprite.
Chromium draws `object-view-box` too.

```ts
html`<img
  src="sprites/atlas.png"
  class="size-16 [image-rendering:pixelated] [object-view-box:xywh(16px_0_16px_16px)]"
/>`
```

The other way, the whole atlas placed in an `overflow-hidden` box
(`absolute max-w-none` and negative `left` / `top`), costs the same: on a Pixel 7
emulator, 20 sprites of one atlas, each moved by its own `motion` values, take
about 0.3 ms of UI thread and 0.5 ms of render thread per frame either way, and
hold 60 Hz. `object-view-box` needs one view instead of two and no offsets.

`<svg>` becomes a vector view. orbit-host reads the drawing — path data with
every command, `rect` (rounded), `circle`, `ellipse`, `line`, `polyline`,
`polygon`, `g`, `transform`, `fill` / `stroke` and their opacities — and the
platform replays plain paths scaled to the box. `currentColor` paints with the
text colour around it, so an icon takes the colour of the text it sits in;
`shape-rendering="crispEdges"` keeps a QR code's modules pure black and white.
A value the host cannot read does not stop the screen. A number that is not
finite (`NaN` from `0 / 0`) counts as absent. Path data and `points` are drawn
up to their first error. A shape whose `transform` or paint cannot be read is
left out. Each goes to `onError` as `E_ORBIT_SVG_VALUE`.
