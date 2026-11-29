# CodeBlock

A framed piece of code: a header with a title and actions, the code with or without line numbers, and an optional footer. For a command to copy, a file to read, a diff to review, or the output of something that failed.

There is no syntax highlighting in the component. shadcn's comes from a separate hook built on shiki, and nebula takes no dependency. An app that highlights passes the lines it already coloured through `lines`, one `Child` per line — a template or a node from its own highlighter, never an HTML string, so markup the code happens to contain is shown, not run. Plain code goes in as a string.

Line numbers differ from shadcn's in one way. shadcn starts its CSS counter at `startLine` through a `style` attribute, which a strict Content-Security-Policy blocks. The lines `CodeBlockContent` builds itself carry their number in `data-line` instead, and the stylesheet prints it. Lines you write by hand keep the CSS counter, which starts at 1, or take a `number`.

```sh
ream nebula:add code-block
```

Molecule · `molecules/CodeBlock.ts` · no dependencies

## Usage

<Demo name="code-block" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Button,
  buttonVariants,
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
  DownloadIcon,
  FileCodeIcon,
  WrapTextIcon,
} from '@c9up/nebula'

const code = `import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    system: "You are a helpful assistant. Answer in one short paragraph.",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`
const wrap = signal(false)
const download = (): void => {
  const url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'route.ts'
  link.click()
  URL.revokeObjectURL(url)
}

html`<div class="w-full max-w-lg">${CodeBlock({
  children: html`
    ${CodeBlockHeader({
      children: html`
        ${CodeBlockTitle({ children: html`${FileCodeIcon()}app/api/chat/route.ts` })}
        ${CodeBlockActions({
          children: html`
            <button
              type="button"
              aria-label="Wrap lines"
              aria-pressed="${() => (wrap() ? 'true' : 'false')}"
              class="${buttonVariants({ variant: 'ghost', size: 'icon-xs', class: 'aria-pressed:text-foreground' })}"
              @click="${() => wrap(!wrap())}"
            >${WrapTextIcon()}</button>
            ${Button({ variant: 'ghost', size: 'icon-xs', label: 'Download', onClick: download, children: DownloadIcon() })}
            ${CodeBlockCopyButton({ value: code, label: 'Copy', copiedLabel: 'Copied' })}
          `,
        })}
      `,
    })}
    ${CodeBlockContent({
      wrap,
      lineNumbers: true,
      lines: code.split('\n'),
      lineVariant: (index) => (index >= 5 && index <= 9 ? 'highlighted' : 'default'),
    })}
  `,
})}</div>`
```

The parts share no state, so they take their content as plain values. `lines` takes the code split into lines; `lineVariant` picks each line's look from its index.

## Examples

### Plain code

A string is shown as written. With `lineNumbers`, it is split into numbered lines; a trailing newline adds no empty line.

```ts
import { CodeBlock, CodeBlockContent } from '@c9up/nebula'

CodeBlock({
  children: CodeBlockContent({ lineNumbers: true, children: 'pnpm add @c9up/nebula\nream nebula:add code-block\n' }),
})
```

### Lines from your highlighter

Any highlighter that gives back one template or node per line plugs in through `lines`. A list that changes goes in an accessor:

```ts
import { signal, type TemplateResult } from '@c9up/aurora'
import { CodeBlock, CodeBlockContent } from '@c9up/nebula'

const highlighted = signal<TemplateResult[]>([])
highlight(source).then((lines) => highlighted(lines))

CodeBlock({
  children: CodeBlockContent({ lineNumbers: true, lines: highlighted }),
})
```

`highlight` is yours: build the tokens as templates (``html`<span class="text-sky-600">${token}</span>` ``), not as HTML text.

### A diff

`'added'` and `'removed'` tint a line and mark it with `+` or `−` in the margin; `'highlighted'` tints it only:

```ts
import { html } from '@c9up/aurora'
import { CodeBlock, CodeBlockContent, CodeBlockLine } from '@c9up/nebula'

CodeBlock({
  children: CodeBlockContent({
    lineNumbers: true,
    children: html`
      ${CodeBlockLine({ children: 'const limit = 10' })}
      ${CodeBlockLine({ variant: 'removed', children: 'fetchAll(limit)' })}
      ${CodeBlockLine({ variant: 'added', children: 'fetchPage(limit, cursor)' })}
    `,
  }),
})
```

### Starting further down

`startLine` numbers the first line; it applies to the lines the content builds from a string or from `lines`:

```ts
CodeBlockContent({ lineNumbers: true, startLine: 42, lines })
```

### Floating actions

Placed directly in the `CodeBlock` rather than in a header, `CodeBlockActions` floats over the top corner of the code and shows on hover or focus — always on a touch screen:

```ts
import { html } from '@c9up/aurora'
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton } from '@c9up/nebula'

const command = 'ream nebula:add code-block'

CodeBlock({
  children: html`
    ${CodeBlockActions({ children: CodeBlockCopyButton({ value: command }) })}
    ${CodeBlockContent({ children: command })}
  `,
})
```

### An error output

`variant: 'destructive'` draws the frame, the header and the code in the destructive colour; `size: 'sm'` tightens the padding and the text:

```ts
import { html } from '@c9up/aurora'
import { CodeBlock, CodeBlockContent, CodeBlockFooter, CodeBlockHeader, CodeBlockTitle } from '@c9up/nebula'

CodeBlock({
  variant: 'destructive',
  size: 'sm',
  children: html`
    ${CodeBlockHeader({ children: CodeBlockTitle({ children: 'Build failed' }) })}
    ${CodeBlockContent({ wrap: true, children: "error TS2304: Cannot find name 'cursor'." })}
    ${CodeBlockFooter({ children: 'Exit code 2' })}
  `,
})
```

## API

### CodeBlock

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The header, the content, the footer, or floating actions. |
| `variant` | `Reactive<'default' \| 'destructive'>` | `'default'` | The frame's look. Written to `data-variant`. |
| `size` | `Reactive<'default' \| 'sm'>` | `'default'` | `'sm'` tightens the padding and the text. Written to `data-size`. |
| `class` | `Reactive<string>` | — | Merged last, so a conflicting utility wins. |
| `id` | `string` | — | The element's `id`. |

### CodeBlockHeader, CodeBlockTitle, CodeBlockFooter

The row above the code, its title — a file name, with an icon before it if you like — and the row under the code. Each is a `<div>` with its `data-slot` and takes `children?: Slot`, `class?: Reactive<string>` and `id?: string`.

### CodeBlockActions

A `<div>` for the buttons. In a header it sits at the end of the row; straight in the `CodeBlock`, it floats over the code's top corner. Same props as `CodeBlockHeader`.

### CodeBlockCopyButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Reactive<string>` | — | Required. The text put on the clipboard: the code as written, not as highlighted. |
| `label` | `string` | `'Copy'` | The button's accessible name. |
| `copiedLabel` | `string` | `'Copied'` | Its name for `timeout` after a copy, also announced. |
| `variant` | `ButtonVariants['variant']` | `'ghost'` | A [Button](/en/nebula/components/button) variant. |
| `size` | `ButtonVariants['size']` | `'icon-xs'` | A Button size. |
| `onClick` | `(event: MouseEvent) => void` | — | Called before the copy. |
| `onCopy` | `() => void` | — | Called once the text is on the clipboard. |
| `onError` | `(error: Error) => void` | — | Called when the clipboard is missing or refuses. |
| `timeout` | `number` | `2000` | How long the button shows "copied", in ms. |
| `children` | `Slot` | — | In place of the copy and check glyphs. |
| `dataSlot` | `string` | `'code-block-copy-button'` | The `data-slot`. A part built on the button renames it, as `TerminalCopyButton` does. |
| `class` | `Reactive<string>` | — | Merged last. |

### CodeBlockContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The code as a string, or `CodeBlockLine`s written by hand. |
| `lines` | `Reactive<readonly Child[]>` | — | The code as lines already highlighted, one per line. Wins over `children`. |
| `lineVariant` | `(index: number) => CodeBlockLineVariant` | — | The look of each line built from `lines`, or from a string when `lineNumbers` is on, by its index. |
| `lineNumbers` | `boolean` | `false` | Shows a number before each line, and splits a string into lines. |
| `startLine` | `number` | `1` | The number of the first line the content builds. |
| `wrap` | `Reactive<boolean>` | `false` | Wraps long lines instead of scrolling sideways. Written to `data-wrap`. |
| `class` | `Reactive<string>` | — | Merged last. |

### CodeBlockLine

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The line's content. An empty line holds a newline, so a copied selection keeps it. |
| `variant` | `Reactive<'default' \| 'added' \| 'removed' \| 'highlighted'>` | `'default'` | `'added'` and `'removed'` mark a diff, `'highlighted'` a line to read. |
| `number` | `number` | — | The number shown, for lines that do not start at 1. Written to `data-line`. |
| `class` | `Reactive<string>` | — | Merged last. |

### codeBlockVariants, codeBlockLineVariants

`codeBlockVariants({ variant?, class? })` and `codeBlockLineVariants({ variant?, class? })` return the class lists of the frame and of a line.

## Accessibility

The code is a `<pre>` with `tabindex="0"`, so a keyboard user can reach it and scroll it with the arrow keys; the frame draws a focus ring when it has focus. It is always `dir="ltr"`, as code reads left to right in any page. The line numbers and the `+` / `−` marks are generated content that a selection does not copy, and where the browser supports it they carry empty alternative text, so a screen reader does not read them before each line.

The copy button is a native `<button>` named "Copy", then "Copied" for two seconds once the clipboard took the text. A polite live region beside it says "Copied" too: a screen reader does not announce a name that changes on the focused button. When the clipboard refuses — no permission, a page that is not a secure context — nothing changes, since nothing was copied. The texts are props — see [languages](/en/nebula/languages).

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Moves to the actions, then into the code. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Activates the focused button. |
| Arrow keys | Scroll the focused code. |
