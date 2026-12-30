# Tree

A tree of data, of any size: folders, categories, an org chart. shadcn has no equivalent: it is nebula's own.

[FileTree](/en/nebula/components/file-tree) is a tree of parts the page writes out, for a few dozen entries. `Tree` takes data instead: roots, and a function that gives a node's children, as an array or as a promise. It builds only the rows in view: the open branches are flattened into one list, and that list is a [virtual list](/en/nebula/virtualization). The demo below holds 100,050 open nodes and builds about forty rows.

```sh
ream nebula:add tree
```

Organism · `organisms/Tree.ts` · `primitives/virtualList.ts`, `primitives/controllable.ts`, `primitives/direction.ts`

## Usage

<Demo name="tree" :min-height="400" />

```ts
import { html, signal } from '@c9up/aurora'
import { FolderIcon, FileIcon, Tree } from '@c9up/nebula'

interface Entry {
  path: string
  name: string
  folder: boolean
  children?: Entry[]
}

const roots: Entry[] = await fetch('/api/files').then((r) => r.json())
const selected = signal<ReadonlySet<string>>(new Set())

html`${Tree<Entry>({
  items: roots,
  itemId: (entry) => entry.path,
  childrenOf: (entry) => entry.children,
  textValue: (entry) => entry.name,
  render: (entry) =>
    html`${() => (entry().folder ? FolderIcon({}) : FileIcon({}))}<span>${() => entry().name}</span>`,
  selected,
  onSelectedChange: selected,
  label: 'Files',
})}`
```

## The data it expects

`items` are the roots, in any shape. Three functions read them:

- `itemId(item)` returns a stable, unique id. The open branches and the selection are sets of these ids.
- `childrenOf(item)` returns the node's children: an array, a promise of one, or `null` (or `undefined`) for a leaf.
- `textValue(item)` returns the node's text, used by type-ahead, and shown when there is no `render`.

The tree only ever calls `childrenOf` for a node it builds. An accessor for `items` must return the same array until the data changes. A node that changes is a new object, as `each` expects: a row is redrawn when its node is another object, so one changed in place keeps showing what it showed.

## Children that load

When `childrenOf` returns a promise, the tree asks once per node and keeps the result. While it waits, the row carries `aria-busy="true"`, a spinner replaces the chevron, and a screen reader hears "loading" after the name. If the promise rejects, the row shows an alert icon, says "could not load", and a status region announces the failure. Opening the branch again asks again.

Without `isBranch`, the tree calls `childrenOf` for every node it builds, to know whether it has children: with promises, that would load each folder as it scrolls by. Give `isBranch(item)` and nothing loads before a branch is opened:

```ts
Tree<Entry>({
  items: roots,
  itemId: (entry) => entry.path,
  isBranch: (entry) => entry.folder,
  childrenOf: (entry) => fetch(`/api/files?in=${entry.path}`).then((r) => r.json()),
  textValue: (entry) => entry.name,
})
```

## Open branches and selection

Both are sets of ids, controlled or not. `expanded` and `onExpandedChange` follow the open branches, `defaultExpanded` opens some without controlling them. `selected` and `onSelectedChange` follow the selection, `defaultSelected` sets the first one.

`selectionMode` is `"single"` by default: a click or <kbd>Enter</kbd> selects one row. `"multiple"` lets a click or <kbd>Space</kbd> add a row or take it out. `"none"` turns selection off; <kbd>Enter</kbd> then opens or closes a branch. `onAction` receives the item of a row clicked or acted on with <kbd>Enter</kbd>, in every mode.

## What it does not do

There is no drag and drop: moving nodes from one branch to another (an `onMove`) is not provided. Rows are of one height, `rowHeight`. A checkbox per row, with a parent half-checked when some of its children are, stays with the application: `render` can draw one from the selection.

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | The roots. |
| `itemId` | `(item: T) => string` | — | A stable, unique id per node. |
| `childrenOf` | `(item: T) => readonly T[] \| PromiseLike<readonly T[]> \| null \| undefined` | — | A node's children, or a promise of them. |
| `isBranch` | `(item: T) => boolean` | — | Whether a node is a branch, without loading its children. |
| `textValue` | `(item: T) => string` | the id | A node's text, for type-ahead and the default row. |
| `render` | `(item: () => T, node: () => TreeNode<T>) => Child` | the text | A row's content after the chevron. `node()` gives its `level`, `expanded` and `status`. |
| `expanded` | `Reactive<ReadonlySet<string> \| undefined>` | — | The open branches' ids. Controlled. |
| `defaultExpanded` | `ReadonlySet<string>` | empty | The branches open at first. |
| `onExpandedChange` | `(expanded: ReadonlySet<string>) => void` | — | A branch opened or closed. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | How many rows can be selected. |
| `selected` | `Reactive<ReadonlySet<string> \| undefined>` | — | The selected ids. Controlled. |
| `defaultSelected` | `ReadonlySet<string>` | empty | The rows selected at first. |
| `onSelectedChange` | `(selected: ReadonlySet<string>) => void` | — | The selection changed. |
| `onAction` | `(item: T) => void` | — | A row was clicked, or <kbd>Enter</kbd> was pressed on it. |
| `rowHeight` | `number` | `32` | Height of a row, in pixels. |
| `initialViewport` | `number` | `320` | The tree's height assumed before it is measured: it sets the rows the server renders. |
| `label` | `string` | `"Tree"` | The tree's accessible name. |
| `labels` | `{ loading?, error?, loadFailed?(text) }` | English | What a screen reader hears while a branch loads, when it failed, and the failure announced. |
| `emptyMessage` | `Child` | `"Nothing to show."` | Shown when there is no root. |
| `class` | `string` | — | On the root. Its height is the tree's: `h-80` by default. |

`flattenTree(roots, options)` is exported too: the pure function that lists the rows a reader can reach, with their level, position and parent.

## Accessibility

The tree follows the WAI-ARIA [tree pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/). It is a `tree`, named by `label`, with `aria-multiselectable` in the multiple mode; each row is a `treeitem` with `aria-selected`, and a branch has `aria-expanded`. The rows are siblings in the DOM, not nested groups, so each carries `aria-level`, `aria-setsize` and `aria-posinset`: a screen reader announces "level 2, 12 of 999" although forty rows exist. Focus stays on the tree, and `aria-activedescendant` names the active row.

| Key | Action |
|---|---|
| <kbd>ArrowDown</kbd> / <kbd>ArrowUp</kbd> | Moves the active row. |
| <kbd>ArrowRight</kbd> | Opens a closed branch; on an open one, moves to its first child. |
| <kbd>ArrowLeft</kbd> | Closes an open branch; elsewhere, moves to the parent. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Moves to the first or the last row. |
| <kbd>PageDown</kbd> / <kbd>PageUp</kbd> | Moves by a screenful. |
| <kbd>*</kbd> | Opens every sibling of the active row. |
| <kbd>Enter</kbd> | Selects the row and calls `onAction`. |
| <kbd>Space</kbd> | Selects the row; in the multiple mode, adds it or takes it out. |
| A letter | Moves to the next row whose text starts with it. |

In a right-to-left page, <kbd>ArrowRight</kbd> and <kbd>ArrowLeft</kbd> swap, and the chevron points the other way. Closing a branch above the active row moves the active row up to it.

## Server rendering

The server renders the first window, sized by `initialViewport`, without a `style` attribute: a Content-Security-Policy without `'unsafe-inline'` accepts it. Until the script runs, the rows sit in the flow one under the other, indented by their level, so the page already reads as an outline.
