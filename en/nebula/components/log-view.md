# LogView

A build or server log of any length, with its terminal colours, a filter, and the end followed as lines arrive. shadcn has no equivalent: it is nebula's own.

`LogView` takes lines as text, ANSI codes and all, or as entries with a level and a time. It reads their colours, numbers them, and follows the end while you are there. The view is a [virtual list](/en/nebula/virtualization): the demo below starts with 200,000 lines, gains one every 400 ms, and builds about forty.

```sh
ream nebula:add log-view
```

Organism · `organisms/LogView.ts` · `lib/ansi.ts`, `lib/ansiPalette.ts`, `primitives/virtualList.ts`

## Usage

<Demo name="log-view" :min-height="480" />

```ts
import { html, signal } from '@c9up/aurora'
import { LogView, type LogLine } from '@c9up/nebula'

const lines = signal<readonly LogLine[]>([])
const source = new EventSource('/api/builds/412/log')
source.onmessage = (event) => lines([...lines(), event.data])

html`${LogView({ lines, label: 'Build log' })}`
```

## Lines

A line is a string or a `LogEntry`: `{ text, level?, time? }`. `level` is `"error"`, `"warn"`, `"info"` or `"debug"`. `time` is a `Date`, shown by `formatTime` (`HH:MM:SS.mmm` in UTC by default, so the server and every browser agree), or text shown as it is. For lines given as text, `levelOf(text)` finds the level; `guessLogLevel` is one, which reads `error`, `warn`, `info` and `debug` and their usual spellings in the first 120 characters of a line.

Give a new array when lines arrive. When the new array starts with the old one, only the lines added at the end are read: their codes stripped, their level found, the filter tried. A log that grows by a line costs a line, not the whole log. A different array is read again from its start.

## Colours

The ANSI codes become classes, never a `style` attribute, so a page under a Content-Security-Policy without `'unsafe-inline'` shows them. The 16 base colours follow the theme, lighter in dark mode. The 256 colours of `38;5;n` are the xterm palette, and an RGB colour (`38;2;r;g;b`) takes the nearest of them. Bold, dim, italic, underline, strike-through and inverse are read. Every other sequence (cursor moves, erasing a line, titles, links) is dropped, and a carriage return keeps only what follows it, as a progress bar does in a terminal.

The text in the page holds no escape code: a copy gives what a reader sees. Line numbers are `select-none`, so a selection over several lines copies their text alone. `parseAnsi`, `stripAnsi` and `ansiClass` are exported, for a line shown elsewhere.

## Following the end

With `follow` (the default), the view opens at the end and stays there as lines arrive. Scroll up and it holds its place: new lines no longer move what you are reading, and a "Jump to the end" button appears. The button, or scrolling back to the bottom, follows again. The server renders the last lines, those a reader sees first.

## Filter and levels

The toolbar has a field that keeps the lines containing its text, case ignored, and, when lines have levels, one toggle per level. A line without a level is always shown. A counter says how many lines are left. `filter` and `levels` can be controlled, with `onFilterChange` and `onLevelsChange`; `toolbar: false` hides the toolbar, for a filter of your own.

Line numbers stay those of the log: a filtered view shows lines 12, 48, 301.

## Links to a line

Each number is a link, `#L120`. Opening the page at that address, or following the link, scrolls the line to the middle of the view and marks it. If the filter hides it, the filter is cleared. `anchor` changes the prefix (two views on one page need two), and `anchor: false` makes plain numbers.

## What it does not do

A line is one row of `rowHeight`: a long line scrolls sideways, it does not wrap. There is no search with a next and previous match, and no folding of a group of lines. The lines are all in memory: a log of millions of lines that must be paged from a server is not covered.

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `lines` | `Reactive<readonly LogLine[]>` | — | The lines: strings with their ANSI codes, or `LogEntry` objects. |
| `levelOf` | `(text: string) => LogLevel \| undefined` | — | The level of a line given as text. `guessLogLevel` is one. |
| `filter` | `Reactive<string \| undefined>` | — | The filter's text. Controlled. |
| `defaultFilter` | `string` | `""` | The filter's first text. |
| `onFilterChange` | `(filter: string) => void` | — | Called when the filter changes. |
| `levels` | `Reactive<ReadonlySet<LogLevel> \| undefined>` | — | The levels shown. Controlled. |
| `defaultLevels` | `ReadonlySet<LogLevel>` | all four | The levels shown first. |
| `onLevelsChange` | `(levels: ReadonlySet<LogLevel>) => void` | — | Called when a level is toggled. |
| `toolbar` | `boolean` | `true` | The filter field and level toggles. |
| `follow` | `boolean` | `true` | Open at the end and follow it. |
| `lineNumbers` | `boolean` | `true` | Number the lines. |
| `anchor` | `string \| false` | `"L"` | The prefix of a line's address, or `false` for numbers that are not links. |
| `formatTime` | `(time: Date \| string) => string` | `formatLogTime` | A time, as shown. |
| `announce` | `boolean` | `true` | Tell a screen reader of new lines. |
| `rowHeight` | `number` | `20` | Height of a line, in pixels. |
| `initialViewport` | `number` | `360` | The height assumed before it is measured: it sets the lines the server renders. |
| `label` | `string` | `"Log"` | The accessible name of the scrolling region. |
| `labels` | `LogViewLabels` | English | `filter`, `levels`, `tags`, `jumpToEnd`, `newLines(count)`, `lineCount(shown, total)`, `line(number)`, `noMatch`. |
| `emptyMessage` | `Child` | `"Nothing logged yet."` | Shown when there is no line. |
| `class` | `string` | — | On the root. Its height is the view's: `h-96` by default. |

## Accessibility

The lines are in a region named by `label`, which takes the focus (`tabindex="0"`) so that the arrow keys and Page Down scroll it. The region is not live: scrolling it would be read out line by line. New lines are told in a separate `role="log"` region, polite, at most once a second: a single new line is read, a burst is counted ("12 new lines", to translate with `labels.newLines`). Set `announce: false` for a log that a reader follows by other means.

A level is never told by colour alone: each line carries its tag in words (`ERR`, `WRN`, `INF`, `DBG`, to translate with `labels.tags`), and the toggles name the levels. The cells of a line are separated by real spaces, so a screen reader reads "120 08:30:01.250 ERR request failed", not the words run together. Each line number is a link named "Line 120".

## Server rendering

The server renders the window in view, sized by `initialViewport`: the last lines when following, the first otherwise. It sends no `style` attribute, so a Content-Security-Policy without `'unsafe-inline'` accepts it, and the colours are classes. Until the script runs, the lines sit in the flow one below the other.
