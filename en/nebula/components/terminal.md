# Terminal

A shell command the agent runs, such as a lint, a test run or a build. The line shows the command, and its output streams in underneath while it runs.

A `Terminal` is one row of a [Trace](/en/nebula/components/trace): a step that unfolds on the output, in a [Code Block](/en/nebula/components/code-block). Left to itself, it opens when the first output arrives while the command runs, and closes when the command ends. Once the reader opens or closes it, it stays as they left it.

The parts and their props follow Vercel's AI Elements (Apache License 2.0).

```sh
ream nebula:add terminal
```

Organism · `organisms/Terminal.ts` · [Trace](/en/nebula/components/trace) · [Code Block](/en/nebula/components/code-block)

## Usage

<Demo name="terminal" :min-height="560" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  Message,
  MessageContent,
  TerminalIcon,
  Terminal,
  TerminalContent,
  TerminalHeader,
  TerminalTitle,
  Trace,
} from '@c9up/nebula'

const commands = [
  { command: 'pnpm lint', output: ['> acme-chat@0.1.0 lint', '> eslint .'] },
  {
    command: 'pnpm test',
    output: [
      '> acme-chat@0.1.0 test',
      '> vitest run',
      '',
      ' ✓ lib/ai.test.ts (6 tests) 41ms',
      ' ✓ components/chat.test.tsx (9 tests) 212ms',
      '',
      ' Test Files  2 passed (2)',
      '      Tests  15 passed (15)',
    ],
  },
  {
    command: 'pnpm build',
    output: [
      '> acme-chat@0.1.0 build',
      '> next build',
      '',
      '   ▲ Next.js 16.3.0',
      '   Creating an optimized production build ...',
      ' ✓ Compiled successfully in 4.2s',
      ' ✓ Generating static pages (12/12)',
      '',
      'Route (app)                Size  First Load JS',
      '┌ ○ /                     1.9 kB       112 kB',
      '└ ƒ /api/chat              141 B       102 kB',
    ],
  },
]
const outputs = commands.map((entry) => signal(entry.output.join('\n')))
const running = commands.map(() => signal(false))
const started = commands.map(() => signal(true))
const shown = started.map((start) => memo(() => start()))
const anyShown = memo(() => shown.some((start) => start()))
const busy = signal(false)
const answered = signal(true)
let replaying = false
let timers: ReturnType<typeof setTimeout>[] = []

const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  timers = []
  replaying = true
  busy(true)
  answered(false)
  for (const [index] of commands.entries()) {
    started[index]?.(false)
    running[index]?.(false)
    outputs[index]?.('')
  }
  let at = 300
  commands.forEach((entry, index) => {
    timers.push(setTimeout(() => {
      started[index]?.(true)
      running[index]?.(true)
    }, at))
    // The output arrives a line at a time, as the command prints it.
    entry.output.forEach((_, line) => {
      at += 200
      timers.push(setTimeout(() => outputs[index]?.(entry.output.slice(0, line + 1).join('\n')), at))
    })
    at += 200
    timers.push(setTimeout(() => running[index]?.(false), at))
  })
  timers.push(setTimeout(() => {
    replaying = false
    answered(true)
    busy(false)
  }, at + 300))
}

const row = (index: number): TemplateResult | null => {
  const entry = commands[index]
  const output = outputs[index]
  const streaming = running[index]
  if (entry === undefined || output === undefined || streaming === undefined) return null
  return Terminal({
    output,
    isStreaming: streaming,
    exitCode: 0,
    // The last command opens when the conversation is shown whole.
    defaultOpen: replaying ? undefined : index === commands.length - 1,
    children: () => html`
      ${TerminalHeader({
        children: TerminalTitle({
          icon: TerminalIcon(),
          children: () => (streaming() ? `Running ${entry.command}` : `Ran ${entry.command}`),
        }),
      })}
      ${TerminalContent({})}
    `,
  })
}

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Run the checks, then build the app.' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        ${() =>
          anyShown()
            ? Trace({ children: commands.map((_, index) => html`${() => (shown[index]?.() ? row(index) : null)}`) })
            : null}
        ${() => (answered() ? html`<p>Lint and tests pass, and the build compiled both routes.</p>` : null)}
      `,
    }),
  })}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Replay' }))}
</div>`
```

The parts go in `() =>`: they read the output and the state from `Terminal`'s context. See [composition](/en/nebula/composition).

## Exit code

A command that exits with any code other than `0` failed. Pass its `exitCode`: the line turns red. Write the title yourself, such as "pnpm lint exited with code 1".

| Command | Line | Title |
|---|---|---|
| Running | running | Running pnpm build |
| Exited with `0` | done | Ran pnpm build |
| Exited with another code | error | pnpm lint exited with code 1 |

## Examples

### The default parts

With no `children`, a `Terminal` builds a header with the title "Terminal", a copy button and a clear button (only with `onClear`), then the output.

```ts
Terminal({ output, isStreaming, onClear: () => output('') })
```

### Actions beside the line

A button cannot sit inside the trigger. Put the actions in the `TerminalHeader`, after the `TerminalTitle`:

```ts
Terminal({
  output,
  isStreaming,
  children: () => html`
    ${TerminalHeader({
      children: html`
        ${TerminalTitle({ children: 'pnpm build' })}
        ${TerminalStatus({ children: Spinner({}) })}
        ${TerminalActions({ children: html`${TerminalCopyButton({})}${TerminalClearButton({})}` })}
      `,
    })}
    ${TerminalContent({})}
  `,
})
```

`TerminalStatus` shows only while the command runs.

## API

### Terminal

| Prop | Type | Default | Description |
|---|---|---|---|
| `output` | `Reactive<string>` | — | What the command printed so far. |
| `isStreaming` | `Reactive<boolean>` | `false` | While `true`, the line runs and opens on the first output. |
| `exitCode` | `Reactive<number \| undefined>` | — | Anything but `0` turns the line red. |
| `autoScroll` | `boolean` | `true` | Keeps the end of the output in view as it grows. |
| `onClear` | `() => void` | — | Shows `TerminalClearButton`, which calls it. |
| `open` | `Reactive<boolean \| undefined>` | — | Controlled state. `undefined` lets the line follow the output. |
| `defaultOpen` | `boolean` | — | Starting state, as if the reader had chosen it. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `class` | `Reactive<string>` | — | Merged with the row's classes. |
| `children` | `Parts` | the default parts | The parts, built in `() =>`. |

### TerminalHeader, TerminalActions, TerminalStatus

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The title and the buttons; the buttons; a spinner. |
| `class` | `Reactive<string>` | — | Merged with the part's classes. |

### TerminalTitle

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | `"Terminal"` | What the command did: "Ran pnpm build". |
| `icon` | `Slot` | a terminal | The glyph. |
| `class` | `Reactive<string>` | — | Merged with the line's classes. |

### TerminalContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | the output | Lines your own highlighter coloured, in place of the text. |
| `class` | `Reactive<string>` | — | Merged with the code's classes (`max-h-64`). |

### TerminalCopyButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `onCopy` | `() => void` | — | Called once the output is on the clipboard. |
| `onError` | `(error: Error) => void` | — | Called when the clipboard is missing or refuses. |
| `timeout` | `number` | `2000` | How long the button shows "copied", in ms. |
| `label` | `string` | `"Copy output"` | The button's name. |
| `copiedLabel` | `string` | `"Copied"` | Its name once copied, also announced. |
| `variant`, `size` | `ButtonVariants` | `"ghost"`, `"icon-xs"` | As [Button](/en/nebula/components/button). |
| `children` | `Slot` | the copy glyph | In place of the glyphs. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### TerminalClearButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | `"Clear output"` | The button's name. |
| `variant`, `size` | `ButtonVariants` | `"ghost"`, `"icon-xs"` | As [Button](/en/nebula/components/button). |
| `children` | `Slot` | a cross | In place of the glyph. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

ANSI colour codes are not drawn: the output is shown as text.

## Accessibility

The title is the trigger, a native `<button>` with `aria-expanded` and `aria-controls`. The copy and clear buttons sit beside it, never inside it.

The line is a polite live region, so a screen reader hears "Running pnpm build" become "Ran pnpm build". The output is not live: read as it streams, it would drown everything else. The code can take focus to scroll it with the keyboard.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the output. |
