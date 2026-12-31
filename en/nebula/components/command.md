# Command

The palette: type to filter, arrows to move, Enter to run. It is a list you place anywhere — in a page, a popover, a sidebar. [CommandDialog](/en/nebula/components/command-dialog) puts it in a modal opened by a shortcut. To pick a value in a form, use [Combobox](/en/nebula/components/combobox).

Filtering happens without re-rendering. Each item registers itself as it is built, then hides itself when the query stops matching it: rebuilding the list on every keystroke would lose the DOM the highlight and the scroll position live in. A group hides itself the same way once none of its own items are showing, so a heading is never shown without items. The best matches go to the top the same way, by their CSS `order`, never by moving the DOM.

The arrows never take focus out of the search field. The list is a `listbox` whose options are pointed at rather than focused, which lets a screen reader read each result as the arrows pass over it while typing keeps working.

```sh
ream nebula:add command
```

Organism · `organisms/Command.ts` · `lib/commandScore.ts` · `primitives/virtualList.ts`

## Usage

<Demo name="command" />

```ts
import { html } from '@c9up/aurora'
import {
  CalendarIcon, Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
  CommandSeparator, CommandShortcut,
} from '@c9up/nebula'

Command({
  class: 'max-w-sm rounded-lg border',
  children: () => html`
    ${CommandInput({ placeholder: 'Type a command or search...' })}
    ${CommandList({ children: () => html`
      ${CommandEmpty({ children: 'No results found.' })}
      ${CommandGroup({ heading: 'Suggestions', children: () => html`
        ${CommandItem({ value: 'calendar', textValue: 'Calendar', children: html`${CalendarIcon()}<span>Calendar</span>` })}
        ${CommandItem({ value: 'emoji', children: 'Search Emoji' })}
        ${CommandItem({ value: 'calculator', children: 'Calculator', disabled: true })}
      ` })}
      ${CommandSeparator({})}
      ${CommandGroup({ heading: 'Settings', children: () => html`
        ${CommandItem({ value: 'profile', textValue: 'Profile', children: html`<span>Profile</span>${CommandShortcut({ children: '⌘P' })}` })}
        ${CommandItem({ value: 'billing', textValue: 'Billing', children: html`<span>Billing</span>${CommandShortcut({ children: '⌘B' })}` })}
        ${CommandItem({ value: 'settings', textValue: 'Settings', children: html`<span>Settings</span>${CommandShortcut({ children: '⌘S' })}` })}
      ` })}
    ` })}
  `,
})
```

`Command`, `CommandList` and `CommandGroup` take their parts in a thunk — see [composition](/en/nebula/composition).

## Examples

### Groups, separators, shortcuts

```ts
import { html } from '@c9up/aurora'
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
  CommandSeparator, CommandShortcut,
} from '@c9up/nebula'

Command({
  children: () => html`
    ${CommandInput({})}
    ${CommandList({ children: () => html`
      ${CommandEmpty({ children: 'No results found.' })}
      ${CommandGroup({ heading: 'Files', children: () => html`
        ${CommandItem({ value: 'new', textValue: 'New file', children: html`New file${CommandShortcut({ children: '⌘N' })}` })}
        ${CommandItem({ value: 'save', textValue: 'Save', children: html`Save${CommandShortcut({ children: '⌘S' })}` })}
      ` })}
      ${CommandSeparator({})}
      ${CommandGroup({ heading: 'Help', children: () => CommandItem({ value: 'docs', children: 'Documentation' }) })}
    ` })}
  `,
})
```

`CommandShortcut` only displays the keys: bind the real shortcut yourself.

### Fuzzy search

<Demo name="command-fuzzy" :min-height="360" />

The search is fuzzy, as cmdk's: the typed letters must appear in the item's text in that order, not next to each other. `nf` finds *New file*, `fmt` finds *Format document*. The items are sorted by how well they match, best first, and a group goes where its best item goes. The score is cmdk's `command-score`:

- a letter right after the previous one, or at the start of a word, costs almost nothing; a jump inside a word costs more, and each skipped letter a little more;
- a different case costs a hair; two swapped letters are forgiven;
- `keywords` count as part of the text.

An item's text is `children` when it is a string; when `children` is markup — a shortcut beside the label, an icon — give `textValue`, or the item is matched on its `value`. `keywords` adds terms the label does not contain:

```ts
CommandItem({ value: 'open', children: 'Open folder', keywords: ['directory'] })
```

Typing `directory` finds *Open folder*. The score is available on its own, `commandScore(text, query, keywords?)`, from 0 (no match) to 1 (the same text).

The sort moves the items without rebuilding them: each item, group and `CommandItems` takes its place through its CSS `order`, so the highlight and the scroll position are never lost. The arrows, <kbd>Home</kbd> and <kbd>End</kbd> walk the sorted order, and the first match is the highlighted one.

| Prop of `Command` | Effect |
|---|---|
| `shouldFilter={false}` | Neither filters nor sorts: the list is left as given, for a palette that filters its own options. |
| `shouldSort={false}` | Filters, but the items keep their order. |
| `matching="substring"` | The built-in match is a plain substring of the text or a keyword, ignoring case, in the items' order. |
| `filter` | Your own, see below. |

### Marking the letters found

`highlight` marks the letters of the query that the item's text matched, in a `<span data-slot="command-match">` of their own. It applies to an item whose `children` is a string, and to the text of `CommandItems` options written without `render` (an option with `render` draws its own). The marked text sits in one wrapper, so the accessible name stays the item's text, read in one piece.

<Demo name="command-fuzzy-items" :min-height="380" />

### Your own filter

`filter` replaces the built-in one. It receives the item's `value`, `textValue` and `keywords` and the query. A number is a score, as cmdk's `filter`: 0 hides the item, and the higher it is the closer to the top the item goes. A boolean keeps or hides the item and leaves the order alone. `defaultFilter` (the substring match) is exported, and so is `commandScore`:

```ts
import { html } from '@c9up/aurora'
import { Command, commandScore } from '@c9up/nebula'

const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '')

// Fuzzy, ignoring accents: `cafe` finds Café.
Command({
  filter: (candidate, query) => commandScore(fold(candidate.textValue), fold(query), candidate.keywords.map(fold)),
  children: () => html`…`,
})
```

The signature is not cmdk's `filter(value, search, keywords)`, on purpose. In cmdk, `value` is the text being matched. Here `value` identifies the item and the text matched is `textValue`, so the filter receives the candidate with both. To reuse a filter written for cmdk, pass it the one it expects:

```ts
Command({
  // `textValue` for a filter that reads the label, `value` for one that looks the item up.
  filter: (candidate, query) => cmdkFilter(candidate.textValue, query, [...candidate.keywords]),
  children: () => html`…`,
})
```

### One handler for every item

Each item runs its own `onSelect`; the palette's `onSelect` then receives the item's `value`. Use the second when the items are data:

```ts
import { html } from '@c9up/aurora'
import { Command, CommandInput, CommandItem, CommandList } from '@c9up/nebula'

const pages = [
  { value: '/settings', label: 'Settings' },
  { value: '/billing', label: 'Billing' },
]

Command({
  onSelect: (value) => navigate(value),
  children: () => html`
    ${CommandInput({ placeholder: 'Go to…' })}
    ${CommandList({ children: () => pages.map((page) => CommandItem({ value: page.value, children: page.label })) })}
  `,
})
```

`value` identifies the item: keep it unique within a palette.

### A list that changes

An item registers when it is built and leaves the palette when it unmounts. So the items can come from a signal, for example search results:

```ts
import { html, signal } from '@c9up/aurora'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@c9up/nebula'

const results = signal<readonly { value: string; label: string }[]>([])

Command({
  children: () => html`
    ${CommandInput({})}
    ${CommandList({ children: () => html`
      ${CommandEmpty({ children: 'No results found.' })}
      ${() => results().map((result) => CommandItem({ value: result.value, children: result.label }))}
    ` })}
  `,
})
```

When the highlighted item unmounts, the highlight goes back to the first match. `CommandEmpty` shows again once every item has unmounted. An item rendered again under the same `value` runs its new `onSelect`.

### Long lists

<Demo name="command-items" :min-height="420" />

```ts
import { html } from '@c9up/aurora'
import { Command, CommandEmpty, CommandInput, CommandItems, CommandList, FileCodeIcon } from '@c9up/nebula'

Command({
  onSelect: (path) => openFile(path),
  children: () => html`
    ${CommandInput({ placeholder: 'Go to a file…' })}
    ${CommandList({ children: () => html`
      ${CommandEmpty({ children: 'No file found.' })}
      ${CommandItems<ProjectFile>({
        items: files, // 5,000
        value: (file) => file.path,
        textValue: (file) => file.name,
        keywords: (file) => [file.folder],
        group: (file) => `src/${file.folder}`,
        render: (file) => html`${FileCodeIcon()}<span class="truncate">${file.name}</span>`,
      })}
    ` })}
  `,
})
```

Items written one by one with `CommandItem` are all built: each registers with the palette as it is built, so none can stay unbuilt. Past a few hundred options, give them as data to `CommandItems`, which builds only the ones in view — a dozen options are all built, since they all fit; five thousand cost the same dozen. `CommandList` is the box that scrolls (`max-h-72`).

The palette still filters, counts and runs every option, built or not. The arrows, <kbd>Home</kbd> and <kbd>End</kbd> scroll the list to the option they highlight, which builds it; after each keystroke in the field, the list goes back to the first match. `group` gives each option a heading: options that follow one another under the same heading share it, and a heading with no match left is dropped. A heading stays at the top of the list while its options scroll under it, and the next one pushes it out. Each option is measured once built, so an option on two lines takes its height; `itemHeight` is only the guess for those not yet seen.

`CommandItems` can follow `CommandItem`s and `CommandGroup`s in the same list: the arrows walk from one to the other, in the order they are written. Its options share the palette's `filter`, `loop` and `onSelect`, and are sorted by score with the rest: its groups go in order of their best option. Sorting 5,000 options costs a couple of milliseconds a keystroke (checked under 16 ms in Chromium).

## API

### Command

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The input and the list. |
| `label` | `Reactive<string>` | `'Command menu'` | The search field's accessible name. A screen reader reads it; it is never shown. |
| `filter` | `(candidate: CommandCandidate, query: string) => boolean \| number` | fuzzy `commandScore` | A score (0 hides, higher goes first) or a boolean (keeps or hides, order unchanged). |
| `shouldFilter` | `boolean` | `true` | `false`: no filtering and no sorting, the list is left as given (cmdk's `shouldFilter`). |
| `shouldSort` | `boolean` | `true` | `false`: filter only, the items keep their order. |
| `matching` | `'fuzzy' \| 'substring'` | `'fuzzy'` | How the built-in filter matches. `'substring'` is the plain match, in the items' order. |
| `highlight` | `boolean` | `false` | Marks the letters matched in an item's text (`data-slot="command-match"`). |
| `loop` | `boolean` | `false` | The arrows wrap from the last match to the first and back. |
| `onSelect` | `(value: string) => void` | — | Called with the `value` of any item run, after the item's own `onSelect`. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |

### CommandInput

A search icon and the field.

| Prop | Type | Default | Description |
|---|---|---|---|
| `placeholder` | `string` | `'Type a command or search…'` | The field's placeholder. |
| `class` | `Reactive<string>` | — | Merged into the `<input>`'s classes. |

### CommandList

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | `CommandEmpty`, groups, items, separators. |
| `label` | `Reactive<string>` | `'Suggestions'` | The list's accessible name. |
| `class` | `Reactive<string>` | — | Merged into the list's classes. It scrolls past 288 px (`max-h-72`). |

### CommandEmpty

Shown only while the query matches nothing.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The message. |
| `class` | `Reactive<string>` | — | Merged into its classes. |

### CommandGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `heading` | `Slot` | — | Shown above the items. |
| `children` | `Parts` | — | The group's items. |
| `class` | `Reactive<string>` | — | Merged into the group's classes. |

### CommandItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Required. Identifies the item and is what `Command`'s `onSelect` receives. |
| `children` | `Slot` | — | The item's content. |
| `textValue` | `string` | `children` when it is a string, else `value` | What the filter matches. |
| `keywords` | `readonly string[]` | `[]` | Extra terms that match the item. |
| `disabled` | `boolean` | `false` | The item stays on screen, dimmed, while the query matches it, but the highlight skips it and it never runs. |
| `checked` | `Reactive<boolean>` | `false` | Shows a check mark at the end of the item, for one that stands for a chosen value. Hidden when the item has a `CommandShortcut`. |
| `onSelect` | `() => void` | — | Runs when the item is chosen. |
| `class` | `Reactive<string>` | — | Merged into the item's classes. |

### CommandItems

A long list of options, given as data; only those in view are built. Generic: `CommandItems<T>`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | Required. The options. An accessor or a signal to follow a list that changes. |
| `value` | `(item: T) => string` | — | Required. The option's value, unique in the palette: what `Command`'s `onSelect` receives. |
| `textValue` | `(item: T) => string` | the value | What the filter matches and, without `render`, what shows. |
| `keywords` | `(item: T) => readonly string[]` | `[]` | Extra terms that match the option. |
| `disabled` | `(item: T) => boolean` | — | As `CommandItem`'s `disabled`. |
| `group` | `(item: T) => string \| undefined` | — | The heading the option sits under. |
| `render` | `(item: T) => Slot` | its `textValue` | The option's content. |
| `checked` | `(item: T) => boolean` | — | Shows the trailing check. Signals read there are followed. |
| `onSelect` | `(item: T) => void` | — | Runs when the option is chosen, before `Command`'s `onSelect`. |
| `itemHeight` | `number` | `32` | An option's height before it is measured, in pixels. |
| `initialViewport` | `number` | `288` | The list's height assumed before it is measured, in pixels: it sets the options the server renders. |
| `class` | `Reactive<string>` | — | Merged into the classes of the block that holds the options. |

### CommandSeparator

A rule between groups or items. It is hidden while the field holds a query, as cmdk's: what it separated is filtered and sorted. This holds with `shouldFilter={false}` too.

| Prop | Type | Default | Description |
|---|---|---|---|
| `alwaysRender` | `boolean` | `false` | Stays during a search. A separator has no score, so while the items are sorted it stands above them. |
| `class` | `Reactive<string>` | — | Merged into the rule's classes. |

### CommandShortcut

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The keys, right-aligned in the item. Display only. |
| `class` | `Reactive<string>` | — | Merged into its classes. |

### commandScore

`commandScore(text: string, query: string, keywords?: readonly string[]): number` — cmdk's `command-score`: 0 for no match, up to 1 for the same text. It is what `Command` sorts by.

### defaultFilter

`defaultFilter(candidate: CommandCandidate, query: string): boolean` — the substring filter, what `matching="substring"` uses. An empty query matches everything; otherwise the item matches when its `textValue` or one of its `keywords` contains the query, ignoring case.

`CommandCandidate` is `{ readonly value: string; readonly textValue: string; readonly keywords: readonly string[] }`.

## Accessibility

The field is `role="combobox"` with `aria-controls` pointing at the list and `aria-activedescendant` at the highlighted item. The field takes its name from `label` on `Command`, through a hidden `<label>`. The list is `role="listbox"`, named by its own `label`. Each item `role="option"` with `aria-selected="true"` on the highlighted one. A group is `role="group"`. Filtered-out items and empty groups are `hidden`, so they leave the accessibility tree too.

An option of `CommandItems` scrolled out of view by hand is no longer in the document: `aria-activedescendant` is removed until it is built again. It stays the highlighted one, so <kbd>Enter</kbd> runs it and the arrows go on from it, scrolling back to it.

The options of `CommandItems` carry `aria-setsize`, the number of its options the query keeps, and `aria-posinset`, their place among them: a screen reader announces "12 of 5,000" although a dozen exist. Its headings are text, `role="presentation"`, as `CommandGroup`'s.

The keyboard never takes focus out of the field. Disabled items are skipped. Before the user moves, the first match is highlighted; every change to the query brings the highlight back to the first match, so Enter never runs an item the query has hidden. The pointer moving onto an item highlights it.

| Key | Action |
|---|---|
| <kbd>ArrowDown</kbd>, <kbd>ArrowUp</kbd> | Highlight the next or previous match and scroll it into view. At the ends the highlight stays put, unless `loop` is set. |
| <kbd>Home</kbd>, <kbd>End</kbd> | Highlight the first or the last match. |
| <kbd>Enter</kbd> | Run the highlighted item. |

The field's placeholder and the two names are English by default; `placeholder` and the `label` props replace them, and `CommandEmpty` says whatever you give it — see [languages](/en/nebula/languages).
