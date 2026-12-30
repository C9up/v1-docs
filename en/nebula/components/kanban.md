# Kanban

Columns of cards that move from one to the next: a board of tasks, a pipeline, a queue. Cards move by pointer, by keyboard, and by a menu of the columns they can go to, and every step is announced.

The board is data. A card names its column, and the order of `cards` is the order inside each column. A card whose column is not in `columns` is not drawn.

The board is controlled. A drop calls `onMove` with where the card landed, and the board never moves it itself: the caller updates `cards`, at once or once the server agrees. A move the server refuses needs no undo, since nothing moved.

```sh
ream nebula:add kanban
```

Organism · `organisms/Kanban.ts`

## Usage

<Demo name="kanban" />

```ts
import { signal } from '@c9up/aurora'
import { Kanban, type KanbanCard, type KanbanChange, type KanbanColumn } from '@c9up/nebula'

const columns: KanbanColumn[] = [
  { key: 'todo', label: 'To do' },
  { key: 'doing', label: 'Doing', tone: 'primary' },
  { key: 'done', label: 'Done', tone: 'success' },
]

const cards = signal<readonly KanbanCard[]>([
  { key: 'c1', column: 'todo', title: 'Onboarding emails', detail: 'Three drafts' },
  { key: 'c2', column: 'doing', title: 'Blog migration' },
])

const moveCard = (list: readonly KanbanCard[], change: KanbanChange): KanbanCard[] => {
  const rest = list.filter((card) => card.key !== change.card.key)
  const found = change.before === null ? -1 : rest.findIndex((card) => card.key === change.before)
  const at = found === -1 ? rest.length : found
  return [...rest.slice(0, at), { ...change.card, column: change.column }, ...rest.slice(at)]
}

Kanban({
  label: 'Website tasks',
  columns,
  cards,
  onMove: (change) => cards(moveCard(cards(), change)),
})
```

`onMove` receives a `KanbanChange`: the `card`, the `column` it lands in, `before` (the key of the card it lands before, `null` at the end of the column) and `index` (its rank in that column, from 0). Without `onMove`, no card moves.

## Examples

### A column that refuses cards

```ts
Kanban({
  label: 'Release',
  columns,
  cards,
  canMove: (card, column) => column.key !== 'done' || card.detail !== undefined,
  onMove,
})
```

`canMove` is asked for each other column of a card. A column that refuses it gets no menu entry, the keyboard goes over it, and a drag onto it puts the card back. A card always stays in its own column.

### A sorted column

When the order inside a column is not the reader's to choose (it follows a date, a priority, a name), `reorder: false` leaves only the column to pick. The whole column lights up, no place is promised in it, and `onMove` gets `before: null`.

```ts
Kanban({ label: 'Support queue', columns, cards, reorder: false, onMove })
```

### Controls on a card and in a column

`renderCard` replaces a card's title and detail. A card is a button when it can be chosen or moved, so put controls in `renderActions`, which sits at the corner beside the card's menu. `renderColumnActions` puts controls at the end of a column's header, for a button that adds a card to it.

```ts
Kanban({
  label: 'Sprint',
  columns,
  cards,
  onMove,
  onActivate: (card) => openCard(card.key),
  renderColumnActions: (column) =>
    Button({ variant: 'outline', size: 'sm', onClick: () => addCard(column().key), children: '+' }),
})
```

Controls inside a card are the caller's: keys typed in them do not move the card.

### Counts, tones, sizes

A column's `tone` is a coloured mark before its label, and `count` is the number beside it, for a column that holds more cards than are given. `columnClass` sets the classes of each column, its width first. `listClass` sets the height of each list of cards: by default it is `max-h-[40rem]` and the list scrolls on its own; `listClass: ''` lets the columns take their full height in a page that already scrolls.

`moveMenu: false` removes the menu of each card, for an application that offers the same in a menu of its own through `renderActions`.

### Language

```ts
Kanban({
  label: 'Tâches du site',
  columns,
  cards,
  onMove,
  labels: {
    keyboardHint: 'Les flèches vont de carte en carte. Entrée ouvre une carte, Espace la prend.',
    grabbed: '{title} pris. Les flèches le déplacent, Entrée le pose, Échap le remet.',
    moved: '{title} : {column}, {position} sur {count}.',
    movedColumn: '{title} : {column}.',
    dropped: '{title} déplacé vers {column}.',
    cancelled: '{title} remis en place.',
    empty: 'Aucune carte',
    move: 'Déplacer {title}',
    moveTo: 'Déplacer vers',
  },
})
```

The words the board writes itself come from `labels`; `{title}`, `{column}`, `{position}` and `{count}` are replaced where they appear — see [languages](/en/nebula/languages). The names of the columns and the cards are the caller's text, so write them in the language of the page.

## API

### Kanban

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | The board's accessible name. Required. |
| `columns` | `Reactive<readonly KanbanColumn[]>` | — | The columns, left to right. Required. |
| `cards` | `Reactive<readonly KanbanCard[]>` | — | The cards. Their order is their order in each column. Required. |
| `reorder` | `boolean` | `true` | `false` when the order inside a column is not the reader's to choose: only the column can be picked. |
| `moveMenu` | `boolean` | `true` | The menu that moves a card without dragging it. |
| `labels` | `Partial<KanbanLabels>` | English | The words the board writes itself. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |
| `columnClass` | `string` | — | Classes of each column, its width first of all. |
| `listClass` | `string` | `'max-h-[40rem]'` | Classes of each list of cards: its height. `''` lets the columns take their full height in a page that scrolls already. |
| `canMove` | `(card: KanbanCard, column: KanbanColumn) => boolean` | any column | Whether a card may go to another column. |
| `onMove` | `(change: KanbanChange) => void` | — | A card dropped somewhere else. Without it, no card moves. |
| `onActivate` | `(card: KanbanCard) => void` | — | A card chosen: clicked, or Enter on it. |
| `renderCard` | `(card: ReadSignal<KanbanCard>) => Child` | title and detail | The content of a card, instead of its title and detail. |
| `renderActions` | `(card: ReadSignal<KanbanCard>) => Child` | — | Controls at the corner of a card, beside its menu. |
| `renderColumnActions` | `(column: ReadSignal<KanbanColumn>) => Child` | — | Controls at the end of a column's header. |

`KanbanColumn` is `{ key, label, tone?, count? }`. `KanbanCard` is `{ key, column, title, detail?, movable? }`, with `movable: false` for a card that stays where it is. `KanbanPlace` is `{ column, before }`. `KanbanChange` is `KanbanPlace` with `card` and `index`. `KanbanTone` is `'default' | 'primary' | 'success' | 'warning' | 'danger' | 'muted'`: one meaning each, an app maps its own states onto them.

`KanbanLabels` and its English defaults:

| Key | Default | Placeholders |
|---|---|---|
| `keyboardHint` | `Arrow keys go from card to card. Enter opens one, Space picks it up.` | — |
| `grabbed` | `{title} picked up. Arrow keys move it, Enter drops it, Escape puts it back.` | `{title}` |
| `moved` | `{title}: {column}, {position} of {count}.` | `{title}`, `{column}`, `{position}`, `{count}` |
| `movedColumn` | `{title}: {column}.` | `{title}`, `{column}` (with `reorder: false`) |
| `dropped` | `{title} moved to {column}.` | `{title}`, `{column}` |
| `cancelled` | `{title} put back.` | `{title}` |
| `empty` | `No cards` | — |
| `move` | `Move {title}` | `{title}` |
| `moveTo` | `Move to` | — |

## Touch behaviour

A board is mostly cards, so a card must not stop a finger that scrolls. On a touch screen, a finger rests on a card for a quarter of a second (250 ms) to pick it up, with a short vibration where the device has one. A finger that moves more than 8 pixels before that is scrolling, as anywhere on the page, and the card is not picked up.

Once held, a copy of the card follows the finger and a line marks where it would land. Near an edge of the column, of the board or of the page, what is held scrolls that part. Lifting the finger drops the card where the line is. Where the card would land off the board, or in a column that refuses it, lifting puts it back.

The card's menu works on every device without holding it, and is the way to move a card when a finger is not wanted on the board.

## Accessibility

The board is a `role="group"` named by `label`. Each column is a `role="group"` named by its header, and each list of cards is a `role="list"`. A card that can be chosen or moved is a `role="button"` named by its title and detail, and described by the keyboard hint. The board has one tab stop: the card the keyboard was on, else the first one. <kbd>Tab</kbd> leaves the board. A live region announces every pick-up, step, drop and cancel.

| Key | Action |
|---|---|
| <kbd>↑</kbd> / <kbd>↓</kbd> | Previous / next card in the column. |
| <kbd>←</kbd> / <kbd>→</kbd> | The card of the same rank in the previous / next column that has cards, or its last one. |
| <kbd>Home</kbd> / <kbd>End</kbd> | First / last card of the column. |
| <kbd>Enter</kbd> | Chooses the card (`onActivate`). |
| <kbd>Space</kbd> | Picks a movable card up; chooses any other card. |

While a card is held:

| Key | Action |
|---|---|
| <kbd>↑</kbd> / <kbd>↓</kbd> | One place up / down in its column. Nothing with `reorder: false`. |
| <kbd>←</kbd> / <kbd>→</kbd> | The same rank in the previous / next column that accepts it. In a right-to-left page the arrows are mirrored. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Drops it: `onMove`, or nothing when it is back where it was. |
| <kbd>Escape</kbd> / <kbd>Tab</kbd> | Puts it back. |

The focus follows the card to its new column, even when the server decides first. A card with a menu opens it with <kbd>Enter</kbd> or <kbd>Space</kbd> on its button, and the menu's own keys apply.

With a mouse, a press that moves 4 pixels picks the card up, releasing drops it, and <kbd>Escape</kbd> during the drag puts it back. A drag that ends on the card is not a click.
