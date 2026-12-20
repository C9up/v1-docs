# Node

The card of one step in a workflow: a title and a description in a tinted header, an action opposite them, the content, a footer. It is what a [Canvas](/en/nebula/components/canvas) draws for each node, and it stands on its own too.

The part names follow Vercel's AI Elements (Apache-2.0), built like a [Card](/en/nebula/components/card). Vercel's `handles` prop is left out: the canvas draws each edge's ends itself, on the side the edge leaves by, which a fixed pair of dots on the left and the right could not follow once a graph runs downwards.

```sh
ream nebula:add node
```

Organism · `organisms/Node.ts` · [Canvas](/en/nebula/components/canvas) · [Card](/en/nebula/components/card)

## Usage

<Demo name="node" :min-height="260" />

```ts
import { html } from '@c9up/aurora'
import {
  CircleCheckIcon,
  Node,
  NodeAction,
  NodeContent,
  NodeDescription,
  NodeFooter,
  NodeHeader,
  NodeTitle,
  SearchIcon,
} from '@c9up/nebula'

Node({
  class: 'w-80',
  children: html`
    ${NodeHeader({
      children: html`
        ${NodeTitle({ children: 'Search the web' })}
        ${NodeDescription({ children: 'Tool call' })}
        ${NodeAction({ class: 'text-muted-foreground [&>svg]:size-4', children: SearchIcon() })}
      `,
    })}
    ${NodeContent({ children: 'Found three sources on streaming responses and kept the two most recent.' })}
    ${NodeFooter({ children: html`${CircleCheckIcon({ class: 'size-4' })} <span>Done in 1.2 s</span>` })}
  `,
})
```

In a canvas, return it from `renderNode`:

```ts
Canvas({
  nodes,
  edges,
  renderNode: (node) => Node({ children: NodeHeader({ children: NodeTitle({ children: node.label }) }) }),
})
```

The card is `w-96` wide, as Vercel's; give it another width in `class`. In a canvas, it keeps that width whatever the zoom: the view scales it.

## API

Every part takes `children` (`Slot`) and `class` (`Reactive<string>`, merged with its own classes), and carries its `data-slot`.

| Part | `data-slot` | What it is |
|---|---|---|
| `Node` | `node` | The card: rounded, ringed, `w-96`. |
| `NodeHeader` | `node-header` | The tinted band at the top, ruled below. With a `NodeAction`, it gets a second column. |
| `NodeTitle` | `node-title` | The step's name. |
| `NodeDescription` | `node-description` | A muted line under the title. |
| `NodeAction` | `node-action` | Opposite the title: an icon, a badge, a button. |
| `NodeContent` | `node-content` | The body. |
| `NodeFooter` | `node-footer` | The tinted band at the bottom, ruled above: a status, a duration. |

## Accessibility

The parts are `<div>`s: a node is named by its place, not by its markup. In a [Canvas](/en/nebula/components/canvas), the item that holds the card is named by the node's `label` and described by its links, so keep the label and the title the same words. Elements set side by side in the footer need a space between them in the markup, or a screen reader reads their words as one (`<span>` around the text, a space before it).
