# CodeEditor

A text field for code, with line numbers and indentation: a script, a configuration file, a template. It is a real `<textarea>`: a form posts its text, the browser's undo works, and the field can be written in before the page's script runs. There is no syntax highlighting. To only show code, see [CodeBlock](/en/nebula/components/code-block).

```sh
ream nebula:add code-editor
```

Molecule · `molecules/CodeEditor.ts` · no dependencies

## Usage

<Demo name="code-editor" />

```ts
import { CodeEditor } from '@c9up/nebula'

CodeEditor({
  name: 'script',
  label: 'Deploy script',
  defaultValue: '#!/bin/sh\nset -e\n',
})
```

Lines do not wrap: a long line scrolls sideways, so one line of text always has one number.

## Examples

### In a form

With a `name`, the form posts the text. A reset brings `defaultValue` back.

```ts
import { html } from '@c9up/aurora'

html`<form method="post">
  <label for="config">Configuration</label>
  ${CodeEditor({ id: 'config', name: 'config', defaultValue: 'port: 3000\n' })}
  <button type="submit">Save</button>
</form>`
```

### Controlled

```ts
import { signal } from '@c9up/aurora'

const source = signal('SELECT *\nFROM users;')

CodeEditor({
  label: 'Query',
  value: source,
  onValueChange: (text) => source(text),
})
```

### Tabs and width of an indentation

An indentation is two spaces by default. `tabSize` changes its width, and `indentWith: 'tab'` writes a tab character, shown as wide as `tabSize`.

```ts
CodeEditor({ label: 'Makefile', indentWith: 'tab', tabSize: 4 })
```

### Height

The editor grows with its text, from `min-h-32` to `max-h-96`, then scrolls. Change these bounds with `class`.

```ts
CodeEditor({ label: 'Template', class: 'min-h-64 max-h-[70vh]' })
```

### Language

The only text the editor writes is the hint read out with the field.

```ts
CodeEditor({
  label: 'Script de déploiement',
  escapeHint: 'Tab indente. Appuyez sur Échap, puis Tab, pour quitter le champ.',
})
```

## API

### CodeEditor

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Reactive<string>` | — | The text, controlled. |
| `defaultValue` | `string` | — | The starting text, uncontrolled. |
| `onValueChange` | `(value: string) => void` | — | The text has changed. |
| `name` | `string` | — | The field's name in a form. |
| `id` | `string` | — | The field's `id`, for a `<label for>`. |
| `label` | `Reactive<string \| undefined>` | — | The field's accessible name, when no `<label for>` names it. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the field. |
| `readOnly` | `Reactive<boolean>` | `false` | The text can be read and selected, not changed. |
| `invalid` | `Reactive<boolean>` | `false` | Marks the field as invalid. |
| `tabSize` | `number` | `2` | The width of an indentation, and of a tab character. |
| `indentWith` | `'spaces' \| 'tab'` | `'spaces'` | What an indentation writes. |
| `lineNumbers` | `boolean` | `true` | Shows the line numbers. |
| `escapeHint` | `string` | `Tab indents. Press Escape, then Tab, to leave the field.` | Read out with the field. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |

## Touch behaviour

The field is a native one: the finger scrolls it, places the caret and selects as in any text field. On a touch screen the text is 16 px, so iOS does not zoom the page on focus. Automatic capitals, correction and spell checking are asked to stay off. A phone keyboard has no Tab key: there, spaces are typed by hand, and Enter still keeps the indentation.

## Accessibility

The field is a `<textarea>`, named by `label` or by a `<label for>`: give one of the two. The line numbers are hidden from screen readers. The field is described by `escapeHint`, which says how to leave it.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Indents the current line, or every selected line. |
| <kbd>Shift</kbd>+<kbd>Tab</kbd> | Removes one indentation from them. |
| <kbd>Enter</kbd> | Starts a line with the same indentation. |
| <kbd>Escape</kbd>, then <kbd>Tab</kbd> or <kbd>Shift</kbd>+<kbd>Tab</kbd> | Leaves the field. |

- After <kbd>Escape</kbd>, any other key, or leaving the field, makes <kbd>Tab</kbd> indent again.
- Inside a dialog, the first <kbd>Escape</kbd> stays in the field. A second one closes the dialog.
- A read-only or disabled editor never takes <kbd>Tab</kbd>.
- The browser's undo takes back an indentation like anything typed.
