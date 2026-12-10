# CommitGraph

A commit history drawn as a graph: one row per commit, the lanes of its branches and merges on the left, the branches and tags that point at it, then your columns. shadcn has no equivalent: it is nebula's own, ported from the history view of Workstream.

It knows nothing about git and fetches nothing. The application gives it rows of its own shape and says where each row's id and parents are. Picking a branch, searching, loading the next page and showing a commit's detail stay with the application, which passes the result in.

It is a [virtual list](/en/nebula/virtualization): 50,000 commits build about thirty rows, and the demo below holds 50,000.

```sh
ream nebula:add commit-graph
```

Organism · `organisms/CommitGraph.ts` · [RefBadge](/en/nebula/components/ref-badge), [CommitGraphCell](/en/nebula/components/commit-graph-cell), `lib/commitLayout.ts`, `primitives/virtualList.ts`

## Usage

<Demo name="commit-graph" :min-height="440" />

```ts
import { html, signal } from '@c9up/aurora'
import { CommitGraph, type CommitRef, Input } from '@c9up/nebula'

interface Commit {
  hash: string
  parents: string[]
  summary: string
  author: string
  refs: CommitRef[]
}

// From your API, newest first: `git log --format='%H %P …'`.
const commits: Commit[] = await fetch('/api/commits?branch=main').then((r) => r.json())

const query = signal('')
const selected = signal<string | undefined>(undefined)

html`
  ${Input({ type: 'search', label: 'Search the commits', onInput: (value) => query(value) })}
  ${CommitGraph<Commit>({
    rows: commits,
    commit: (row) => ({ id: row.hash, parents: row.parents }),
    refs: (row) => row.refs,
    columns: [
      { key: 'summary', header: 'Message' },
      { key: 'author', header: 'Author', class: 'w-28 text-muted-foreground' },
      { key: 'hash', header: 'Hash', class: 'w-16 font-mono text-xs', cell: (row) => row.hash.slice(0, 7) },
    ],
    selected,
    onSelect: (row) => selected(row.hash),
    filter: query,
    filterMatch: (row, text) => row.summary.toLowerCase().includes(text),
    footer: html`${commits.length} commits`,
  })}
`
```

## The data it expects

`rows` are your rows, in any shape. Two functions read them:

- `commit(row)` returns `{ id, parents }`: the commit's id and its parents' ids, first parent first. A merge has two parents or more; a root commit has none.
- `refs(row)` returns what points at the commit: `{ kind, name, head? }`, where `kind` is `'branch'`, `'remote'` or `'tag'`, and `head` marks the branch checked out. Each is drawn as a [RefBadge](/en/nebula/components/ref-badge).

The rows come newest first, each commit before its parents, as `git log` lists them. A parent that is not in `rows`, because the next page is not loaded yet, keeps its lane running to the bottom of the list.

The lanes are laid out once for the whole history, in one pass, by `layoutCommits` from `lib/commitLayout.ts`. A lane never moves left when a lane beside it frees, so a branch keeps its column from top to bottom. An accessor for `rows` must return the same array until the data changes: a new array lays the history out again.

## Columns

`columns` are [DataTable](/en/nebula/components/data-table)'s: the same `Column<Row>` type, so one definition can serve both. A column shows the row's property of its `key`, or what its `cell` returns. The first column takes the width left; give the others a width in `class` (`'w-28'`). The order is the history's own, so `sortable` and `hideable` are not read.

The column titles sit over the list. When every title is empty, there is no header row.

## Selection and keyboard

`selected` holds the id of the selected commit, `onSelect` receives the row clicked or picked with <kbd>Enter</kbd>. The list moves an active row with the arrows, without selecting it: browsing 50,000 commits does not load 50,000 details.

## Filter

`filter` is the text the application's search box holds, and `filterMatch(row, text)` says which rows it keeps. The text arrives trimmed and in lower case. While it is not empty, the graph is hidden: a line between two rows that are no longer neighbours would join commits that are not parent and child.

To search on the server rather than in the loaded rows, leave `filter` out and pass the rows the server returned.

## What stays with the application

The component draws what it is given. The rest belongs to the page:

- the branch shown, and the request that loads its commits;
- the search box, and a search on the server if the history is not all loaded;
- the next page: a button in `footer` that appends rows to `rows`;
- a commit's detail, opened from `onSelect`.

## In a DataTable

[CommitGraphCell](/en/nebula/components/commit-graph-cell) draws one row's lanes, and stands on its own: give a [DataTable](/en/nebula/components/data-table) a graph column when you need its sorting, selection or pagination rather than a long list. Its page shows how.

## Lane colours

The lanes take their colours from `--commit-lane-0` to `--commit-lane-6`, set in `theme.css`, and wrap after the seventh lane. The tones are mid-light, readable on a light background and on a dark one. Override them like any theme variable:

```css
:root {
  --commit-lane-0: oklch(0.6 0.2 260);
  --commit-lane-1: oklch(0.65 0.18 145);
}
```

The colours are SVG `stroke` and `fill` attributes, not inline styles: a Content-Security-Policy without `'unsafe-inline'` leaves them alone.

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `rows` | `Reactive<readonly Row[]>` | — | The commits, newest first, each before its parents. |
| `commit` | `(row: Row) => { id: string; parents: readonly string[] }` | — | A row's id and parents, first parent first. |
| `refs` | `(row: Row) => readonly CommitRef[]` | — | The branches, remote branches and tags that point at a row. |
| `columns` | `readonly Column<Row>[]` | — | The cells after the graph and the refs. |
| `selected` | `Reactive<string \| undefined>` | — | The id of the selected commit. |
| `onSelect` | `(row: Row) => void` | — | A row was clicked, or <kbd>Enter</kbd> was pressed on the active row. |
| `filter` | `Reactive<string>` | — | The search text. The graph is hidden while it is not empty. |
| `filterMatch` | `(row: Row, query: string) => boolean` | — | Whether a row matches the text, trimmed and in lower case. |
| `footer` | `Child` | — | Under the list: a count, a "load more" button. |
| `rowHeight` | `number` | `28` | Height of a row, in pixels. |
| `laneWidth` | `number` | `12` | Width of a lane, in pixels. |
| `initialViewport` | `number` | `360` | The list's height assumed before it is measured: it sets the rows the server renders. |
| `label` | `string` | `"Commits"` | The list's accessible name. |
| `mergeLabel` | `string` | `"merge"` | What a screen reader hears on a commit with several parents. |
| `headLabel` | `string` | `"current"` | What a screen reader hears after the name of the checked-out branch. |
| `emptyMessage` | `Child` | `"No commits."` | Shown when there is no row, or none matches the filter. |
| `class` | `string` | — | On the root. Its height is the list's: `h-96` by default. |

## Accessibility

The list is a `listbox`, named by `label`, and each commit an `option` with `aria-selected`. Focus stays on the list, and `aria-activedescendant` names the active row. Each row carries `aria-setsize` and `aria-posinset`: a screen reader announces "12 of 50,000" although thirty rows exist.

The graph is `aria-hidden`: a picture of lanes says nothing a reader can use. A merge says so in words instead, in a visually hidden "merge," before the refs, and the checked-out branch adds "(current)" after its name. The column titles are hidden too: a listbox has no column headers, and a row is read as one line, with a space between its parts.

| Key | Action |
|---|---|
| <kbd>ArrowDown</kbd> / <kbd>ArrowUp</kbd> | Moves the active row. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Moves to the first or the last commit, mounting it. |
| <kbd>PageDown</kbd> / <kbd>PageUp</kbd> | Moves by a screenful. |
| <kbd>Enter</kbd> | Selects the active row. |

## Server rendering

The server renders the first window, sized by `initialViewport`, and the client hydrates it in place, without a jump. Until the script runs, the rows sit in the flow one under the other, so the page already reads as a list.
