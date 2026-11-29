# Tool

A call the agent makes, such as running a command or reading a file. The line follows the call from its input to its output, including errors and calls that wait for approval.

A `Tool` is one row of a [Trace](/en/nebula/components/trace). While the call runs, it is a line that shimmers. Once its result or its error arrives, it becomes a step that unfolds on the output, in a [Code Block](/en/nebula/components/code-block).

The parts and their props follow Vercel's AI Elements (Apache License 2.0).

```sh
ream nebula:add tool
```

Organism · `organisms/Tool.ts` · [Trace](/en/nebula/components/trace) · [Code Block](/en/nebula/components/code-block)

## Usage

<Demo name="tool" :min-height="320" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  Message,
  MessageContent,
  TerminalIcon,
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
  type ToolState,
  Trace,
} from '@c9up/nebula'

const calls = [
  { command: 'node --version', output: 'v24.18.0' },
  { command: 'npm --version', output: '11.6.2' },
  { command: 'pnpm --version', error: 'command not found: pnpm' },
]
const result = (call: (typeof calls)[number]): ToolState => (call.error === undefined ? 'output-available' : 'output-error')
// Each call's state; `undefined` before the agent makes it.
const states = calls.map((call) => signal<ToolState | undefined>(result(call)))
const made = states.map((state) => memo(() => state() !== undefined))
// The Trace is built once, on the first call, and keeps its rows.
const anyMade = memo(() => made.some((call) => call()))
const busy = signal(false)
const answered = signal(true)
// Read when a row is built: rows built during a replay start closed.
let replaying = false
let timers: ReturnType<typeof setTimeout>[] = []
const at = (ms: number, run: () => void): void => {
  timers.push(setTimeout(run, ms))
}

const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  timers = []
  replaying = true
  busy(true)
  answered(false)
  for (const state of states) state(undefined)
  calls.forEach((call, index) => {
    at(300 + index * 900, () => states[index]?.('input-available'))
    at(1200 + index * 900, () => states[index]?.(result(call)))
  })
  at(3300, () => {
    replaying = false
    answered(true)
    busy(false)
  })
}

const row = (index: number): TemplateResult | null => {
  const call = calls[index]
  const state = states[index]
  if (call === undefined || state === undefined) return null
  return Tool({
    state: () => state() ?? 'input-streaming',
    streaming: busy,
    // Open on the failure, unless it streamed in just now.
    defaultOpen: !replaying && call.error !== undefined,
    children: () => html`
      ${ToolHeader({ title: call.command, icon: TerminalIcon() })}
      ${ToolContent({ children: ToolOutput({ output: call.output, errorText: call.error }) })}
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
        children: BubbleContent({ children: 'Which package managers are installed?' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        ${() =>
          anyMade()
            ? Trace({ children: calls.map((_, index) => html`${() => (made[index]?.() ? row(index) : null)}`) })
            : null}
        ${() => (answered() ? html`<p>Node 24 and npm 11 are installed. pnpm is not.</p>` : null)}
      `,
    }),
  })}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Replay' }))}
</div>`
```

The parts go in `() =>`: they read the call's state from `Tool`'s context. See [composition](/en/nebula/composition).

## States

`Tool` takes the AI SDK part's `state`. It maps it to a status and a verb:

| `state` | Line | Title |
|---|---|---|
| `input-streaming`, `input-available` | running, while `streaming` | Running … |
| `input-streaming`, `input-available` once the chat stopped | error | Failed to run … |
| `approval-requested` | nothing: ask with a [Confirmation](/en/nebula/components/confirmation) | — |
| `approval-responded` | running if approved | Running … if approved, Denied … if not |
| `output-available` | done, unfolds | Ran … |
| `output-error` | error, unfolds | Failed to run … |
| `output-denied` | done | Denied … |

A call unfolds only when it has a `ToolContent`. Without one, it stays a plain line.

A tool that runs in the browser stays `input-available` until you give it its result. Keep `streaming` at `true` until then, or it reads as failed.

## Examples

### The input and the output

```ts
Trace({
  children: Tool({
    state: part.state,
    children: () => html`
      ${ToolHeader({ type: part.type })}
      ${ToolContent({
        children: html`
          ${ToolInput({ input: part.input })}
          ${ToolOutput({ output: part.output, errorText: part.errorText })}
        `,
      })}
    `,
  }),
})
```

Without a `title`, the header shows the tool's name, taken from `type`: `tool-runCommand` reads `runCommand`. A string is shown as written, anything else as indented JSON.

### Another language

```ts
ToolHeader({
  title: 'pnpm --version',
  labels: { running: 'Exécution de', done: 'Exécuté', error: 'Échec de', denied: 'Refusé' },
})
```

## API

### Tool

| Prop | Type | Default | Description |
|---|---|---|---|
| `state` | `Reactive<ToolState>` | — | The AI SDK part's state. |
| `streaming` | `Reactive<boolean>` | `true` | Whether the chat is still answering. Once it is `false`, a call without a result reads as failed. |
| `approval` | `Reactive<ToolApproval \| undefined>` | — | The call's approval: a denied call reads "Denied …". |
| `open` | `Reactive<boolean>` | — | Controlled state. Requires `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `class` | `Reactive<string>` | — | Merged with the row's classes. |
| `children` | `Parts` | — | `ToolHeader` and `ToolContent`, built in `() =>`. |

### ToolHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `Reactive<string>` | the tool's name | What the call did, after the verb: the command, the file. |
| `type` | `string` | — | The part's `type`, which gives the tool's name. |
| `toolName` | `string` | — | The name of a `dynamic-tool`. |
| `labels` | `Partial<ToolLabels>` | `Running`, `Ran`, `Failed to run`, `Denied` | The verbs: `running`, `done`, `error`, `denied`. |
| `icon` | `Slot` | a terminal | The glyph. |
| `class` | `Reactive<string>` | — | Merged with the line's classes. |

### ToolContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | What unfolds: a `ToolInput`, a `ToolOutput`. |
| `class` | `Reactive<string>` | — | On the inner box, which carries the left rule. |

### ToolInput

| Prop | Type | Default | Description |
|---|---|---|---|
| `input` | `Reactive<unknown>` | — | The call's input. |
| `class` | `Reactive<string>` | — | Merged with the code block's classes. |

### ToolOutput

| Prop | Type | Default | Description |
|---|---|---|---|
| `output` | `Reactive<unknown>` | — | The result. |
| `errorText` | `Reactive<string \| undefined>` | — | The error, shown instead of the result, in red. |
| `children` | `Slot` | — | Your own rendering of the result. |
| `class` | `Reactive<string>` | — | Merged with the code block's classes. |

`ToolOutput` renders nothing while there is neither a result nor an error.

### toolPhase

`toolPhase(state, streaming?, approval?)` returns what the line shows: `'running'`, `'done'`, `'error'`, `'denied'` or `'approval'`. Use it to pick an icon of your own.

## Accessibility

The trigger is a native `<button>` with `aria-expanded` and `aria-controls`, as in [Trace](/en/nebula/components/trace). A running call has no trigger: there is nothing to open yet.

A polite live region repeats the title when it changes, so a screen reader hears "Running pnpm --version" become "Ran pnpm --version". It stays silent when the row appears: the reader reaches it, or a [MessageScroller](/en/nebula/components/message-scroller) log reads it.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the output. |
