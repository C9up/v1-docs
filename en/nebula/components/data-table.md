# DataTable

A table with sorting, filtering, paging and row selection, built on the [Table](/en/nebula/components/table) parts. It covers the four features data tables are actually used for, and nothing else: no column grouping, pinning or faceted filters. Without `pageSize`, it builds only the rows in view, so ten thousand rows scroll as lightly as twenty.

Everything happens on an in-memory array: sorting compares values, the filter scans rows, paging slices. That holds tens of thousands of rows — the browser builds only those in view — but every row still has to be loaded, and beyond that the work belongs on the server — so rather than growing a half-server-side mode, the component stays client-side. A server-paged list is a [Table](/en/nebula/components/table) and a [Pagination](/en/nebula/components/pagination) composed by hand; see [scope](/en/nebula/scope).

`DataTable` is a generic function, `DataTable<Row>(props)`, so `cell`, `sortValue` and `filterMatch` receive your own row type rather than a record of unknowns.

```sh
ream nebula:add data-table
```

Organism · `organisms/DataTable.ts` · [Button](/en/nebula/components/button), [Checkbox](/en/nebula/components/checkbox), [DropdownMenu](/en/nebula/components/dropdown-menu), [Input](/en/nebula/components/input), [Pagination](/en/nebula/components/pagination), [Table](/en/nebula/components/table)

## Usage

<Demo name="data-table" />

```ts
import { html } from '@c9up/aurora'
import {
  buttonVariants, type Column, DataTable, DropdownMenu, DropdownMenuContent, DropdownMenuGroup,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, MoreHorizontalIcon,
} from '@c9up/nebula'

interface Payment {
  id: string
  amount: number
  status: 'pending' | 'processing' | 'success' | 'failed'
  email: string
}

const payments: Payment[] = [
  { id: 'm5gr84i9', amount: 316, status: 'success', email: 'ken99@example.com' },
  { id: '3u1reuv4', amount: 242, status: 'success', email: 'Abe45@example.com' },
  { id: 'derv1ws0', amount: 837, status: 'processing', email: 'Monserrat44@example.com' },
  { id: '5kma53ae', amount: 874, status: 'success', email: 'Silas22@example.com' },
  { id: 'bhqecj4p', amount: 721, status: 'failed', email: 'carmella@example.com' },
]

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const actions = (payment: Payment) =>
  DropdownMenu({
    children: () => html`${DropdownMenuTrigger({
      class: buttonVariants({ variant: 'ghost', size: 'icon-xs' }),
      children: html`<span class="sr-only">Open menu</span>${MoreHorizontalIcon()}`,
    })}${DropdownMenuContent({
      align: 'end',
      class: 'w-40',
      children: () => html`
        ${DropdownMenuGroup({
          children: html`
            ${DropdownMenuLabel({ children: 'Actions' })}
            ${DropdownMenuItem({ onSelect: () => navigator.clipboard.writeText(payment.id), children: 'Copy payment ID' })}
          `,
        })}
        ${DropdownMenuGroup({
          children: html`
            ${DropdownMenuItem({ children: 'View customer' })}
            ${DropdownMenuItem({ children: 'View payment details' })}
          `,
        })}
      `,
    })}`,
  })

const columns: Column<Payment>[] = [
  {
    key: 'status',
    header: 'Status',
    sortable: false,
    hideable: true,
    cell: (payment) => html`<div class="capitalize">${payment.status}</div>`,
  },
  {
    key: 'email',
    header: 'Email',
    hideable: true,
    cell: (payment) => html`<div class="lowercase">${payment.email}</div>`,
  },
  {
    key: 'amount',
    header: html`<div class="text-right">Amount</div>`,
    sortable: false,
    hideable: true,
    cell: (payment) => html`<div class="text-right font-medium">${money.format(payment.amount)}</div>`,
  },
  { key: 'actions', header: '', sortable: false, cell: actions },
]

DataTable<Payment>({
  class: 'w-full',
  columns,
  rows: payments,
  rowKey: (payment) => payment.id,
  selectable: true,
  selectAllLabel: 'Select all',
  selectRowLabel: () => 'Select row',
  pageSize: 10,
  pagination: 'simple',
  selectionSummary: (selected, total) => `${selected} of ${total} row(s) selected.`,
  filterPlaceholder: 'Filter emails...',
  filterMatch: (payment, query) => payment.email.toLowerCase().includes(query),
})
```

A column without `cell` shows the row's property named by its `key`. Every column sorts unless it says otherwise: its header is a ghost button, and a click on it sorts ascending, the next one descending, the one after ascending again, and a click on another column starts that one ascending.

## Examples

### Columns

```ts
import { Badge, Button, type Column } from '@c9up/nebula'

const joined = new Intl.DateTimeFormat('en', { dateStyle: 'medium' })

const columns: readonly Column<Member>[] = [
  { key: 'name', header: 'Name' },
  { key: 'role', header: 'Role', cell: (member) => Badge({ variant: 'secondary', children: member.role }) },
  {
    key: 'joined',
    header: 'Joined',
    cell: (member) => joined.format(member.joined),
    sortValue: (member) => member.joined.getTime(),
  },
  { key: 'actions', header: '', sortable: false, class: 'w-10', cell: (member) => Button({ variant: 'ghost', size: 'sm', children: 'Edit', onClick: () => edit(member) }) },
]
```

Sorting reads the row's property, not what `cell` renders. Numbers compare as numbers — 9 before 100 — and anything else as text, through `localeCompare`; a `Date` would sort by its string form, so `sortValue` hands over its timestamp. A column whose `key` is not a property at all (`actions`) is `sortable: false`. The sort works on a copy: your array is never reordered.

### Filter and pages

```ts
DataTable<Member>({
  columns,
  rows: members,
  rowKey: (member) => member.email,
  pageSize: 20,
  filterPlaceholder: 'Filter by name or email…',
  filterMatch: (member, query) =>
    member.name.toLowerCase().includes(query) || member.email.toLowerCase().includes(query),
})
```

The filter box appears when `filterMatch` is given — it says what the box searches. The query reaches it trimmed and lowercased, and an empty query shows every row. Typing returns to the first page. `pageSize` adds the pager under the table; without it every row is there, in a box that scrolls — see [many rows](#many-rows). When the filter leaves fewer pages than the one you were on, the table shows the last page rather than an empty one.

### Many rows

<Demo name="data-table-virtual" :min-height="460" />

```ts
DataTable<Payment>({
  columns,
  rows: payments, // 10,000
  rowKey: (payment) => payment.id,
  selectable: true,
  filterMatch: (payment, query) => payment.email.includes(query),
  scrollClass: 'max-h-80',
})
```

Without `pageSize`, the table scrolls inside its own box, `max-h-96` unless `scrollClass` says otherwise, under a header that stays in place. Only the rows in view are built, plus five on each side; two empty rows above and below hold the height of the others, so the scroll bar has the length of the whole table. The rows stay real table rows: the columns line up as in any table, and sorting, the filter and the selection work on every row, built or not.

Each row is measured once built: a row that wraps onto two lines takes its height, and `rowHeight` is only the guess for the rows not yet seen (`37`, a row of text). The columns size themselves on the rows in view, so give a width to a column whose content varies (`class: 'w-32'`), or it widens and narrows as you scroll.

`virtual: false` builds every row, in a table that grows with them. Use it for a short table that the browser's find-in-page must search whole: <kbd>Ctrl</kbd>+<kbd>F</kbd> only finds the rows that are built.

### Selecting rows

```ts
import { html, signal } from '@c9up/aurora'

const chosen = signal<readonly string[]>([])

html`
  ${DataTable<Member>({
    columns,
    rows: members,
    rowKey: (member) => member.email,
    pageSize: 20,
    selectable: true,
    onSelectionChange: chosen,
  })}
  ${Button({
    variant: 'destructive',
    disabled: () => chosen().length === 0,
    children: () => `Remove ${chosen().length}`,
    onClick: () => remove(chosen()),
  })}
`
```

`selectable` adds a checkbox column. The selection is a list of `rowKey`s, kept across pages, sorting and the filter. The header checkbox acts on the **visible page only** — without `pageSize`, every row the filter keeps — selecting rows the user cannot see, and may have filtered away on purpose, is how a bulk action deletes more than was meant. It shows the mixed state when part of the page is selected. The table holds the selection itself and reports it through `onSelectionChange`; a key stays selected when its row leaves `rows`.

### Rows that change

```ts
const rows = signal<readonly Member[]>([])

setInterval(async () => rows(await fetchMembers()), 10_000)

DataTable<Member>({
  columns,
  rows,
  rowKey: (member) => member.email,
  pageSize: 20,
  autoResetPage: false,
  emptyMessage: 'No members yet.',
})
```

`rows` takes an accessor. New rows keep the sort and the filter; by default they also send the table back to the first page, since the page was chosen in data that is gone. `autoResetPage: false` keeps the page for rows refreshed in place, like this polled list. An accessor must return the same array until the data changes — a fresh array on every read counts as new data every time.

Rows are kept by `rowKey`, through aurora's [`each`](/en/guides/frontend/aurora/signals#lists-—-each). A row whose key is still there keeps its element, along with an open menu, the focus or the hover inside it, and moves when the sort or the page changes its place. Its cells are redrawn when its element is a different object; a re-read that returns the same objects redraws nothing.

### In another language

```ts
DataTable<Member>({
  columns,
  rows: members,
  rowKey: (member) => member.email,
  pageSize: 20,
  selectable: true,
  filterPlaceholder: 'Filtrer…',
  filterMatch: (member, query) => member.name.toLowerCase().includes(query),
  selectAllLabel: 'Tout sélectionner sur cette page',
  selectRowLabel: (member) => `Sélectionner ${member.name}`,
  emptyMessage: 'Aucun résultat.',
  paginationLabels: {
    navigation: 'pagination',
    previous: 'Précédent',
    previousPage: 'Page précédente',
    next: 'Suivant',
    nextPage: 'Page suivante',
    morePages: 'Autres pages',
  },
})
```

A key left out of `paginationLabels` keeps its English default.

## API

### DataTable

`DataTable<Row>(props: DataTableProps<Row>): TemplateResult`

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` | `readonly Column<Row>[]` | — | The columns, in order. Read once, at setup. |
| `rows` | `Reactive<readonly Row[]>` | — | The rows, or an accessor for rows that change. |
| `rowKey` | `(row: Row) => string` | — | A stable identity per row — what the selection holds, and what keeps a row's element across changes. |
| `pageSize` | `number` | — | Rows per page. Omit to show every row, in a box that scrolls, and no pager. |
| `virtual` | `boolean` | `true` | Without `pageSize`, build only the rows in view. `false` builds every row. Ignored with `pageSize`. |
| `scrollClass` | `string` | `'max-h-96'` | The classes of the box that scrolls, when virtual: its height. |
| `rowHeight` | `number` | `37` | A row's height before it is measured, in pixels, when virtual. |
| `initialViewport` | `number` | `384` | The box's height assumed before it is measured, in pixels: it sets the rows the server renders. |
| `autoResetPage` | `boolean` | `true` | Return to the first page when `rows` changes. |
| `filterPlaceholder` | `string` | `'Filter…'` | The filter box's placeholder. |
| `filterLabel` | `string` | `filterPlaceholder`, else `'Filter…'` | The filter box's accessible name. |
| `filterMatch` | `(row: Row, query: string) => boolean` | — | Shows the filter box; says whether a row matches the trimmed, lowercased query. |
| `selectable` | `boolean` | `false` | Adds the checkbox column. |
| `selectAllLabel` | `string` | `'Select all rows on this page'` | The header checkbox's accessible name. |
| `selectRowLabel` | `(row: Row) => string` | `` `Select row ${key}` `` | A row checkbox's accessible name. |
| `paginationLabels` | `Partial<PaginationLabels>` | the [Pagination](/en/nebula/components/pagination#paginationlabels) defaults | The pager's words. |
| `onSelectionChange` | `(keys: readonly string[]) => void` | — | The selected keys, after every change. |
| `selectionSummary` | `(selected: number, total: number) => Child` | — | With `selectable`, a line under the table counting the selected rows among those the filter keeps. |
| `pagination` | `'numbered' \| 'simple'` | `'numbered'` | The page links, or a Previous and a Next button. |
| `columnsLabel` | `string` | `'Columns'` | The button of the columns menu, shown once a column is `hideable`. |
| `emptyMessage` | `Child` | `'No results.'` | Shown across the table when no row is left. |
| `class` | `string` | — | Merged into the root's classes. |

### Column

| Field | Type | Default | Description |
|---|---|---|---|
| `key` | `string` | — | Identifies the column; also the property read when there is no `cell` or `sortValue`. |
| `header` | `Child` | — | The header's content. |
| `cell` | `(row: Row) => Child` | the property named by `key` | Renders the cell. Strings, numbers and booleans show as they are, `null` and `undefined` as an empty cell, anything else through `String()`. |
| `sortable` | `boolean` | sortable unless `false` | `false` takes the column out of sorting. |
| `sortValue` | `(row: Row) => string \| number` | the property named by `key` | What to compare when sorting. |
| `hideable` | `boolean` | `false` | Lists the column in the columns menu, where it can be hidden. |
| `menuLabel` | `string` | `key` | The column's name in the columns menu. |
| `class` | `string` | — | Classes for the column's header and cells. |

## Accessibility

A sortable header holds a button that sorts, and carries `aria-sort` — `none`, `ascending` or `descending`: the chevron says which column is sorted to anyone who can see it, the attribute says it to everyone else. A column with `sortable: false` has none. The checkboxes are named by `selectAllLabel` and `selectRowLabel`, a selected row is marked `data-state="selected"`, and the filter is an `<input type="search">` named by `filterLabel`.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Reaches the filter box, the columns menu, the sort buttons, the checkboxes and the Previous / Next buttons. Without `pageSize`, it walks the rows past the ones built: the browser scrolls the focused row into view, and the rows after it are built. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Sorts by the focused header. |
| <kbd>Space</kbd> | Toggles the focused checkbox. |

Without `pageSize`, the `<table>` carries `aria-rowcount`, the rows of the whole table with its header, and each row its `aria-rowindex`: a screen reader announces "row 4,000 of 10,001" although twenty rows exist. A row scrolled far out of view is taken out of the page, with the focus if it held it.

The numbered pager's links carry no `href`, which leaves them out of the tab order; `pagination: 'simple'` pages with two buttons the keyboard reaches. A server-paged table is composed from [Table](/en/nebula/components/table) and [Pagination](/en/nebula/components/pagination), with an `href` on each page link.

The filter placeholder and name, the checkbox names, the empty message and the pager's words are built-in English; the props above replace them — see [languages](/en/nebula/languages).
