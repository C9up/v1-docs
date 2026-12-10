# Canvas

A workflow drawn as cards joined by arrows, in a view that pans and zooms: an agent's steps, a pipeline, a chain of tools. The nodes are HTML, placed by the script; the edges are SVG curves or lines between the sides of the cards, dashed or with a dot running along them.

There is no third-party library behind it: no React Flow. The part names and props follow Vercel's AI Elements (Apache-2.0): `Canvas`, `Edge`, `Controls` and `Panel` here, [Node](/en/nebula/components/node) and its parts on their own page. Vercel's `Connection` and `Toolbar` are left out: they serve editing (drawing an edge, acting on the selected node), and this canvas shows a graph, it does not edit one. Positions are given by the caller: there is no automatic layout, and no minimap.

```sh
ream nebula:add canvas
```

Organism · `organisms/Canvas.ts` · [Node](/en/nebula/components/node) · [Toolbar](/en/nebula/components/toolbar)

## Usage

<Demo name="canvas" :min-height="520" />

```ts
import { html } from '@c9up/aurora'
import {
  Canvas,
  type CanvasEdge,
  type CanvasNode,
  Controls,
  Node,
  NodeContent,
  NodeDescription,
  NodeHeader,
  NodeTitle,
  Panel,
} from '@c9up/nebula'

interface Step {
  kind: string
  detail: string
}

const nodes: CanvasNode<Step>[] = [
  { id: 'plan', label: 'Plan the answer', position: { x: 0, y: 0 }, data: { kind: 'Reasoning', detail: 'Splits the question in two.' } },
  { id: 'search', label: 'Search the web', position: { x: 440, y: -150 }, data: { kind: 'Tool call', detail: 'Three sources.' } },
  { id: 'read', label: 'Read the docs', position: { x: 440, y: 150 }, data: { kind: 'Tool call', detail: 'The API reference.' } },
  { id: 'write', label: 'Write the answer', position: { x: 880, y: 0 }, data: { kind: 'Generation', detail: 'With its citations.' } },
  { id: 'review', label: 'Review', position: { x: 1320, y: 0 }, data: { kind: 'Check', detail: 'Every claim has a source.' } },
]

const edges: CanvasEdge[] = [
  { id: 'a', source: 'plan', target: 'search', type: 'animated' },
  { id: 'b', source: 'plan', target: 'read', type: 'animated' },
  { id: 'c', source: 'search', target: 'write' },
  { id: 'd', source: 'read', target: 'write' },
  { id: 'e', source: 'write', target: 'review', type: 'temporary' },
]

Canvas<Step>({
  label: 'Agent workflow',
  nodes,
  edges,
  renderNode: (node) =>
    Node({
      class: 'w-72',
      children: html`
        ${NodeHeader({
          children: html`
            ${NodeTitle({ children: node.label })}
            ${NodeDescription({ children: node.data?.kind ?? '' })}
          `,
        })}
        ${NodeContent({ children: node.data?.detail ?? '' })}
      `,
    }),
  children: () => html`
    ${Controls()}
    ${Panel({ position: 'top-left', children: 'Run 12' })}
  `,
})
```

`Controls` and `Panel` go in `() =>`: they read the canvas's view from it — see [composition](/en/nebula/composition).

The canvas is `h-96` tall and as wide as its container; give it another height in `class`. Once the cards are measured, it fits them all in view (`fitView`), never zooming in past 100%.

## Examples

### Edges

`type` picks how an edge is drawn:

| Type | Drawing |
|---|---|
| `bezier` | A curve from the side of the source facing the target to the side of the target facing the source. The default. |
| `straight` | A straight line between the same two points. |
| `animated` | The curve, with a dot running along it: a step in progress. Hidden for a reader who asked for reduced motion. |
| `temporary` | The curve, dashed: a link not taken yet. |

An edge leaves its source on the right and enters its target on the left when the graph runs sideways, and goes from bottom to top when it runs downwards: the side follows where the nodes are. A `label` is written at its middle.

### A live graph

`nodes` and `edges` take a signal or a function. A node keeps its card while its object stays the same; give it a new object (another position, another label) and its card is built again.

```ts
const edges = (): CanvasEdge[] => [
  { id: 'a', source: 'plan', target: 'search', type: running() === 'search' ? 'animated' : 'bezier' },
]
```

### The view

`fitView: false` starts from `defaultViewport` (`{ x, y, zoom }`). `minZoom` and `maxZoom` bound the zoom. `panOnScroll` makes a plain wheel pan the canvas, as Vercel's does; by default the wheel scrolls the page, so a canvas in the middle of a page of text does not trap it.

### Drawing an edge yourself

`Edge` is the SVG of one edge, usable in your own `<svg>`. `edgeGeometry(source, target, type)` gives its path from two boxes (`{ x, y, width, height }`):

```ts
import { edgeGeometry } from '@c9up/nebula'

html`<svg class="overflow-visible">${Edge({ geometry: edgeGeometry(a, b), type: 'animated' })}</svg>`
```

## API

### Canvas

| Prop | Type | Default | Description |
|---|---|---|---|
| `nodes` | `Reactive<readonly CanvasNode[]>` | — | The nodes, each with its position. |
| `edges` | `Reactive<readonly CanvasEdge[]>` | `[]` | The arrows between them. |
| `renderNode` | `(node: CanvasNode) => Child` | a `Node` titled with the label | The card of a node, usually a [Node](/en/nebula/components/node). |
| `fitView` | `boolean` | `true` | Fit every node in view once they are measured. |
| `defaultViewport` | `{ x, y, zoom }` | `{ x: 0, y: 0, zoom: 1 }` | The view when `fitView` is false. |
| `minZoom` | `number` | `0.25` | |
| `maxZoom` | `number` | `2` | Fitting never zooms in past `1`. |
| `panOnScroll` | `boolean` | `false` | A plain wheel pans the canvas instead of scrolling the page. |
| `label` | `string` | `"Workflow"` | The canvas's accessible name. |
| `instructions` | `string` | (see Accessibility) | Read when the canvas is entered. |
| `incomingLabel` | `string` | `"From"` | Before the nodes a node comes from. |
| `outgoingLabel` | `string` | `"To"` | Before the nodes a node leads to. |
| `class` | `Reactive<string>` | — | On the root. Its height is the canvas's. |
| `children` | `Parts` | — | `Controls` and `Panel`s, built in `() =>`. |

### CanvasNode

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique in the canvas. |
| `position` | `{ x, y }` | The top-left corner of the card, in pixels. |
| `label` | `string` | The node's accessible name, and how the other nodes name it in their links. |
| `data` | `Data` | Anything `renderNode` needs. |

### CanvasEdge

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique in the canvas. |
| `source`, `target` | `string` | The ids of its two nodes. |
| `type` | `'bezier' \| 'straight' \| 'animated' \| 'temporary'` | Default `'bezier'`. |
| `label` | `string` | Written at the middle of the edge, and read in the nodes' links. |

### Controls

| Prop | Type | Default | Description |
|---|---|---|---|
| `showZoom` | `boolean` | `true` | The zoom in and zoom out buttons. |
| `showFitView` | `boolean` | `true` | The fit view button. |
| `position` | `PanelPosition` | `"bottom-left"` | Where the bar sits. |
| `label` | `string` | `"Canvas controls"` | The toolbar's accessible name. |
| `zoomInLabel`, `zoomOutLabel`, `fitViewLabel` | `string` | `"Zoom in"`, `"Zoom out"`, `"Fit view"` | The buttons' names. |
| `children` | `Slot` | — | More buttons, after the canvas's own. |
| `class` | `Reactive<string>` | — | Merged with the panel's classes. |

### Panel

| Prop | Type | Default | Description |
|---|---|---|---|
| `position` | `PanelPosition` | `"top-left"` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` or `bottom-right`. |
| `children` | `Slot` | — | A title, a legend, a button. |
| `class` | `Reactive<string>` | — | Merged with the box's classes. |

### Edge

| Prop | Type | Default | Description |
|---|---|---|---|
| `geometry` | `Reactive<EdgeGeometry>` | — | From `edgeGeometry(source, target, type)`. |
| `type` | `Reactive<EdgeType>` | `"bezier"` | As above. |
| `label` | `Reactive<string>` | — | Written at the middle. |
| `markerEnd` | `string` | — | The id of an arrow `<marker>` for the target end. |
| `class` | `Reactive<string>` | — | On the `<g>`. The edge is drawn in `currentColor`. |

## Accessibility

**The list alternative.** A graph drawn on a canvas cannot be read as is, so the canvas is built on a list. Its nodes are the items of an `<ol>`, in the order the graph runs (a node comes after every node that leads to it; a cycle keeps the given order), and each one carries a line naming its links: "From Plan the answer. To Write the answer." That line is the node's description (`aria-describedby`), and an edge's `label` is read in it. The edges themselves are hidden from screen readers: they are said through the nodes, not twice.

**Before the script**, that list is what the page shows: the server cannot place a node (a position is a `style`, which a Content-Security-Policy blocks in the markup), so the cards stand one under the other in graph order, each followed by its links, in a canvas that scrolls. The `Controls` appear with the script; there is no view to zoom before it.

**With the script**, every node is still a Tab stop, in graph order, named by its `label`; focusing a node out of view brings it into view. The canvas is a `group` named by `label`, and describes its keys (`instructions`):

| Key (on a node) | Action |
|---|---|
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | The next or previous node, in graph order. |
| Arrows | Pan the view; four times further with <kbd>Shift</kbd>. |
| <kbd>+</kbd> / <kbd>-</kbd> | Zoom in, zoom out. |
| <kbd>0</kbd> | Fit the view. |

Keys typed in a field or a button inside a card are left to it. The `Controls` are a vertical [Toolbar](/en/nebula/components/toolbar) of named buttons ("Zoom in", "Zoom out", "Fit view"), reached with Tab and walked with the arrows.

With a pointer: drag the background or a card to pan (with a mouse or one finger), pinch or hold <kbd>Ctrl</kbd> with the wheel to zoom.

The nodes cannot be moved and edges cannot be drawn: the canvas has no editing mode.
