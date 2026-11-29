# Bento

A grid of tiles of different sizes: one wide, one tall, a few small ones, each with a visual on top and a title below it. Landing pages use it to show a product's features. shadcn does not ship one; the shape follows [Magic UI's BentoGrid](https://magicui.design/docs/components/bento-grid) (MIT), split into parts as [Card](/en/nebula/components/card) is.

`BentoGrid` sets the columns, the row height and the gap. Each `BentoItem` says how many columns and rows it spans. The grid reads its own width, not the window's: below 36rem it has one column, from 36rem `columns`, and from 56rem the `wide` values. It works the same in a page, a sidebar layout or a dialog.

```sh
ream nebula:add bento
```

Molecule · `molecules/Bento.ts` · no dependencies

## Usage

<Demo name="bento" />

```ts
import { html } from '@c9up/aurora'
import {
  ArrowRightIcon,
  BellIcon,
  BentoGrid,
  BentoItem,
  BentoItemDescription,
  BentoItemFooter,
  BentoItemHeader,
  BentoItemIcon,
  BentoItemMedia,
  BentoItemTitle,
  buttonVariants,
  CalendarIcon,
  FileCodeIcon,
  FolderIcon,
  GlobeIcon,
  SearchIcon,
} from '@c9up/nebula'

const learnMore = () => html`<span class="${buttonVariants({ variant: 'link', size: 'sm', class: 'px-0' })}">
  Learn more${ArrowRightIcon({ class: 'rtl:rotate-180' })}
</span>`
// The visuals rise a little on hover; BentoItemMedia fades their bottom.
const lift = 'px-4 pt-4 transition-transform duration-300 ease-out group-hover/bento-item:-translate-y-1 motion-reduce:transition-none'

const files = html`<div class="${`grid grid-cols-3 gap-2 ${lift}`}">
  ${['q3.pdf', 'logo.svg', 'notes.md'].map(
    (name) => html`<div class="flex items-center gap-1.5 rounded-lg border bg-muted/40 px-2.5 py-2">
      ${FileCodeIcon({ class: 'size-4 shrink-0 text-muted-foreground' })}
      <span class="text-xs font-medium">${name}</span>
    </div>`,
  )}
</div>`

const notifications = html`<div class="${`flex flex-col gap-2 ${lift}`}">
  ${[
    ['Anna shared a file', '2 min'],
    ['Leo mentioned you', '15 min'],
    ['Mia left a comment', '1 h'],
    ['New sign-in', '3 h'],
  ].map(
    ([text, time]) => html`<div class="flex items-center gap-3 rounded-lg border bg-background px-3 py-2">
      ${BellIcon({ class: 'size-4 shrink-0 text-muted-foreground' })}
      <span class="flex-1 text-sm">${text}</span>
      <span class="shrink-0 text-xs text-muted-foreground">${time}</span>
    </div>`,
  )}
</div>`

const languages = html`<div class="${`flex flex-wrap gap-2 ${lift}`}">
  ${['English', 'Français', 'Deutsch', 'Español', '日本語'].map(
    (name) => html`<span class="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">${name}</span>`,
  )}
</div>`

const calendar = html`<div class="${`grid grid-cols-7 gap-1 text-center text-xs ${lift}`}">
  ${'SMTWTFS'
    .split('')
    .map((day) => html`<span class="text-muted-foreground">${day}</span>`)}
  ${Array.from({ length: 14 }, (_, index) => index + 1).map(
    (day) => html`<span class="${day === 11 ? 'rounded-md bg-primary py-0.5 text-primary-foreground' : 'py-0.5'}">${day}</span>`,
  )}
</div>`

const search = html`<div class="${`flex flex-col gap-1 ${lift}`}">
  <div class="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm">
    ${SearchIcon({ class: 'size-4 text-muted-foreground' })}
    <span>invoices 2026</span>
  </div>
  ${['Q1 invoices.pdf', 'Q2 invoices.pdf'].map(
    (name) => html`<span class="px-3 py-1 text-sm text-muted-foreground">${name}</span>`,
  )}
</div>`

// Two columns from 36rem, three from 56rem, as Magic UI's [1, 2], [2, 1].
const tiles = [
  {
    colSpan: 1,
    rowSpan: 1,
    wide: { colSpan: 1 },
    icon: FolderIcon(),
    title: 'Save your files',
    description: 'Saved as you type.',
    media: files,
  },
  {
    colSpan: 1,
    rowSpan: 2,
    wide: { colSpan: 2, rowSpan: 1 },
    icon: BellIcon(),
    title: 'Notifications',
    description: 'Know when a file is shared.',
    media: notifications,
  },
  {
    colSpan: 1,
    rowSpan: 1,
    wide: { colSpan: 2 },
    icon: GlobeIcon(),
    title: 'Multilingual',
    description: 'Over 100 languages.',
    media: languages,
  },
  {
    colSpan: 1,
    rowSpan: 1,
    wide: { colSpan: 1 },
    icon: CalendarIcon(),
    title: 'Calendar',
    description: 'Filter your files by date.',
    media: calendar,
  },
  {
    colSpan: 1,
    rowSpan: 1,
    wide: { colSpan: 3 },
    icon: SearchIcon(),
    title: 'Full text search',
    description: 'Search all your files at once.',
    media: search,
  },
] as const

BentoGrid({
  columns: 2,
  wide: { columns: 3 },
  rowHeight: 'md',
  children: tiles.map((tile) =>
    BentoItem({
      colSpan: tile.colSpan,
      rowSpan: tile.rowSpan,
      wide: tile.wide,
      href: '#',
      children: () => html`
        ${BentoItemMedia({ children: tile.media })}
        ${BentoItemHeader({
          children: html`
            ${BentoItemIcon({ children: tile.icon })}
            ${BentoItemTitle({ children: tile.title })}
            ${BentoItemDescription({ children: tile.description })}
          `,
        })}
        ${BentoItemFooter({ children: learnMore() })}
      `,
    }),
  ),
})
```

Five tiles, in three steps. On a phone they stack. From 36rem they fill two columns, with the notifications tile two rows tall. From 56rem they take Magic UI's layout: one small and one wide tile, one wide and one small, and the search across the three columns. They are placed in the order they are written in every step. No `order-*` class and no dense packing move them, so a screen reader and the Tab key meet them in the order they appear.

## Examples

### A tile with an action

Without `href` or `onClick`, the tile is a plain `<div>`, and its footer can hold a real link or button, as in Magic UI:

```ts
import { Button } from '@c9up/nebula'

BentoItem({
  colSpan: 2,
  children: () => html`
    ${BentoItemMedia({ children: chart })}
    ${BentoItemHeader({ children: html`
      ${BentoItemTitle({ children: 'Monthly revenue' })}
      ${BentoItemDescription({ children: 'Up 12% since March.' })}
    ` })}
    ${BentoItemFooter({ children: Button({ variant: 'link', size: 'sm', class: 'px-0', children: 'Open the report', onClick: openReport }) })}
  `,
})
```

### A tile that is a button

With `onClick`, the whole tile is a `<button>`. A button may only hold inline content, so the parts render as `<span>`s and the title is not a heading. Its footer holds text, not another button:

```ts
BentoItem({
  onClick: () => openSettings(),
  children: () => html`
    ${BentoItemHeader({ children: html`
      ${BentoItemIcon({ children: Settings2Icon() })}
      ${BentoItemTitle({ children: 'Settings' })}
    ` })}
  `,
})
```

### Rows that fit their content

`rowHeight: 'auto'` sizes each row to its tallest tile instead of a fixed height. Use it for tiles of text without a visual:

```ts
BentoGrid({ columns: 4, rowHeight: 'auto', gap: 3, children: tiles })
```

### A layout for wide grids

`columns`, `colSpan` and `rowSpan` act once the grid is 36rem wide. `wide` changes them from 56rem; what it leaves out keeps its 36rem value:

```ts
BentoGrid({
  columns: 2,
  wide: { columns: 3 },
  children: html`
    ${BentoItem({ colSpan: 1, rowSpan: 2, wide: { colSpan: 2, rowSpan: 1 }, children: () => parts })}
    ${BentoItem({ colSpan: 1, wide: { colSpan: 3 }, children: () => parts })}
  `,
})
```

### A visual without the fade

The media fades out over its last 2rem, so a visual taller than the room it gets dissolves into the title instead of being cut. A photo that should keep its edge takes `fade: false`:

```ts
BentoItemMedia({ fade: false, children: html`<img src="/team.jpg" alt="" />` })
```

## API

### BentoGrid

Two elements: the outer one is the container whose width the grid and its tiles read, the inner one is the grid.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The tiles. |
| `columns` | `Reactive<1 \| 2 \| 3 \| 4 \| 5 \| 6>` | `3` | Columns once the grid is 36rem wide. Below, one column. |
| `wide` | `Reactive<BentoGridWide>` | — | `{ columns? }` from 56rem. Without it, `columns` holds there too. |
| `rowHeight` | `Reactive<'auto' \| 'sm' \| 'md' \| 'lg'>` | `'lg'` | The height of every row: `'sm'` 12rem, `'md'` 16rem, `'lg'` 22rem (Magic UI's), `'auto'` the tallest tile. |
| `gap` | `Reactive<2 \| 3 \| 4 \| 6 \| 8>` | `4` | The space between tiles, in spacing steps. |
| `class` | `Reactive<string>` | — | On the outer element, the box the page sizes and places. |
| `id` | `string` | — | The outer element's `id`. |

### BentoItem

A tile: a card surface, a light tint on hover, and its parts stacked at its bottom edge.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The parts, in `() =>`: they read from the tile whether it is a link, a button or a `<div>`. |
| `colSpan` | `Reactive<1 \| 2 \| 3 \| 4 \| 5 \| 6>` | `1` | Columns spanned once the grid is 36rem wide. |
| `rowSpan` | `Reactive<1 \| 2 \| 3 \| 4>` | `1` | Rows spanned once the grid is 36rem wide. |
| `wide` | `Reactive<BentoItemWide>` | — | `{ colSpan?, rowSpan? }` from 56rem. What it leaves out keeps `colSpan` and `rowSpan`. |
| `href` | `string` | — | Makes the tile an `<a>` to this address. Wins over `onClick`. |
| `onClick` | `(event: MouseEvent) => void` | — | Makes the tile a `<button>`. |
| `class` | `Reactive<string>` | — | Merged last, so a conflicting utility wins. |
| `id` | `string` | — | The element's `id`. |

### BentoItemMedia

The visual at the top of the tile. It takes the room the header and footer leave, and its last 2rem fade out, so what overflows dissolves instead of being cut. An `<img>` placed directly in it covers it.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The visual. |
| `label` | `string` | — | What the visual shows, for a screen reader. Without it the media is decorative and hidden from assistive technology. |
| `fade` | `Reactive<boolean>` | `true` | Fades the last 2rem towards the title. `false` keeps a hard edge. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### BentoItemHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | `BentoItemIcon`, `BentoItemTitle` and `BentoItemDescription`, stacked. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### BentoItemIcon

A 48 px icon in the muted colour, which shrinks to 75% when the tile is hovered. Hidden from assistive technology: the title says what the tile is.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | An icon. An icon without a `size-*` class fills the box. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### BentoItemTitle

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The title, in the heading font. |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | The heading level, read once. In a button tile the title is a `<span>`. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. A link or button tile gets one by default, and is named by it. |

### BentoItemDescription

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | A sentence under the title, small and muted. A `<p>`, or a `<span>` in a button tile. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. A link or button tile gets one by default, and is described by it. |

### BentoItemFooter

Folded to no height until the tile is hovered or holds the focus. Unfolding lifts the header, as in Magic UI.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | An action. In a link or button tile, text only: a link or button inside another one is invalid. |
| `class` | `Reactive<string>` | — | On the row that holds the action. |
| `id` | `string` | — | The footer's `id`. |

## Accessibility

A tile with `href` is a link and a tile with `onClick` a button: the browser gives them the Tab key, Enter (and Space for the button), and nova's focus ring. Their accessible name is the title (`aria-labelledby`) and their description is the description (`aria-describedby`), so a screen reader says "Save your files, link" and not every word in the tile.

The footer is folded, never hidden: its action stays in the tab order, and focusing it unfolds it. A touch screen cannot hover, so there the footer is always unfolded (`pointer-coarse`). With reduced motion the footer, the icon and the tint change without a transition.

The icon is decorative. The media is decorative unless it has a `label`; decorative media is hidden from screen readers, so put nothing focusable in it.

The grid is a `<div>` with no role: a screen reader does not announce it as a list.
