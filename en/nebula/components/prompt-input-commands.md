# PromptInputCommands

The list of what a message can call, shown while the person types `/`. It goes inside a [PromptInput](/en/nebula/components/prompt-input). Use it for commands or skills that a message starts with.

The message itself is the search field: the list opens when the text starts with the trigger and the caret is in that first word, and the word filters it. There is no second field, and the focus stays in the message.

```sh
ream nebula:add prompt-input-commands
```

Organism · `organisms/PromptInputCommands.ts` · [prompt-input](/en/nebula/components/prompt-input)

## Usage

<Demo name="prompt-input-commands" :min-height="380" />

```ts
import { html } from '@c9up/aurora'
import { PromptInput, PromptInputCommands, PromptInputTextarea } from '@c9up/nebula'

PromptInput({
  onSubmit: ({ text }) => send(text),
  children: () => html`
    ${PromptInputCommands({
      commands: [
        { name: 'review', description: 'Read the changes and report problems' },
        { name: 'test', description: 'Run the tests', keywords: ['vitest'] },
      ],
    })}
    ${PromptInputTextarea({ label: 'Message' })}
  `,
})
```

Choosing a command replaces the first word with `/name ` and keeps the rest of the message. Nothing is sent.

The list opens upwards, over the field and whatever is above it. Leave it room: it is at most 15rem high, or 40% of the screen's height.

## Examples

### Doing something else with a choice

`onSelect` receives the command and an event. `event.preventDefault()` leaves the message as it is and closes the list: the application does what it wants.

```ts
PromptInputCommands({
  commands,
  onSelect: (command, event) => {
    if (command.name !== 'clear') return
    event.preventDefault()
    clearConversation()
  },
})
```

### Commands that arrive later

`commands` may be a signal. The open list follows it. `emptyMessage` is shown when no command matches; without it, the list closes.

```ts
const commands = signal<readonly PromptInputCommand[]>([])
loadCommands().then((list) => commands(list))

PromptInputCommands({ commands, emptyMessage: 'No command' })
```

### Another trigger, and your own rows

```ts
import { html } from '@c9up/aurora'

PromptInputCommands({
  trigger: '@',
  label: 'People',
  commands: people,
  renderCommand: (person) => html`<span>${() => person().name}</span>`,
})
```

A `PromptInput` holds one `PromptInputCommands`: a second one replaces the first.

### Language

```ts
PromptInputCommands({
  commands,
  label: 'Commandes',
  emptyMessage: 'Aucune commande',
  labels: { result: '{count} résultat', results: '{count} résultats' },
})
```

See [languages](/en/nebula/languages).

## API

### PromptInputCommands

| Prop | Type | Default | Description |
|---|---|---|---|
| `commands` | `Reactive<readonly PromptInputCommand[]>` | — | The commands. Required. |
| `trigger` | `string` | `'/'` | What a message starts with to open the list. |
| `onSelect` | `(command: PromptInputCommand, event: Event) => void` | — | A command was chosen. `preventDefault()` leaves the message as it is. |
| `label` | `Reactive<string>` | `'Commands'` | The list's accessible name. |
| `emptyMessage` | `Reactive<string>` | — | Shown when no command matches. |
| `labels` | `PromptInputCommandsLabels` | English | The announced count. |
| `renderCommand` | `(command: () => PromptInputCommand) => Child` | icon, name, description | Draws an option's content. |
| `class` | `Reactive<string>` | — | The list's classes. |

`PromptInputCommand`:

| Field | Type | Description |
|---|---|---|
| `name` | `string` | What is typed after the trigger. No spaces. |
| `description` | `string` | Shown under the name, on two lines at most. |
| `keywords` | `readonly string[]` | Other words that find it. |
| `disabled` | `boolean` | Shown, but cannot be chosen. |
| `icon` | `() => Child` | Drawn before the name. |

`PromptInputCommandsLabels` and its English defaults:

| Key | Default | Placeholders |
|---|---|---|
| `result` | `{count} result` | `{count}` |
| `results` | `{count} results` | `{count}` |

## Touch behaviour

A tap on a command chooses it and keeps the keyboard open. A finger that scrolls the list chooses nothing. The keyboard's return key chooses the active command, although it otherwise starts a new line on a touch screen.

## Accessibility

The list is a `listbox` named by `label`. While it is open, the textarea says so (`aria-autocomplete`, `aria-controls`) and names the active option (`aria-activedescendant`). The number of results is announced.

| Key, list open | Action |
|---|---|
| <kbd>↑</kbd> / <kbd>↓</kbd> | Goes to the previous / next command, around, skipping disabled ones. |
| <kbd>Enter</kbd> / <kbd>Tab</kbd> | Chooses the active command. |
| <kbd>Escape</kbd> | Closes the list and keeps the text. It stays closed until the text changes. |
| <kbd>Shift</kbd>+<kbd>Enter</kbd> | Adds a line, as usual. |

Inside a dialog, <kbd>Escape</kbd> closes the list first, not the dialog. The field's `onKeyDown` does not receive that <kbd>Escape</kbd>; it receives the other keys before the list does.

While an input method composes, the list takes no key.

## Good to know

- Once a command's exact name is typed, the list closes and <kbd>Enter</kbd> sends. This also holds when a longer name starts the same way (`review` and `review-code`).
- When no command can be chosen, <kbd>Enter</kbd> sends.
- An ancestor with `overflow: hidden` cuts the list. A field at the very top of the page has no room above it.
