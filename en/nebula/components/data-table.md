# DataTable

A table with sorting, filtering, paging and row selection, built on the [Table](/en/nebula/components/table) parts. It covers sorting, filtering, paging and selection, and what shadcn's examples draw from TanStack Table besides: [grouped column headers](#grouped-headers), [pinned columns](#pinned-columns), [faceted filters](#faceted-filters) and a [server mode](#server-mode). Without `pageSize`, it builds only the rows in view, so ten thousand rows scroll as lightly as twenty.

By default everything happens on an in-memory array: sorting compares values, the filter scans rows, paging slices. That holds tens of thousands of rows — the browser builds only those in view — but every row still has to be loaded. Beyond that the work belongs on the server: `manualSorting`, `manualFiltering` and `manualPagination` hand each step to you, the table reports the state to load, and you give it the rows and their `rowCount`. See [server mode](#server-mode).

`DataTable` is a generic function, `DataTable<Row>(props)`, so `cell`, `sortValue` and `filterMatch` receive your own row type rather than a record of unknowns.

```sh
ream nebula:add data-table
```

Organism · `organisms/DataTable.ts` · [Button](/en/nebula/components/button), [Badge](/en/nebula/components/badge), [Checkbox](/en/nebula/components/checkbox), [DropdownMenu](/en/nebula/components/dropdown-menu), [Input](/en/nebula/components/input), [Pagination](/en/nebula/components/pagination), [Popover](/en/nebula/components/popover), [Table](/en/nebula/components/table)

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

### Grouped headers

<Demo name="data-table-groups" />

```ts
DataTable<Task>({
  columns: [
    { key: 'id', header: 'ID' },
    { key: 'title', header: 'Title', group: 'Task' },
    { key: 'owner', header: 'Owner', group: 'Task' },
    { key: 'status', header: 'Status', group: ['Progress', 'State'] },
    { key: 'priority', header: 'Priority', group: ['Progress', 'State'] },
    { key: 'estimate', header: 'Hours', group: 'Progress' },
  ],
  rows: tasks,
  rowKey: (task) => task.id,
})
```

`group` is the header over a column, or the headers over it from the outermost to the innermost. The header then has one row per level; neighbouring columns with the same group share one cell that spans them (`colspan`, `scope="colgroup"`), and a column's own header spans down to the last row (`rowspan`). A column with no group sits alone in the first row and spans the whole header, and so does the checkbox column. Only neighbours merge: two columns with the same group that something separates get a cell each, and a hidden column or a pinned one leaves or joins its group's run. A group whose columns are not all pinned to the same side is cut at the pinned edge, one cell over each part, each with the group's name, so the part over the pinned columns stays with them.

### Pinned columns

<Demo name="data-table-pinning" :min-height="420" />

```ts
DataTable<Task>({
  columns: [
    { key: 'id', header: 'ID', pin: 'left', pinnable: true },
    { key: 'title', header: 'Title', pinnable: true },
    { key: 'estimate', header: 'Hours', pin: 'right', pinnable: true },
  ],
  rows: tasks,
  rowKey: (task) => task.id,
})
```

`pin: 'left' | 'right'` pins a column at first, and `pinnable` puts a small menu in its header — Pin left, Pin right, Unpin — so the user chooses. Pinned columns move to their edge, as in TanStack Table (the left ones first, in the order they were pinned), and stay in place when the table scrolls sideways, in the header and in the rows, with the header's own vertical stickiness and the checkbox column: it sticks too, before the left columns, as soon as one is pinned. After a choice in the menu, the focus is back on the same column's menu button, at its new place.

The offsets are the widths of the columns pinned before: the table measures them by script and hands them to the cells as custom properties, never as a `style` attribute in the HTML the server sends. Before the script runs the pinned columns are ordinary cells and the box scrolls natively. Up to eight columns per edge stick. Pinned cells are opaque (`bg-background`), so they hide what scrolls under them.

Control the pinning with `columnPinning` (`{ left: string[], right: string[] }`, by column key) and `onColumnPinningChange`.

### Faceted filters

<Demo name="data-table-facets" :min-height="420" />

```ts
DataTable<Task>({
  columns: [
    { key: 'title', header: 'Title' },
    {
      key: 'status',
      header: 'Status',
      facet: { options: [{ value: 'todo', label: 'To do' }, { value: 'done', label: 'Done' }] },
    },
    { key: 'priority', header: 'Priority', facet: true },
  ],
  rows: tasks,
  rowKey: (task) => task.id,
  pageSize: 10,
})
```

A column with `facet` gets a button in the toolbar, as shadcn's "tasks" example: a dashed button that opens a list of the column's values with the number of rows each has, several chosen at once, and shows what is chosen as badges (a count past two). Within a column the values are alternatives (`todo` or `done`); between columns and with the filter box they combine (`and`). The counts follow the other filters: they are what each value would show given everything else, and a column's own choice does not shape its own counts. A value that no row has stays in the list with a count of `0`. When the rows are only a page of the whole (`manualFiltering` or `manualPagination`), a facet without `counts` shows no number.

`facet: true` lists the distinct values of the property named by the column's `key`, sorted. Give an object to choose: `title` (the button's name, by default the column's `menuLabel`, its header when that is text, or its `key`), `value` (`(row) => string | string[]`, for a row with several tags), `options` (`{ value, label }`, in the order shown, including values no row has) and `counts` (see [server mode](#server-mode)). The list is a popover, not a menu, which would close at each choice. A Reset button shows while a filter is on, and Clear filters empties one column.

### Server mode

<Demo name="data-table-server" :min-height="460" />

```ts
const rows = signal<readonly Task[]>([])
const count = signal(0)
const loading = signal(false)
const page = signal(1)

DataTable<Task>({
  columns,
  rows,
  rowKey: (task) => task.id,
  pageSize: 20,
  manualSorting: true,
  manualFiltering: true,
  manualPagination: true,
  rowCount: count,
  loading,
  page,
  filterPlaceholder: 'Filter tasks…',
  onStateChange: async ({ sorting, filters, page: next, pageSize }) => {
    loading(true)
    const result = await fetchTasks({ sorting, filters, page: next, pageSize })
    rows(result.rows)
    count(result.total)
    page(next)
    loading(false)
  },
})
```

The three `manual*` props are TanStack's: each hands one step to you. The table keeps owning the state and reports it — `onStateChange` gets `{ sorting, filters, page, pageSize }` after every change the user makes, and `onSortingChange`, `onFiltersChange` and `onPageChange` get one piece each. Load the rows there. A new filter returns to page 1.

- `manualSorting`: the rows come sorted; the table draws the sort (the chevron, `aria-sort`) and does not apply it.
- `manualFiltering`: the rows come filtered. The filter box shows when `filterPlaceholder` is given (there is no `filterMatch` to say it); the facets list `options` and, since the rows are only a page, take their numbers from `facet.counts` — a `Record<string, number>`, or an accessor of one — that the server computes; without it no number shows.
- `manualPagination`: the rows are the current page, not sliced again. `pageSize` and `rowCount` give the page count; the page is kept when the rows change, since they change at every page. Without `rowCount`, the table has one page.
- `loading` sets `aria-busy="true"` on the `<table>` and dims it. Keep the old rows in place until the new ones arrive, so the table does not flash empty.

To own the state yourself, control it: `sorting` (`{ key, direction } | null`), `filters` (`{ query, facets }`) and `page` (from 1) take a value or an accessor, with `defaultSorting` and `defaultFilters` for the start. A controlled value is the one that shows; the table calls back and waits for you to set it. Server mode and virtual scrolling go together (without `pageSize`, the rows given are the ones scrolled), and so do the selection — kept by `rowKey` across pages — and `rowCount`, which the selection summary uses as its total.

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

A key left out of `paginationLabels` keeps its English default. The words the table adds — the pin menu, the facet buttons — are in `labels`: `pinLeft`, `pinRight`, `unpin`, `columnMenu` (the pin button's name, before the column's), `clearFilters`, `reset` and `selected` (`(count) => string`, the badge past two choices).

## API

### DataTable

`DataTable<Row>(props: DataTableProps<Row>): TemplateResult`

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` | `readonly DataTableColumn<Row>[]` | — | The columns, in order. Read once, at setup. |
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
| `selectionSummary` | `(selected: number, total: number) => Child` | — | With `selectable`, a line under the table counting the selected rows among those the filter keeps; with `manualPagination`, every chosen key, those of the other pages included, even if the current filters leave their rows out. |
| `pagination` | `'numbered' \| 'simple'` | `'numbered'` | The page links, or a Previous and a Next button. |
| `columnsLabel` | `string` | `'Columns'` | The button of the columns menu, shown once a column is `hideable`. |
| `emptyMessage` | `Child` | `'No results.'` | Shown across the table when no row is left. |
| `labels` | `Partial<DataTableLabels>` | English | The words the table adds: `pinLeft`, `pinRight`, `unpin`, `columnMenu`, `clearFilters`, `reset`, `selected`. |
| `manualSorting` | `boolean` | `false` | The rows come sorted: report the sort, do not apply it. |
| `manualFiltering` | `boolean` | `false` | The rows come filtered: report the filters, do not apply them. Shows the filter box with `filterPlaceholder`. |
| `manualPagination` | `boolean` | `false` | The rows are the current page: report the page, do not slice. Needs `pageSize` and `rowCount`. |
| `rowCount` | `Reactive<number>` | — | The rows the server holds for the current filters: the page count, `aria-rowcount` and the selection summary's total. |
| `loading` | `Reactive<boolean>` | `false` | Sets `aria-busy` on the table and dims it. |
| `sorting` | `Reactive<DataTableSort \| null>` | — | The sort, controlled: `{ key, direction: 'asc' \| 'desc' }`, or `null`. |
| `defaultSorting` | `DataTableSort \| null` | `null` | The sort at first, when not controlled. |
| `onSortingChange` | `(sorting: DataTableSort \| null) => void` | — | After the user changes the sort. |
| `filters` | `Reactive<DataTableFilters>` | — | The filters, controlled: `{ query: string, facets: Record<string, string[]> }`. |
| `defaultFilters` | `DataTableFilters` | none | The filters at first, when not controlled. |
| `onFiltersChange` | `(filters: DataTableFilters) => void` | — | After the user changes the filter box or a facet. |
| `page` | `Reactive<number>` | — | The page, from 1, controlled. |
| `onPageChange` | `(page: number) => void` | — | After the page changes. |
| `columnPinning` | `Reactive<DataTableColumnPinning>` | — | The pinned columns, controlled: `{ left, right }`, by key. |
| `onColumnPinningChange` | `(pinning: DataTableColumnPinning) => void` | — | After the user pins or unpins a column. |
| `onStateChange` | `(state: DataTableState) => void` | — | After the sort, the filters or the page change: `{ sorting, filters, page, pageSize }`. The place to load rows in server mode. |
| `class` | `string` | — | Merged into the root's classes. |

### Column

`DataTableColumn<Row>` extends `Column<Row>` with the last four fields. A plain `Column<Row>` is accepted as it is.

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
| `group` | `string \| readonly string[]` | — | The header over the column, or the headers from the outermost to the innermost. See [grouped headers](#grouped-headers). |
| `pin` | `'left' \| 'right'` | — | Pinned to an edge at first. |
| `pinnable` | `boolean` | `false` | Puts a menu in the header that pins the column left or right, or unpins it. |
| `facet` | `true \| DataTableFacet<Row>` | — | A faceted filter over the column's values: `{ title?, value?, options?, counts? }`. See [faceted filters](#faceted-filters). |

## Accessibility

A sortable header holds a button that sorts, and carries `aria-sort` — `none`, `ascending` or `descending`: the chevron says which column is sorted to anyone who can see it, the attribute says it to everyone else. A column with `sortable: false` has none. The checkboxes are named by `selectAllLabel` and `selectRowLabel`, a selected row is marked `data-state="selected"`, and the filter is an `<input type="search">` named by `filterLabel`.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Reaches the filter box, the columns menu, the sort buttons, the checkboxes and the Previous / Next buttons. Without `pageSize`, it walks the rows past the ones built: the browser scrolls the focused row into view, and the rows after it are built. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Sorts by the focused header. |
| <kbd>Space</kbd> | Toggles the focused checkbox. |

Without `pageSize`, the `<table>` carries `aria-rowcount`, the rows of the whole table with its header (every row of it, when the header is grouped), and each row its `aria-rowindex`: a screen reader announces "row 4,000 of 10,001" although twenty rows exist. A row scrolled far out of view is taken out of the page, with the focus if it held it.

A group header is a `<th scope="colgroup">` with its `colspan`, so a screen reader reads a column with the groups over it. The pin menu's button is named by `labels.columnMenu` and the column's name, and the facet lists are groups named by the column's title, each value a checkbox with its count after it. Pinning leaves the order of the cells in the DOM as the order on screen, so reading and Tab follow it. While `loading`, the `<table>` is `aria-busy`.

The numbered pager's links carry no `href`, which leaves them out of the tab order; `pagination: 'simple'` pages with two buttons the keyboard reaches. A server-paged table that wants real links is composed from [Table](/en/nebula/components/table) and [Pagination](/en/nebula/components/pagination), with an `href` on each page link.

The filter placeholder and name, the checkbox names, the empty message and the pager's words are built-in English; the props above replace them — see [languages](/en/nebula/languages).
