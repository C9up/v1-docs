# Confirmation

Asks the person for a yes or a no before a tool runs. The question is an outlined [Item](/en/nebula/components/item) with Deny and Approve buttons. Once the person answers, the call can become a [Tool](/en/nebula/components/tool) line.

The parts and their props follow Vercel's AI Elements (Apache License 2.0).

```sh
ream nebula:add confirmation
```

Organism · `organisms/Confirmation.ts` · [Item](/en/nebula/components/item) · [Button](/en/nebula/components/button) · [Tool](/en/nebula/components/tool)

## Usage

<Demo name="confirmation" :min-height="320" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  CircleCheckIcon,
  Confirmation,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationMedia,
  ConfirmationTitle,
  LoaderCircleIcon,
  Message,
  MessageContent,
  TerminalIcon,
  Tool,
  type ToolApproval,
  ToolHeader,
  type ToolState,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const command = 'rm -rf dist'
const reasoning =
  'The build output lives in dist. Deleting it cannot be undone, so I should ask before I run the command.'
const sent = signal(false)
const thinking = signal<'hidden' | 'running' | 'done'>('hidden')
const state = signal<ToolState | undefined>(undefined)
const approval = signal<ToolApproval | undefined>(undefined)
const reply = signal<string | undefined>(undefined)
const busy = signal(false)
// The reasoning is open while it runs, then closes, unless the reader chose.
const thoughtOpen = signal<boolean | undefined>(undefined)
let timers: ReturnType<typeof setTimeout>[] = []
const at = (ms: number, run: () => void): void => {
  timers.push(setTimeout(run, ms))
}

const send = (): void => {
  sent(true)
  busy(true)
  at(600, () => thinking('running'))
  at(1900, () => thinking('done'))
  at(2300, () => {
    approval({ id: 'approval-1' })
    state('approval-requested')
    busy(false)
  })
}
const answer = (approved: boolean): void => {
  approval({ id: 'approval-1', approved })
  state(approved ? 'approval-responded' : 'output-denied')
  busy(true)
  if (approved) at(500, () => state('output-available'))
  at(1100, () => {
    reply(approved ? 'Removed the dist folder.' : 'Okay, I left the dist folder in place.')
    busy(false)
  })
}
const reset = (): void => {
  for (const timer of timers) clearTimeout(timer)
  timers = []
  sent(false)
  thinking('hidden')
  thoughtOpen(undefined)
  state(undefined)
  approval(undefined)
  reply(undefined)
  busy(false)
}

const thought = memo(() => thinking() !== 'hidden')
const stage = memo(() => {
  const current = state()
  return current === undefined ? 'none' : current === 'approval-requested' ? 'ask' : 'line'
})

const reasoningRow = (): TemplateResult =>
  Trace({
    children: TraceCollapsible({
      open: () => thoughtOpen() ?? thinking() === 'running',
      onOpenChange: thoughtOpen,
      children: () => html`
        ${TraceCollapsibleTrigger({
          children: TraceLine({
            status: () => (thinking() === 'running' ? 'running' : undefined),
            children: html`
              ${TraceIcon({ children: () => (thinking() === 'running' ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()) })}
              ${TraceTitle({ children: () => (thinking() === 'running' ? 'Thinking' : 'Thought') })}
            `,
          }),
        })}
        ${TraceCollapsibleContent({ class: 'whitespace-pre-wrap', children: reasoning })}
      `,
    }),
  })

// A pending approval is a question, not activity, so it sits outside Trace.
const question = (): TemplateResult =>
  Confirmation({
    state: () => state() ?? 'input-available',
    approval,
    children: () => html`
      ${ConfirmationMedia({ children: TerminalIcon() })}
      ${ConfirmationTitle({ children: `Run ${command}?`, description: 'The command runs in this project.' })}
      ${ConfirmationActions({
        children: html`
          ${ConfirmationAction({ variant: 'outline', onClick: () => answer(false), children: 'Deny' })}
          ${ConfirmationAction({ onClick: () => answer(true), children: 'Approve' })}
        `,
      })}
    `,
  })

const line = (): TemplateResult =>
  Trace({
    children: Tool({
      state: () => state() ?? 'input-available',
      approval,
      children: () => ToolHeader({ title: command, icon: TerminalIcon() }),
    }),
  })

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${() =>
    sent()
      ? Message({
          align: 'end',
          children: MessageContent({
            children: Bubble({
              align: 'end',
              variant: 'muted',
              composed: true,
              children: BubbleContent({ children: 'Clean up the build folder.' }),
            }),
          }),
        })
      : null}
  ${() =>
    thought()
      ? Message({
          children: MessageContent({
            class: 'gap-4',
            children: html`
              ${reasoningRow()}
              ${() => {
                const current = stage()
                return current === 'ask' ? question() : current === 'line' ? line() : null
              }}
            `,
          }),
        })
      : null}
  ${() => {
    const text = reply()
    return text === undefined ? null : Message({ children: MessageContent({ children: html`<p>${text}</p>` }) })
  }}
  ${() =>
    busy()
      ? null
      : Button({
          variant: 'outline',
          size: 'sm',
          class: 'mt-auto self-start',
          onClick: () => (sent() ? reset() : send()),
          children: () => (sent() ? 'Reset' : 'Send message'),
        })}
</div>`
```

The parts go in `() =>`: they read the state from `Confirmation`'s context. See [composition](/en/nebula/composition).

With the AI SDK, answer with the approval's id: `addToolApprovalResponse({ id: part.approval.id, approved: true })`. Approve streams the tool's output; Deny streams `output-denied`.

## When it shows

`Confirmation` shows once the call has an `approval` and is past its input. `ConfirmationActions` shows only while `state` is `"approval-requested"`.

The demo swaps the question for a `Tool` line once answered. You can also keep the item and say what was answered:

```ts
Confirmation({
  state: part.state,
  approval: part.approval,
  children: () => html`
    ${ConfirmationTitle({
      children: html`
        ${ConfirmationRequest({ children: 'Run rm -rf dist?' })}
        ${ConfirmationAccepted({ children: 'You approved rm -rf dist.' })}
        ${ConfirmationRejected({ children: 'You denied rm -rf dist.' })}
      `,
    })}
    ${ConfirmationActions({ children: html`…` })}
  `,
})
```

## API

### Confirmation

| Prop | Type | Default | Description |
|---|---|---|---|
| `state` | `Reactive<ToolState>` | — | The AI SDK part's state. |
| `approval` | `Reactive<ToolApproval \| undefined>` | — | The call's approval. Nothing shows without one. |
| `class` | `Reactive<string>` | — | Merged with the item's classes. |
| `children` | `Parts` | — | The parts, built in `() =>`. |

### ConfirmationMedia

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The tool's glyph. |
| `class` | `Reactive<string>` | — | Merged with the media's classes. |

### ConfirmationTitle

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The question: "Run rm -rf dist?". |
| `description` | `Child` | — | A line under it: what the call will do. |
| `class` | `Reactive<string>` | — | Merged with the content's classes. |

### ConfirmationRequest, ConfirmationAccepted, ConfirmationRejected

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | Shown while the question waits, once approved, once denied. |

### ConfirmationActions

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The `ConfirmationAction`s. |
| `class` | `Reactive<string>` | — | Merged with the actions' classes. |

### ConfirmationAction

A [Button](/en/nebula/components/button), `size: "sm"` by default. It takes the same props.

## Accessibility

The item is `role="alert"`: the agent stopped and waits, so a screen reader says so when the question appears. Focus does not move; the buttons come next in the tab order. Name the command in the question, so it makes sense on its own.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Moves to Deny, then to Approve. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Answers (the native button's click). |
