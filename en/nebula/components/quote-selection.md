# QuoteSelection

A button beside a selected passage, to answer it: a reply in a thread, a remark on an answer of an assistant, a comment on a text. It wraps the content that can be quoted and hands the chosen passage to the application, which decides what to do with it.

```sh
ream nebula:add quote-selection
```

Organism · `organisms/QuoteSelection.ts` · [Button](/en/nebula/components/button)

## Usage

<Demo name="quote-selection" />

```ts
import { html, signal } from '@c9up/aurora'
import { QuoteSelection, toMarkdownQuote } from '@c9up/nebula'

const draft = signal('')

QuoteSelection({
  onQuote: ({ text }) => draft(`${toMarkdownQuote(text)}\n\n`),
  children: html`<p>The release is planned for Monday. The migration runs the night before.</p>`,
})
```

`onQuote` receives `text`, the selected words without any `>`, and `range`, a copy of the selection's `Range`. Pressing the button then clears the selection.

`toMarkdownQuote(text)` turns a passage into a Markdown blockquote. Blank lines are marked too, so the passage stays one quote.

Only a selection that is entirely inside the content counts. A blank one, or one inside an `<input>` or a `<textarea>`, shows nothing.

## Examples

### Where the passage comes from

The `range` tells which part of the content was quoted. Read it in `onQuote`.

```ts
QuoteSelection({
  onQuote: ({ text, range }) => {
    const message = range.startContainer.parentElement?.closest('[data-message]')
    reply(message?.getAttribute('data-message'), text)
  },
  children: messages,
})
```

### A limit on the length

`maxLength` cuts `text` to that many characters and adds `…`. The `range` stays whole.

```ts
QuoteSelection({ maxLength: 2000, onQuote, children })
```

### Language and icon

```ts
QuoteSelection({
  label: 'Citer',
  announcement: 'Bouton « {label} » disponible. Appuyez sur Tab pour l’atteindre.',
  onQuote,
  children,
})
```

`{label}` is replaced by the button's text — see [languages](/en/nebula/languages). `icon` is a function that returns what stands in place of the quote glyph.

## API

### QuoteSelection

| Prop | Type | Default | Description |
|---|---|---|---|
| `onQuote` | `(quote: Quote) => void` | — | The button was pressed. Required. |
| `children` | `Slot` | — | The content that can be quoted. |
| `label` | `string` | `Quote` | The button's text. |
| `icon` | `() => Child` | a quote glyph | What stands before the text. |
| `maxLength` | `number` | — | The longest `text` handed over, before the `…`. |
| `announcement` | `string` | `{label} button available. Press Tab to reach it.` | Said politely when the button appears. |
| `class` | `Reactive<string>` | — | Classes of the element around the content. |

`Quote` is `{ text: string; range: Range }`.

### toMarkdownQuote

`toMarkdownQuote(text: string): string` — every line starts with `>`, after the text is trimmed.

## Where the button goes

It stands under the passage, or above it when there is no room below. On a touch screen it stands lower, clear of the system's selection handles. It follows the scroll, hides while the passage is out of sight, and goes away with the selection. It is rendered at the end of the page, so nothing around the content clips it.

## Touch behaviour

A long press selects a word, and the handles adjust the passage. The button shows once the selection has stopped changing for a short moment. A tap on it quotes the passage.

## Accessibility

With a mouse or a pen, the button shows on release, not during the drag. A selection made or extended with the keyboard shows it after a short pause. Its appearance is announced politely, once for each selection.

The button is outside the page's Tab order. <kbd>Tab</kbd> from a selection goes to it.

| Key | Action |
|---|---|
| <kbd>Shift</kbd>+arrows | Extends a selection. |
| <kbd>Tab</kbd> | Goes from the selection to the button, then from the button back to the page. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On the button, quotes the passage. |
| <kbd>Escape</kbd> | Closes the button and keeps the selection, until the selection changes. |

Starting a selection from the keyboard in plain text is up to the browser: it may need its caret browsing turned on (often <kbd>F7</kbd>).
