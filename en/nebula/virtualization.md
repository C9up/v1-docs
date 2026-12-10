# Virtualization

A list of 50,000 commits, the rows of a log, the options of a country picker: the cost of a list grows with its length. Past a few thousand elements, the page stalls on layout and style before JavaScript becomes the bottleneck. A virtual list keeps the scroll range of the whole list but builds only the items in view, plus a few on each side. The rest is empty space, reserved by giving the container the length of the whole list.

`primitives/virtualList.ts` does this with no dependency. It is the part of `@tanstack/react-virtual` that nebula needs, written against Aurora's signals: the primitive computes which items exist and where they sit, and your template renders them.

```sh
ream nebula:add virtual-list
```

Primitive · `primitives/virtualList.ts` · no dependencies

## When to use it

- **Use it** when a list can hold thousands of items, or when the number of items has no upper bound you control: a log, a history, a search with no limit.
- **Skip it** below a few hundred items. A virtual list costs absolute positioning, a fixed-height scroller and some code. A short list does not need it, and `Ctrl+F` in the browser only finds the items that exist in the page.

Ten components are built on it: [CommitGraph](/en/nebula/components/commit-graph), [Tree](/en/nebula/components/tree), [VirtualGrid](/en/nebula/components/virtual-grid), [DiffView](/en/nebula/components/diff-view), [LogView](/en/nebula/components/log-view), [DataTable](/en/nebula/components/data-table) without `pageSize`, [Command](/en/nebula/components/command#long-lists)'s `CommandItems`, [Combobox](/en/nebula/components/combobox#long-lists)'s `ComboboxItems`, [Select](/en/nebula/components/select#a-long-list)'s `SelectItems`, and [MessageScroller](/en/nebula/components/message-scroller#a-long-conversation)'s `MessageScrollerItems`. A table cannot place its rows absolutely without losing its columns, so DataTable keeps them in the flow, between two empty rows that take the height of the rows not built: `start` of the first item and `totalSize` minus the end of the last one. `MessageScrollerItems` does the same between two empty blocks: its turns stay in the flow of the log and keep its spacing.

## Example

<Demo name="virtual-list" />

```ts
import { component, each, html, onMount, onUnmount } from '@c9up/aurora'
import { virtualActive, virtualList } from '@c9up/nebula'

const Rows = component(() => {
  const count = 100_000
  let listbox: HTMLElement | null = null

  const list = virtualList({
    container: () => listbox,
    count,
    size: 36,
    initialViewport: 288,
  })
  const keys = virtualActive({
    list,
    container: () => listbox,
    count,
    id: (index) => `row-${index}`,
  })

  onMount(() => {
    listbox = document.getElementById('rows')
    list.attach()
  })
  onUnmount(() => {
    keys.destroy()
    list.destroy()
  })

  return html`
    <div id="rows" role="listbox" tabindex="0" class="relative h-72 overflow-auto"
      aria-activedescendant="${() => keys.activeDescendant()}">
      <div class="relative" .style="${() => `height:${list.totalSize()}px`}">
        ${each(list.items, (item) => item.key, (item) => html`
          <div role="option" class="absolute inset-x-0 top-0 h-9"
            id="${() => `row-${item().index}`}"
            data-index="${() => item().index}"
            aria-setsize="${count}"
            aria-posinset="${() => item().index + 1}"
            aria-selected="${() => String(keys.active() === item().index)}"
            .style="${() => `transform:translateY(${item().start}px)`}">
            Row ${() => item().index + 1}
          </div>`)}
      </div>
    </div>`
})
```

The three parts of the pattern:

- **The scroller** has a fixed height and `overflow: auto`. Here it is also the container (`container`).
- **The inner element** gets the length of the whole list, `totalSize`. That is what gives the scroll bar its real range.
- **Each item** is placed by its `start`. Use a `transform`, through a `.style` binding: a `style` attribute is blocked by a Content-Security-Policy without `'unsafe-inline'`, and a `transform` does not move the layout of the page.

## Options

| Option | Default | Description |
|---|---|---|
| `container` | — | The element the items are positioned in. Read when needed, because it mounts after the list is created. |
| `count` | — | The number of items. Pass an accessor (`() => rows().length`) to follow a signal. |
| `size` | — | The size of an item along the axis, in pixels: a number, or a function of the index. With `measure`, it is the estimate for an item not yet measured. |
| `measure` | `false` | Measure the mounted items with a `ResizeObserver` and use their real size. |
| `getKey` | the index | A stable key per index. Measurements and the anchor follow the key. |
| `scrollElement` | the container | What scrolls: the container, one of its ancestors, or `window`. |
| `orientation` | `"vertical"` | `"horizontal"` for a row of columns. |
| `direction` | the scroller's | `"rtl"` for a horizontal list in a right-to-left page. Read from the scroller's computed `direction` by `attach()` when not given; the server assumes `"ltr"` unless told. |
| `overscan` | `3` | Items built beyond each edge of the viewport. |
| `gap` | `0` | Space between two items. |
| `paddingStart`, `paddingEnd` | `0` | Space before the first item and after the last. |
| `initialViewport` | `0` | The viewport assumed before the real one is read. It sets the first window rendered by the server. |
| `initialOffset` | `0` | The scroll offset assumed before the real one is read. |
| `sticky` | — | `(index) => boolean`: the items that stick to the start of the viewport while their group is in view, such as group headings. See [Sticky items](#sticky-items). |

The handle returns `items` and `totalSize` as signals, plus `attach()`, `scrollToIndex()`, `measureElement()`, `layout()`, `viewportSize()`, `direction()` and `destroy()`. Call `attach()` once the container is in the page: before that, the list reads no DOM.

## Fixed or measured sizes

**Fixed size.** When every item has the same size, give a number. Positions are a multiplication away, and nothing is measured.

**Measured sizes.** When the content decides the size (a message, a wrapped line), turn on `measure` and give an estimate in `size`. The list observes every element of the container that carries `data-index`. For other elements, pass them to `measureElement(el)`. An item never shown keeps the estimate, so the scroll bar adjusts as items are discovered.

**Keys.** Measurements are stored by key. Give `getKey` as soon as the list can be filtered or can grow at its head: an item keeps its measured size when its index changes.

**Anchoring.** When an item above the viewport changes size, or when items are inserted at the head, the list corrects the scroll offset so the item being read does not move on screen. At the very top of the list, an item inserted at the head is in view, and it is shown.

## Scrolling to an item

```ts
list.scrollToIndex(500, { align: 'center' })
```

| `align` | Where the item lands |
|---|---|
| `"start"` | at the top of the viewport (the left edge horizontally, the right edge right to left) |
| `"center"` | in the middle |
| `"end"` | at the bottom |
| `"auto"` (default) | the smallest scroll that shows the whole item; no scroll if it is already in view |

The offset is clamped to the ends of the list. With `measure`, the items mounted by the jump get measured and may not match their estimate. The list then corrects the offset for a few frames, until the item is where it was asked to be.

## The active item, by index

`rovingFocus`, the primitive of menus and listboxes, moves the DOM focus from one item to the next. It finds them by querying the container. In a virtual list, the next item is usually not mounted: there is nothing to find, and the arrows stop at the edge of the viewport.

`virtualActive` tracks the active item by its index instead:

- The DOM focus stays on one element: the listbox, or the input of a combobox. That element carries `aria-activedescendant`, which names the active item, through `activeDescendant()`.
- The arrows, Home, End, Page Up and Page Down move the index. Page keys move by one viewport. Disabled items (`isDisabled`) are skipped, and `loop` makes the arrows wrap.
- Every move calls `scrollToIndex(index, { align: 'auto' })`, so the active item is mounted and the id that `aria-activedescendant` names exists in the page.
- Each mounted item carries `aria-setsize` (the total) and `aria-posinset` (its position from 1). A screen reader then announces "12 of 100,000", although only about fifteen items exist.

Without `container`, `virtualActive` listens to nothing. Call `handleKey(event)` from your own key handler, for instance the one of an input.

## Right to left

In a right-to-left page (Arabic, Hebrew), a horizontal list starts at the right, and the browsers count `scrollLeft` from 0 at the right edge to negative values leftwards. The list reads the scroller's `direction` when `attach()` runs, or takes `direction: "rtl"`, and then turns that negative offset into the distance from the start: `start` of an item, `scrollToIndex`, the anchor and the measurements work as they do left to right. `list.direction()`, a signal, says which one is in effect. Place each item from the right edge:

```ts
const place = (item: VirtualItem) =>
  list.direction() === 'rtl'
    ? `right:0;transform:translateX(${-item.start}px)`
    : `left:0;transform:translateX(${item.start}px)`
```

The server has no computed style: give `direction: "rtl"` so the first window it renders is placed from the right too.

## Sticky items

A group heading can stay at the top while its items scroll under it, then be pushed out by the next heading, as in a native list. Give `sticky`: the list then keeps the heading of the first item in view in `items`, even once the window has moved hundreds of items past it, and gives every sticky item a `groupSize`, the length from its start to the next sticky item (or to the end of the list). `scrollToIndex` leaves room for the heading, so an item it reaches is not hidden under it.

The browser does the sticking. Put the heading in a wrapper as long as its group, and the heading in `position: sticky` inside it: the wrapper's end is where the next heading pushes it out. The wrapper lets the clicks through to the items it lies over. Place it with `top`, not a `transform`: Chromium works out a sticky offset without an ancestor's transform, and the heading would stick in the wrong place.

```ts
item().groupSize === undefined
  ? html`<div data-index="${() => item().index}" class="absolute inset-x-0 top-0"
      .style="${() => `transform:translateY(${item().start}px)`}">…</div>`
  : html`<div class="pointer-events-none absolute inset-x-0 z-10"
      .style="${() => `top:${item().start}px;height:${item().groupSize}px`}">
      <div data-index="${() => item().index}" class="pointer-events-auto sticky top-0 bg-background">…</div>
    </div>`
```

Items laid in the flow between two spacers, as `CommandItems`, `ComboboxItems` and `SelectItems` do, need a wrapper that takes no more room than the heading: `stickyFlowMargin(items, position)` is the negative bottom margin that brings the next item built back to its own start. Those three components stick their group headings this way.

## Server rendering

The server has no viewport. `initialViewport` stands in for it: the server renders the first window, and the client, built with the same options, starts from the same window. Hydration takes over the server's items without rebuilding them and without moving the scroll. The real viewport is read when `attach()` runs, and the window then grows if the screen is taller. A scroller that is not laid out — a hidden tab, `display: none` — reads a viewport of 0; the list keeps the last one it had, and the window it shows, rather than emptying.

## The pure layer

The range computation is exported on its own, with no DOM: `fixedLayout(count, size, spacing)`, `variableLayout(sizes, spacing)` and `visibleRange(layout, offset, viewport, overscan)`. A fixed layout finds an item with a division. A variable layout keeps prefix sums and finds an offset with a binary search: about seventeen comparisons in a list of 100,000 items.

## Limits

- **One axis.** An instance virtualizes rows or columns, not both. A gallery whose rows hold as many cells as the width allows is [VirtualGrid](/en/nebula/components/virtual-grid), whose rows are one instance. A sheet that scrolls both ways, with thousands of columns, takes two instances, one per axis, and that composition is left to you.
- **Staying at the bottom** of a conversation is the job of [MessageScroller](/en/nebula/components/message-scroller), not of the primitive.
- **Find in page** only finds the items that are mounted.
