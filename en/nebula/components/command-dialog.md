# CommandDialog

The command palette people mean when they say "command palette": a [Command](/en/nebula/components/command) in a modal over the page, opened by a keyboard shortcut, dismissed by Escape or a click outside. Nothing about the palette is re-implemented — the filter, the highlight and the keys are `Command`'s — and this component adds only the modal shell and the shortcut.

The shortcut is opt-in but built in, because binding it correctly is fiddlier than it looks. It goes through aurora's `hotkey`: it listens on the whole page, ignores a character being composed, does not repeat while the keys are held and is removed with the component. It prevents the browser's default, since ⌘K focuses the search bar in several browsers; and it toggles rather than opens, so the same keystroke closes the palette.

The dialog has a title even when none shows. A dialog with no accessible name is announced as just "dialog"; the palette's search field is the visible affordance, and the title is there for the screen reader.

```sh
ream nebula:add command-dialog
```

Organism · `organisms/CommandDialog.ts` · [command](/en/nebula/components/command), [dialog](/en/nebula/components/dialog)

## Usage

<Demo name="command-dialog" :min-height="380" />

```ts
import { html } from '@c9up/aurora'
import {
  CalendarIcon, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
  CommandSeparator, CommandShortcut, Kbd,
} from '@c9up/nebula'

html`<p class="text-muted-foreground text-sm">Press ${Kbd({ children: html`<span class="text-xs">⌘</span>J` })}</p>`

CommandDialog({
  shortcut: 'j',
  children: () => html`
    ${CommandInput({ placeholder: 'Type a command or search...' })}
    ${CommandList({ children: () => html`
      ${CommandEmpty({ children: 'No results found.' })}
      ${CommandGroup({ heading: 'Suggestions', children: () => html`
        ${CommandItem({ value: 'calendar', textValue: 'Calendar', children: html`${CalendarIcon()}<span>Calendar</span>` })}
        ${CommandItem({ value: 'emoji', textValue: 'Search Emoji', children: html`<span>Search Emoji</span>` })}
        ${CommandItem({ value: 'calculator', textValue: 'Calculator', children: html`<span>Calculator</span>` })}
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

<kbd>⌘</kbd>+<kbd>J</kbd> or <kbd>Ctrl</kbd>+<kbd>J</kbd> (`shortcut: 'j'`, aurora's `meta+j` and `ctrl+j`) opens and closes it — either modifier, on every platform, so nothing sniffs the user agent. The combination is exact: with Shift or Alt held as well, it does nothing. `children` is a thunk, passed straight to the `Command` inside — see [composition](/en/nebula/composition).

## Examples

### Opening it from a button

The palette has no trigger of its own. To open it from your interface too, hold the state: `onOpenChange` reports the shortcut, Escape, a click outside and a chosen item, and the dialog follows `open`.

```ts
import { html, signal } from '@c9up/aurora'
import { Button, CommandDialog, CommandInput, CommandItem, CommandList } from '@c9up/nebula'

const paletteOpen = signal(false)

Button({ variant: 'outline', children: 'Search…', onClick: () => paletteOpen(true) })

CommandDialog({
  open: paletteOpen,
  onOpenChange: paletteOpen,
  shortcut: 'k',
  children: () => html`
    ${CommandInput({})}
    ${CommandList({ children: () => CommandItem({ value: 'new', children: 'New file' }) })}
  `,
})
```

Without `open`, the dialog holds its own state, starting from `defaultOpen`. Leave `shortcut` out for a palette opened only from your code.

### Running the chosen item

Choosing an item runs its own `onSelect`, then the dialog's `onSelect` with its `value`, then closes the dialog — after the action, so a handler that opens another surface does not have this one tearing down focus underneath it.

```ts
CommandDialog({
  shortcut: 'p',
  onSelect: (value) => navigate(value),
  children: () => html`
    ${CommandInput({ placeholder: 'Go to…' })}
    ${CommandList({ children: () => pages.map((page) => CommandItem({ value: page.path, children: page.title })) })}
  `,
})
```

The palette is built afresh each time it opens: the query starts empty, and a `pages` list that has changed since is the one shown.

A palette of thousands of entries — every file of a project, every command of an editor — gives them to [`CommandItems`](/en/nebula/components/command#long-lists), which builds only those in view, in the dialog as in a page. Items written one by one with `CommandItem` are all built.

### Title and description

`title` and `description` are read by a screen reader as the dialog opens. The title is visually hidden unless `showTitle`; the description always is.

```ts
CommandDialog({
  title: 'Search the docs',
  description: 'Type a page name, then press Enter.',
  showTitle: true,
  contentClass: 'max-w-xl',
  children: () => html`
    ${CommandInput({ placeholder: 'Search the docs…' })}
    ${CommandList({ children: () => pages.map((page) => CommandItem({ value: page.path, children: page.title })) })}
  `,
})
```

## API

### CommandDialog

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The palette's parts: `CommandInput`, `CommandList` and what goes in it. |
| `shortcut` | `string` | — | One character: with ⌘ or Ctrl, it toggles the palette. Absent, there is no shortcut. |
| `open` | `Reactive<boolean>` | — | Controls the state. Present means the dialog follows it. |
| `defaultOpen` | `boolean` | `false` | The starting state when `open` is absent. |
| `onOpenChange` | `(open: boolean) => void` | — | Every request to open or close. |
| `onSelect` | `(value: string) => void` | — | Called with the chosen item's `value`, before the dialog closes. |
| `filter` | `(candidate: CommandCandidate, query: string) => boolean \| number` | fuzzy `commandScore` | Passed to the `Command` — see [its filter](/en/nebula/components/command#your-own-filter). |
| `title` | `Child` | `'Command Palette'` | The dialog's accessible name. |
| `label` | `Reactive<string>` | `'Command menu'` | The search field's accessible name, passed to the `Command`. |
| `description` | `Child` | `'Search for a command to run...'` | Read after the title. Always visually hidden. |
| `showTitle` | `boolean` | `false` | Shows the title above the field. |
| `contentClass` | `Reactive<string>` | — | Merged into the panel's classes. |

## Accessibility

The panel is `role="dialog"` with `aria-modal="true"`, named by its title through `aria-labelledby` and described by `description` through `aria-describedby`. While it is open, the rest of the page is hidden from assistive technology with `aria-hidden`, focus is trapped inside, and the page does not scroll.

On open, focus goes to the search field rather than the first focusable element — the point of the palette is that you can start typing at once. On close, focus goes back to whatever held it before. Inside, the keys are [Command's](/en/nebula/components/command#accessibility).

| Key | Action |
|---|---|
| <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + `shortcut` | Open or close the palette (`meta+…` / `ctrl+…`), from anywhere on the page, fields included. |
| <kbd>Escape</kbd> | Close the palette. |
| <kbd>Tab</kbd>, <kbd>Shift</kbd>+<kbd>Tab</kbd> | Cycle through the panel's focusable elements without leaving it. |
| <kbd>ArrowDown</kbd>, <kbd>ArrowUp</kbd> | Highlight the next or previous match. |
| <kbd>Enter</kbd> | Run the highlighted item and close the palette. |

The title and the description default to the English "Command Palette" and "Search for a command to run...": `title` and `description` replace them, and `CommandInput`'s `placeholder` replaces the field's — see [languages](/en/nebula/languages).
