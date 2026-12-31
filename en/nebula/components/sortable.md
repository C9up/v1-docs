# Sortable

A list to put in order by its handles, with a finger, a mouse or the arrow keys: the steps of a task, the fields of a form, favourites. For cards that move between columns, see [Kanban](/en/nebula/components/kanban).

The list is controlled. A move calls `onMove` with the two ranks, and the list never moves an item itself: the caller updates `items`, at once or once the server agrees. A move the server refuses needs no undo, since nothing moved.

```sh
ream nebula:add sortable
```

Organism · `organisms/Sortable.ts`

## Usage

<Demo name="sortable" />

```ts
import { signal } from '@c9up/aurora'
import { moveItem, Sortable } from '@c9up/nebula'

const steps = signal<readonly { id: string; name: string }[]>([
  { id: 's1', name: 'Write the outline' },
  { id: 's2', name: 'Collect the figures' },
  { id: 's3', name: 'Ask for a review' },
])

Sortable({
  label: 'Steps',
  items: steps,
  itemKey: (step) => step.id,
  itemLabel: (step) => step.name,
  onMove: ({ from, to }) => steps(moveItem(steps(), from, to)),
})
```

`onMove` receives the `item`, the rank it leaves (`from`) and the rank it takes (`to`), both from 0. `moveItem(list, from, to)` returns the list in its new order and leaves the one it was given as it was.

## Examples

### What a row shows

`renderItem` draws what follows the handle. It receives the item as a signal: read it inside a function, and the row follows when the item changes.

```ts
import { html } from '@c9up/aurora'

Sortable({
  label: 'Steps',
  items: steps,
  itemKey: (step) => step.id,
  itemLabel: (step) => step.name,
  renderItem: (step) => html`<a href="${() => `/steps/${step().id}`}">${() => step().name}</a>`,
  itemClass: 'border-b py-1',
  onMove,
})
```

Only the handle drags, so a row may hold links, fields and buttons.

### Saving the order on a server

```ts
Sortable({
  label: 'Steps',
  items: steps,
  itemKey: (step) => step.id,
  itemLabel: (step) => step.name,
  onMove: async ({ from, to }) => {
    const next = moveItem(steps(), from, to)
    if (await saveOrder(next.map((step) => step.id))) steps(next)
  },
})
```

The row waits where it was until `items` changes. The new rank is announced, and the focus comes back to the handle, when the list shows the move, for up to five seconds after it was asked for.

### Language

```ts
Sortable({
  label: 'Étapes',
  items: steps,
  itemKey: (step) => step.id,
  itemLabel: (step) => step.name,
  onMove,
  labels: {
    handle: 'Déplacer {label}',
    keyboardHint: 'Les flèches haut et bas déplacent l’élément, Début et Fin aussi.',
    moved: '{label} : {position} sur {count}.',
  },
})
```

The words the list writes itself come from `labels`; `{label}`, `{position}` and `{count}` are replaced where they appear — see [languages](/en/nebula/languages).

## API

### Sortable

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | — | The list's accessible name. Required. |
| `items` | `Reactive<readonly T[]>` | — | The items, in their order. Required. |
| `itemKey` | `(item: T) => string` | — | Identifies an item across moves. Required. |
| `itemLabel` | `(item: T) => string` | — | Names an item: read with its handle, and announced when it moves. Required. |
| `onMove` | `(change: SortableChange<T>) => void` | — | An item put somewhere else. Required. |
| `renderItem` | `(item: ReadSignal<T>) => Child` | its label | What a row shows after its handle. |
| `disabled` | `Reactive<boolean>` | `false` | Leaves the order as it is. |
| `labels` | `Partial<SortableLabels>` | English | The words the list writes itself. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |
| `itemClass` | `string` | — | Classes of each row. |

`SortableChange<T>` is `{ item, from, to }`.

`SortableLabels` and its English defaults:

| Key | Default | Placeholders |
|---|---|---|
| `handle` | `Move {label}` | `{label}` |
| `keyboardHint` | `Arrow up and arrow down move the item, Home and End too.` | — |
| `moved` | `{label}: {position} of {count}.` | `{label}`, `{position}`, `{count}` |

## Touch behaviour

A handle takes the finger at once, with no long press. Anywhere else on a row, a finger scrolls the page as usual. A copy of the row follows the finger, a line marks where it would land, and near an edge the list, or the page, scrolls. Past an end of the list, the row lands at that end.

## Accessibility

The list is a `role="list"` named by `label`. Each handle is a button named after its item and described by the keyboard hint. A live region gives the new rank once the item has moved, however it was moved; a refused move says nothing.

| Key | Action |
|---|---|
| <kbd>↑</kbd> / <kbd>↓</kbd> | Moves the item up / down by one. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Moves it to the start / the end of the list. |
| <kbd>Escape</kbd> | During a drag, puts the row back. |

Each press is a move of its own: there is no mode to enter or to leave, and the opposite key undoes it. The focus stays on the handle of the item that moved.
