# VirtualGrid

A grid of cards or pictures of any length, a gallery or a catalogue, with as many columns as the width holds. shadcn has no equivalent: it is nebula's own.

`VirtualGrid` lays the items out in rows, and its rows are a [virtual list](/en/nebula/virtualization): the demo below holds 100,000 photos and builds a few dozen cells. Resize the window: the columns follow, and the photo at the top stays in view.

```sh
ream nebula:add virtual-grid
```

Organism · `organisms/VirtualGrid.ts` · `primitives/virtualList.ts`, `primitives/direction.ts`

## Usage

<Demo name="virtual-grid" :min-height="480" />

```ts
import { html } from '@c9up/aurora'
import { VirtualGrid } from '@c9up/nebula'

html`${VirtualGrid<Photo>({
  items: photos,
  minItemWidth: 180,
  label: 'Photos',
  onActivate: (photo) => open(photo),
  render: (photo) => html`<img src="${photo.url}" alt="${photo.alt}" class="aspect-square w-full rounded-lg object-cover" />`,
})}`
```

## Columns

`minItemWidth` is the narrowest a cell may be: the grid holds as many cells of that width as fit, the gap between them counted, and shares what is left among them. A `ResizeObserver` works the number out again when the grid's width changes, and the item that was at the top of the view stays there. A grid with no width (in a hidden tab) keeps the columns it had.

The gap is the CSS variable `--grid-gap`, `--spacing(4)` by default, set on the root: `class: '[--grid-gap:--spacing(2)]'` narrows it. The height is the root's too, `h-[32rem]` by default.

A short last row keeps its cells the width of the others: empty shares fill it.

## Rows

A row is as tall as its tallest cell, measured once built, so cells of different heights are fine. `rowHeight` is the estimate used for the rows not built yet, the gap included: the closer it is, the steadier the scrollbar. Pass a new array to `items` (or a signal) to change the list: the cells whose `itemKey` stays keep their DOM. The active cell follows its item by `itemKey` when the items move; when its item is gone (or without `itemKey`), it keeps its place within the items left, so `aria-activedescendant` always names a cell that exists. An emptied grid forgets its active cell, and starts afresh once filled again.

## What it does not do

Every row is one line of cells: there is no masonry layout, with columns of uneven heights, and no cell spans two columns. The items are all in memory: a catalogue loaded page by page from a server is not covered. Selection, several cells at a time, is left to the caller, through `onActivate`.

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | The items, in reading order. |
| `render` | `(item: T, index: number) => Slot` | — | A cell's content. |
| `itemKey` | `(item: T, index: number) => string \| number` | the index | A stable key per item: its cell keeps its DOM while the item moves. |
| `minItemWidth` | `number` | `200` | The narrowest a cell may be, in pixels: it sets the number of columns. |
| `rowHeight` | `number` | `240` | A row's height before it is measured, gap included, in pixels. |
| `initialColumns` | `number` | `3` | The columns assumed until the width is read: on the server, and on the client until the grid is mounted. |
| `initialViewport` | `number` | `512` | The grid's height assumed before it is measured: it sets the rows the server renders. |
| `overscan` | `number` | `2` | Rows built beyond each edge of the view. |
| `label` | `string` | `"Grid"` | The accessible name of the grid. |
| `onActivate` | `(item: T, index: number) => void` | — | Enter, Space or a click on a cell. |
| `emptyMessage` | `Child` | `"Nothing to show."` | Shown when there is no item. |
| `class` | `string` | — | On the root. Its height is the grid's; `--grid-gap` is the gap between cells. |

## Accessibility

The grid follows the WAI-ARIA grid pattern. It takes the focus itself (`tabindex="0"`) and names the active cell with `aria-activedescendant`, so a cell that scrolls out and is dropped does not take the focus with it.

| Key | Moves to |
|---|---|
| Left and right arrows | The previous and next cell of the row (swapped in a right-to-left page). |
| Up and down arrows | The cell above and below; from a full row onto a short last one, its last cell. |
| Home, End | The first and last cell of the row. |
| Ctrl+Home, Ctrl+End | The first and last item. |
| Page Up, Page Down | A screen of rows up or down, same column. |
| Enter, Space | Activates the cell (`onActivate`). |

`aria-rowcount` and `aria-colcount` give the size of the whole grid, and each row and cell carries its `aria-rowindex` and `aria-colindex`: a screen reader says "row 4 012 of 25 000" for a row whose neighbours are not built. The empty shares of a short last row are `aria-hidden`. The active cell gets a ring only when the grid has the keyboard focus.

Give the grid a `label` that says what it holds, and give each picture its `alt`: the cell is read through its content.

## Server rendering

The server renders the first rows that fill `initialViewport`, in `initialColumns` columns, in the flow, each cell a share of its row. It sends no `style` attribute: a Content-Security-Policy without `'unsafe-inline'` accepts it. Once the script runs, the columns follow the real width.
