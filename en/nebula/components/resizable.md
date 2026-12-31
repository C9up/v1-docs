# Resizable

Any number of panes with a draggable handle between each pair, moved with the pointer, a finger or the keyboard. It follows `react-resizable-panels` the way shadcn wraps it (`Group`, `Panel`, `Separator`, under the names `ResizablePanelGroup`, `ResizablePanel` and `ResizableHandle`): `defaultSize`, `minSize` and `maxSize` on every panel, a panel that collapses, groups that nest, a layout that is kept between visits and rendered by the server.

The layout is one list of percentages that adds up to 100, and each panel is `flex: <size> 1 0px`, so the sizes share what the handles leave. Dragging a handle grows the panel before it at the expense of the ones after it, one after the other as each reaches its `minSize` (and the other way round). The handle captures the pointer while it drags, so a fast drag, or a finger, that outruns the few-pixel divider keeps going; `touch-action` is off on it so the page does not scroll instead, and on a touch screen its hit area is wider than the line you see.

The size is written through the CSSOM rather than as a `style` attribute, which a Content-Security-Policy without `'unsafe-inline'` blocks. The server writes each panel's share as a `grow-N` class instead, so the layout it renders is already the right one before any script runs (see [A layout from the server](#a-layout-from-the-server)).

The group fills its container (`h-full w-full`): give the container — or the group's `class` — a size.

```sh
ream nebula:add resizable
```

Molecule · `molecules/Resizable.ts` · no dependencies

## Usage

<Demo name="resizable" />

```ts
import { html } from '@c9up/aurora'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@c9up/nebula'

ResizablePanelGroup({
  orientation: 'horizontal',
  class: 'max-w-sm rounded-lg border',
  children: () => html`
    ${ResizablePanel({
      defaultSize: '50%',
      children: html`<div class="flex h-[200px] items-center justify-center p-6"><span class="font-semibold">One</span></div>`,
    })}
    ${ResizableHandle({ withHandle: true, label: 'Resize panes' })}
    ${ResizablePanel({
      defaultSize: '50%',
      children: ResizablePanelGroup({
        orientation: 'vertical',
        children: () => html`
          ${ResizablePanel({
            defaultSize: '25%',
            children: html`<div class="flex h-full items-center justify-center p-6"><span class="font-semibold">Two</span></div>`,
          })}
          ${ResizableHandle({ withHandle: true, label: 'Resize panes' })}
          ${ResizablePanel({
            defaultSize: '75%',
            children: html`<div class="flex h-full items-center justify-center p-6"><span class="font-semibold">Three</span></div>`,
          })}
        `,
      }),
    })}
  `,
})
```

`children` is `Parts`: the panels and the handles register with the group, so they are built inside `() =>` — see [composition](/en/nebula/composition). Put a handle between two panels, always: N panels take N−1 handles.

## Examples

### Three panels

<Demo name="resizable-three" />

Every panel has its own bounds. A panel with no `defaultSize` takes an equal share of what the others leave. A panel that is pushed to its `minSize` stops giving room and the next one gives instead, so one drag can move several panels.

```ts
ResizablePanelGroup({
  class: 'h-96 rounded-lg border',
  children: () => html`
    ${ResizablePanel({ defaultSize: 25, minSize: 15, children: fileTree })}
    ${ResizableHandle({ withHandle: true })}
    ${ResizablePanel({ defaultSize: 50, minSize: 20, children: editor })}
    ${ResizableHandle({ withHandle: true })}
    ${ResizablePanel({ defaultSize: 25, minSize: 15, children: preview })}
  `,
})
```

### Nested groups

<Demo name="resizable-nested" />

A group nested in a panel has its own layout and its own handles: a handle moves the panels of its group and never the parent's, so it cannot overflow onto it. Give the nested group a direction of its own.

```ts
ResizablePanelGroup({
  orientation: 'vertical',
  class: 'h-96 rounded-lg border',
  children: () => html`
    ${ResizablePanel({
      defaultSize: 65,
      children: ResizablePanelGroup({
        orientation: 'horizontal',
        children: () => html`
          ${ResizablePanel({ defaultSize: 30, minSize: 15, children: fileTree })}
          ${ResizableHandle({ withHandle: true })}
          ${ResizablePanel({ defaultSize: 70, children: editor })}
        `,
      }),
    })}
    ${ResizableHandle({ withHandle: true })}
    ${ResizablePanel({ defaultSize: 35, minSize: 15, children: terminal })}
  `,
})
```

### Collapsing a panel

<Demo name="resizable-collapse" />

A `collapsible` panel snaps to its `collapsedSize` (0 by default) when it is dragged far enough below its `minSize`: by default, half the distance between `minSize` and `collapsedSize`; `collapsedThreshold` changes that. It opens again, at its `minSize`, when dragged back past the same distance. <kbd>Enter</kbd> on a handle, or a double-click on it, collapses the collapsible panel next to it, or opens it if it is collapsed. It goes back to the size it had; when that is not known, as after a reload that restored it collapsed, it takes its `defaultSize`, or its `minSize` if it starts collapsed. <kbd>Home</kbd> collapses the panel before the handle. On a handle with nothing collapsible next to it, a double-click puts the two panels back to their default sizes (`disableDoubleClick` turns that off).

`onCollapse` and `onExpand` are called when the state changes, however it changes. `panelRef` hands back the panel's imperative handle:

```ts
let sidebar: ResizablePanelHandle | undefined

ResizablePanelGroup({
  children: () => html`
    ${ResizablePanel({
      defaultSize: 30,
      minSize: 20,
      collapsible: true,
      panelRef: (handle) => { sidebar = handle },
      onCollapse: () => setOpen(false),
      onExpand: () => setOpen(true),
      children: nav,
    })}
    ${ResizableHandle({ withHandle: true })}
    ${ResizablePanel({ defaultSize: 70, children: page })}
  `,
})

sidebar?.collapse()
sidebar?.expand()   // back to the size it had
sidebar?.resize('40%')
```

### Starting size and bounds

`defaultSize` is the panel's share at first render; `minSize` and `maxSize` bound it for the pointer, the keyboard and the imperative API alike. A number is a percentage here (`30` and `'30%'` are the same). In a group of exactly two panels that set no bounds, the first panel's share stays between 10 and 90 percent, as in earlier releases.

### Remembering the layout

`autoSaveId` keeps the layout in `localStorage` under `nebula:resizable:<id>` once a change is done (a drag released, a key pressed, a call made), and the group reads it back on the next visit. `storage` replaces `localStorage` with anything that has `getItem` and `setItem`. A saved layout of another length, or one that does not parse, is ignored.

```ts
ResizablePanelGroup({
  autoSaveId: 'editor',
  class: 'h-96 rounded-lg border',
  children: () => html`
    ${ResizablePanel({ defaultSize: 30, children: fileTree })}
    ${ResizableHandle({})}
    ${ResizablePanel({ defaultSize: 70, children: editor })}
  `,
})
```

### A layout from the server

`localStorage` does not exist on the server, so a saved layout would show up after hydration, as a jump. A cookie does exist there: save the layout in one, read it back on the server and pass it as `defaultLayout` (an array in panel order, or a record by panel `id`). The server then renders the right shares — as `grow-N` classes, rounded to a whole percent, never as a `style` attribute — and the client refines them to the exact values.

`onLayout` gives the sizes as an array in panel order on every change, which is the shape the cookie wants:

```ts
import { cookieState, jsonCookie } from '@c9up/aurora'

const layout = cookieState<number[]>('editor-layout', [30, 70], jsonCookie([30, 70]))

ResizablePanelGroup({
  defaultLayout: layout(),
  onLayout: (sizes) => layout(sizes),
  class: 'h-96 rounded-lg border',
  children: () => html`
    ${ResizablePanel({ children: fileTree })}
    ${ResizableHandle({})}
    ${ResizablePanel({ children: editor })}
  `,
})
```

Once its name is in the `cookies` list Aurora's `renderPage` may read, the server renders the same split the browser will. `defaultLayout` is read once, when the group is built.

### Reading and setting the layout

`groupRef` hands back `getLayout()` (a record by panel `id`, or by index) and `setLayout()` (an array or a record).

```ts
let group: ResizableGroupHandle | undefined

ResizablePanelGroup({ groupRef: (handle) => { group = handle }, children: () => panels })

group?.setLayout([20, 30, 50])
```

## API

### ResizablePanelGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The panels and the handles between them, built in `() =>`. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Side by side, or one above the other. shadcn's name. Read once. |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | The earlier name for `orientation`, which overrides it when both are given. |
| `defaultLayout` | `number[] \| Record<string, number>` | — | The layout to start from, by position or by panel `id`. Read from a cookie to render the same layout on the server. |
| `autoSaveId` | `string` | — | Keeps the layout in `storage` under this key. |
| `storage` | `{ getItem, setItem }` | `localStorage` | Where `autoSaveId` saves. |
| `onLayout` | `(sizes: number[]) => void` | — | Called on each change, with the sizes in panel order. |
| `onLayoutChange` | `(layout: Record<string, number>) => void` | — | Called on each change, by panel `id` (its index when it has none), on every pointer move of a drag. |
| `onLayoutChanged` | `(layout, meta: { isUserInteraction }) => void` | — | Called once a change is done: after a drag is released, a key, an imperative call. The one to save from. |
| `groupRef` | `(handle: ResizableGroupHandle) => void` | — | Receives `getLayout()` and `setLayout()`. |
| `disabled` | `boolean` | `false` | Freezes every handle. |
| `id` | `string` | generated | The group's `id`. |
| `defaultSize` | `number` | — | Two-pane API: the first panel's share. |
| `minSize` | `number` | `10` in a group of two, else `0` | Two-pane API: the first panel's smallest share. |
| `maxSize` | `number` | `90` in a group of two, else `100` | Two-pane API: the first panel's largest share. |
| `onResize` | `(percent: number) => void` | — | Two-pane API: the first panel's share, on every change. |
| `class` | `Reactive<string>` | — | Merged last, so a conflicting utility wins. |

### ResizablePanel

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The panel's content. It is clipped (`overflow-hidden`): put a [ScrollArea](/en/nebula/components/scroll-area) inside for content that scrolls. |
| `defaultSize` | ``number \| `${number}%` `` | equal share | The panel's share at first render, in percent. |
| `minSize` | ``number \| `${number}%` `` | `0` | The smallest share. |
| `maxSize` | ``number \| `${number}%` `` | `100` | The largest share. |
| `collapsible` | `boolean` | `false` | Snaps to `collapsedSize` when dragged far enough below `minSize`. |
| `collapsedSize` | ``number \| `${number}%` `` | `0` | The share it keeps when collapsed. |
| `collapsedThreshold` | ``number \| `${number}%` `` | half of `minSize − collapsedSize` | How far past `minSize` a drag collapses it, or past `collapsedSize` opens it again. |
| `onCollapse` | `() => void` | — | Called when it collapses. |
| `onExpand` | `() => void` | — | Called when it opens again. |
| `onResize` | `(size, id, previous) => void` | — | Called when its size changes, with `{ asPercentage, inPixels }` as react-resizable-panels v4 gives it. |
| `panelRef` | `(handle: ResizablePanelHandle) => void` | — | Receives `collapse()`, `expand()`, `resize(size)`, `getSize()`, `isCollapsed()`. |
| `id` | `string` | generated | Names the panel in `defaultLayout` and in layout records, and is the element's `id` that `aria-controls` points to. |
| `disabled` | `boolean` | `false` | No resize reaches it, directly or through a neighbour. |
| `class` | `Reactive<string>` | — | Merged last. |

The panel carries `data-state="collapsed"` or `"expanded"`.

### ResizableHandle

| Prop | Type | Default | Description |
|---|---|---|---|
| `withHandle` | `boolean` | `false` | Draws a grip on the divider. |
| `label` | `string` | `'Resize panes'` | The divider's accessible name. |
| `disabled` | `boolean` | `false` | Keeps this handle from moving anything. |
| `disableDoubleClick` | `boolean` | `false` | A double-click will not collapse a panel or reset the two. |
| `class` | `Reactive<string>` | — | Merged last. |

## Accessibility

Each handle is a window splitter: `role="separator"`, focusable (`tabindex="0"`), with `aria-valuenow` — the share of the panel before it, rounded — between `aria-valuemin` and `aria-valuemax` (the sizes <kbd>Home</kbd> and <kbd>End</kbd> bring it to, given the bounds of the other panels) and `aria-controls` pointing to that panel. Its `aria-orientation` is the divider's own: `vertical` in a horizontal group, where the line stands upright. The focus ring is drawn on `:focus-visible`. A disabled handle is `aria-disabled` and leaves the tab order.

| Key | Action |
|---|---|
| <kbd>ArrowLeft</kbd> / <kbd>ArrowRight</kbd> | In a horizontal group, moves the handle 5 points (the reverse in a right-to-left page). |
| <kbd>ArrowUp</kbd> / <kbd>ArrowDown</kbd> | In a vertical group, moves the handle 5 points up or down. |
| <kbd>Home</kbd> | Shrinks the panel before the handle to the smallest share the other panels allow, which is its collapsed size when it collapses. |
| <kbd>End</kbd> | Grows the panel before the handle to the largest share the other panels allow, collapsing the collapsible ones after it. |
| <kbd>Enter</kbd> | Collapses, or opens, the collapsible panel next to the handle. |

The divider's name is English by default; `label` replaces it — see [languages](/en/nebula/languages).

## Differences from react-resizable-panels

- A number is a percentage, in every prop. react-resizable-panels v4 reads a number as pixels and a string without a unit as a percentage; here, pixel and `rem` sizes are not supported.
- `onCollapse` and `onExpand` are v2's props; v4 dropped them and has `onResize` only. Both exist here.
- `autoSaveId` and `storage` are v2's; v4 has `useDefaultLayout` with `defaultLayout` and `onLayoutChanged`. Both ways exist here. The saved layout is a plain array of percentages under `nebula:resizable:<id>`, not react-resizable-panels' own format.
- Server rendering is a class per whole percent (0 to 100), not an exact value, until the client writes the exact one.
- A group's panels are fixed once it is built: a panel added or removed later is not tracked.
- No `groupResizeBehavior`, snap points, or separator overlay previews.
