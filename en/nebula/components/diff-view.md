# DiffView

The changes of a file or of a commit, unified or side by side. shadcn has no equivalent: it is nebula's own.

`DiffView` takes what `git diff` or `git show` prints, one file or many, or two texts, which it compares line by line itself (Myers' algorithm, in `lib/diff.ts`, with no dependency). Each file has a header that folds it. In a comparison of two texts, a run of unchanged lines is folded into a row that unfolds it. The words changed inside a line are marked. The view is a [virtual list](/en/nebula/virtualization): the demo below holds a file of 50,000 lines and builds about forty rows.

```sh
ream nebula:add diff-view
```

Organism · `organisms/DiffView.ts` · `lib/diff.ts`, `primitives/virtualList.ts`

## Usage

<Demo name="diff-view" :min-height="480" />

```ts
import { html, signal } from '@c9up/aurora'
import { DiffView, type DiffLayout } from '@c9up/nebula'

const patch = await fetch('/api/commits/8b9d4e1/diff').then((r) => r.text())
const layout = signal<DiffLayout>('unified')

html`${DiffView({ diff: patch, layout, label: 'Changes of the commit' })}`
```

## Three ways to give it changes

- `diff`: a diff in the unified format, as `git diff`, `git show` or `diff -u` print it. Several files, renames, new, deleted and binary files are read. The text before the first `diff --git` (the commit's header) is skipped.
- `before` and `after`: two texts, compared in the page. `path` names the file, `oldPath` its old name. Unchanged lines more than `context` lines (3) from a change are folded.
- `files`: files already read, by `parseUnifiedDiff`, `diffTexts` or your own code. The demo mixes both: a patch, and a file of 50,000 lines compared with `diffTexts`.

Comparing two texts costs little when they are close. When they share almost nothing, Myers would be slow: past 2,000 changes (`maxEdits` of `diffTexts`), the middle is shown as removed then added, which stays correct but longer.

A unified diff only holds the lines around each change: its hunks are shown as they are, each after its `@@` header, with no gap to unfold.

## Unified or side by side

`layout` is `"unified"` by default: one column, removed lines then added ones. `"split"` sets the old version on the left and the new one on the right. A removed line and the line added in its place share one row, so the two columns cannot drift apart. A long line widens every row instead of wrapping, and the view scrolls sideways as one block.

## Highlighting code

nebula has no syntax highlighter. `highlight(text, line, file)` hands each line to yours, and returns what the cell shows. When given, the words changed inside a line are not marked: the highlighter owns the line.

```ts
DiffView({
  diff: patch,
  highlight: (text, line, file) => html`${unsafeHTML(myHighlighter(text, languageOf(file.newPath)))}`,
})
```

## What it does not do

No comments on a line, no line selection, no staging of a hunk. Lines have one height, `rowHeight`: a long line scrolls, it does not wrap. A file whose diff is very long is not loaded piece by piece: the whole text is given at once.

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `diff` | `Reactive<string>` | — | A diff in the unified format. |
| `before` | `Reactive<string>` | — | The old text, compared with `after`. |
| `after` | `Reactive<string>` | — | The new text. |
| `path` | `string` | — | The file's path, for the header of a comparison of two texts. |
| `oldPath` | `string` | `path` | Its old path, when it was renamed. |
| `files` | `Reactive<readonly DiffFile[]>` | — | Files already read. |
| `layout` | `Reactive<"unified" \| "split">` | `"unified"` | One column, or the two versions side by side. |
| `context` | `number` | `3` | Unchanged lines kept around a change in a comparison of two texts. |
| `highlight` | `(text: string, line: DiffLine, file: DiffFile) => Child` | — | A line's code, highlighted by your highlighter. |
| `rowHeight` | `number` | `20` | Height of a line, in pixels. A file's header is twice as high. |
| `initialViewport` | `number` | `360` | The height assumed before it is measured: it sets the rows the server renders. |
| `label` | `string` | `"Changes"` | The table's accessible name. |
| `labels` | `DiffViewLabels` | English | What a screen reader hears: `added`, `removed`, `unchanged(count)`, `summary(additions, deletions)`, `status`, `columns`. |
| `emptyMessage` | `Child` | `"No changes."` | Shown when there is no file. |
| `class` | `string` | — | On the root. Its height is the view's: `h-96` by default. |

`lib/diff.ts` is exported too: `diffSequences` (Myers on any two arrays), `diffTexts`, `diffWords`, `parseUnifiedDiff`, and `diffRows`, which lists the rows a view shows.

## Accessibility

The rows form an ARIA `table` of four columns, named by `label`: old line number, new line number, change, code (side by side: old number, before, new number, after). A row of column headers, hidden from sight, names them. The table carries `aria-rowcount` and each row its `aria-rowindex`: a screen reader says "row 12,000 of 55,003" while forty rows exist.

A change is never told by colour alone. Each line carries its `+` or `-`, hidden from screen readers, which hear "added" or "removed" instead. A file's header says its changes in words: "2 additions, 1 deletion". The fold of a file is a button with `aria-expanded`; a folded run of lines is a button that says how many it hides. The table takes the focus (`tabindex="0"`), so the arrow keys scroll it.

## Server rendering

The server renders the first window, sized by `initialViewport`, with no `style` attribute: a Content-Security-Policy without `'unsafe-inline'` accepts it. Until the script runs, the rows sit in the flow one under the other: the page shows the first lines of the diff as plain text.
