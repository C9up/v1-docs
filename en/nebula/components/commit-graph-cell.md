# CommitGraphCell

The graph of one row of a commit history: the lanes that pass through it, the ones that come down into the commit, the ones that leave it for its parents, and the commit's dot. A merge is drawn as a hollow dot. shadcn has no equivalent: it comes with [CommitGraph](/en/nebula/components/commit-graph), and stands on its own so a [DataTable](/en/nebula/components/data-table) can draw the graph in a column.

```sh
ream nebula:add commit-graph-cell
```

Molecule · `molecules/CommitGraphCell.ts` · `lib/commitLayout.ts`

## Usage

<Demo name="commit-graph-cell" :min-height="380" />

```ts
import { CommitGraphCell, DataTable, laneCount, layoutCommits } from '@c9up/nebula'

interface Commit {
  id: string
  parents: string[]
  summary: string
}

const commits: Commit[] = await fetch('/api/commits').then((r) => r.json())

// Laid out once, on the whole list: a row's lanes depend on the rows above it.
const layout = layoutCommits(commits)
const lanes = Math.max(...layout.map(laneCount))
const rowOf = new Map(commits.map((commit, index) => [commit.id, layout[index]]))

DataTable<Commit>({
  rows: commits,
  rowKey: (commit) => commit.id,
  columns: [
    {
      key: 'graph',
      header: '',
      // No vertical padding: the lanes run from one row into the next.
      class: 'w-0 py-0',
      sortable: false,
      cell: (commit) =>
        CommitGraphCell({ row: rowOf.get(commit.id)!, parents: commit.parents, lanes, rowHeight: 36 }),
    },
    { key: 'summary', header: 'Message', sortable: false },
  ],
})
```

The rows must stay in the history's order: a sorted column or a filter would put side by side commits that are not parent and child, and the lines would join them. Pagination keeps the order, and works.

`layoutCommits(commits)` reads only `id` and `parents` and returns one `CommitRow` per commit: its `lane`, and the commits each lane awaits above it (`before`) and below it (`after`). It is pure and takes one pass: 50,000 commits are laid out in a few milliseconds.

Pass the same `lanes` to every row so they all have the same width, and a `rowHeight` equal to the table row's height, so the lanes meet.

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `row` | `Reactive<CommitRow>` | — | The row's lanes, from `layoutCommits`. |
| `parents` | `Reactive<readonly string[]>` | — | The commit's parents, first parent first. Two or more draw a merge. |
| `lanes` | `Reactive<number>` | what the row needs | How many lanes wide to draw. |
| `rowHeight` | `number` | `28` | Height of the row, in pixels. |
| `laneWidth` | `number` | `12` | Width of a lane, in pixels. |
| `class` | `Reactive<string>` | — | Merged with the svg's classes. |

The colours are the `--commit-lane-0` … `--commit-lane-6` variables, by lane: see [CommitGraph](/en/nebula/components/commit-graph#lane-colours).

## Accessibility

The svg is `aria-hidden`: a picture of lanes says nothing a reader can use. Say in the row what matters, such as a merge: [CommitGraph](/en/nebula/components/commit-graph) adds a visually hidden "merge" there.
