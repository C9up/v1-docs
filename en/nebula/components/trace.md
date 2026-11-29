# Trace

The steps an agent took while answering: one line per step, with an icon, a title and an optional detail. A step can unfold to show what it produced, such as a command's output, the reasoning, or the sources it read.

A line has a status. `running` makes the title shimmer, `error` turns the line red, `pending` dims it. With no status, the step is done.

A step that unfolds is a [Collapsible](/en/nebula/components/collapsible). Its panel slides open and shut: it measures its height on each toggle and stays shown until the closing animation ends. A step open at first render shows at once, without the animation.

```sh
ream nebula:add trace
```

Molecule · `molecules/Trace.ts` · [Collapsible](/en/nebula/components/collapsible)

## Usage

<Demo name="trace" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  ArrowUpRightIcon,
  Bubble,
  BubbleContent,
  Button,
  CircleAlertIcon,
  CircleCheckIcon,
  CodeBlock,
  CodeBlockContent,
  GlobeIcon,
  LoaderCircleIcon,
  Message,
  MessageContent,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const reasoning =
  'CI installs with a frozen lockfile, so the install stops when package.json and pnpm-lock.yaml disagree. I should check what the last commit changed, then reproduce the install.'
const tools = [
  { command: 'pnpm --version', output: '10.18.0' },
  {
    command: 'git diff --stat HEAD~1 -- package.json pnpm-lock.yaml',
    output: ' package.json | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)',
  },
  {
    command: 'pnpm install --frozen-lockfile',
    error: 'ERR_PNPM_OUTDATED_LOCKFILE  Cannot install with "frozen-lockfile" because pnpm-lock.yaml is not up to date with package.json',
  },
]
const sources = [
  { url: 'https://pnpm.io/cli/install#--frozen-lockfile', title: 'pnpm install | pnpm.io' },
  { url: 'https://pnpm.io/continuous-integration', title: 'Continuous Integration | pnpm.io' },
]

// How far the answer has got: 0 thinking, 1 to 3 running each command,
// 4 reading the sources, 5 written.
const step = signal(5)
const busy = (): boolean => step() < 5
// Each row re-renders only when its own phase changes.
const phase = (at: number) => memo(() => (step() < at ? 'hidden' : step() === at ? 'running' : 'done'))
const thinking = phase(0)
const toolPhases = tools.map((_, index) => phase(index + 1))
const sourcesPhase = phase(4)
// The reasoning is open while it runs, then closes, unless the reader chose.
const thoughtOpen = signal<boolean | undefined>(undefined)
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  thoughtOpen(undefined)
  step(0)
  timers = [1800, 2500, 3400, 4600, 5600].map((at, index) => setTimeout(() => step(index + 1), at))
}

const thinkingRow = (): TemplateResult =>
  TraceCollapsible({
    open: () => thoughtOpen() ?? thinking() === 'running',
    onOpenChange: thoughtOpen,
    children: () => html`
      ${TraceCollapsibleTrigger({
        children: TraceLine({
          status: () => (thinking() === 'running' ? 'running' : undefined),
          children: html`
            ${TraceIcon({ children: () => (thinking() === 'running' ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()) })}
            ${TraceTitle({ children: () => (thinking() === 'running' ? 'Thinking' : 'Thought for 5s') })}
          `,
        }),
      })}
      ${TraceCollapsibleContent({ class: 'whitespace-pre-wrap', children: reasoning })}
    `,
  })

const toolRow = (index: number): TemplateResult | null => {
  const tool = tools[index]
  const current = toolPhases[index]?.()
  if (tool === undefined || current === undefined || current === 'hidden') return null
  if (current === 'running') {
    return TraceLine({
      status: 'running',
      children: html`
        ${TraceIcon({ children: LoaderCircleIcon({ class: 'animate-spin' }) })}
        ${TraceTitle({ children: `Running ${tool.command}` })}
      `,
    })
  }
  const failed = tool.error !== undefined
  return TraceCollapsible({
    defaultOpen: index === 1,
    children: () => html`
      ${TraceCollapsibleTrigger({
        children: TraceLine({
          status: failed ? 'error' : undefined,
          children: html`
            ${TraceIcon({ children: failed ? CircleAlertIcon() : CircleCheckIcon() })}
            ${TraceTitle({ children: `${failed ? 'Failed to run' : 'Ran'} ${tool.command}` })}
          `,
        }),
      })}
      ${TraceCollapsibleContent({
        children: CodeBlock({
          size: 'sm',
          variant: failed ? 'destructive' : 'default',
          children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: tool.error ?? tool.output }),
        }),
      })}
    `,
  })
}

const sourcesRow = (): TemplateResult | null => {
  const current = sourcesPhase()
  if (current === 'hidden') return null
  const running = current === 'running'
  return TraceCollapsible({
    children: () => html`
      ${TraceCollapsibleTrigger({
        children: TraceLine({
          status: running ? 'running' : undefined,
          children: html`
            ${TraceIcon({ children: running ? LoaderCircleIcon({ class: 'animate-spin' }) : GlobeIcon() })}
            ${TraceTitle({ children: `${running ? 'Using' : 'Used'} ${sources.length} sources` })}
          `,
        }),
      })}
      ${TraceCollapsibleContent({
        children: Trace({
          children: sources.map(
            (source) => html`<a href="${source.url}" target="_blank" rel="noreferrer">${TraceLine({
              children: html`
                ${TraceIcon({ children: GlobeIcon() })}
                ${TraceTitle({ children: html`${source.title}<span class="sr-only"> (opens in a new tab)</span>` })}
                ${TraceIcon({ children: ArrowUpRightIcon() })}
              `,
            })}</a>`,
          ),
        }),
      })}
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
        children: BubbleContent({ children: 'Why does pnpm install fail in CI?' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        ${Trace({
          children: html`
            ${thinkingRow()}
            ${() => toolRow(0)}
            ${() => toolRow(1)}
            ${() => toolRow(2)}
            ${sourcesRow}
          `,
        })}
        ${() =>
          busy()
            ? null
            : html`<p>The last commit bumped a version in package.json without updating pnpm-lock.yaml, so the frozen install fails. Run pnpm install locally and commit the lockfile.</p>`}
      `,
    }),
  })}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Replay' }))}
</div>`
```

The collapsible parts go in `() =>`: they read the open state from `TraceCollapsible`'s context — see [composition](/en/nebula/composition).

## Examples

### A line

```ts
Trace({
  children: TraceLine({
    children: html`
      ${TraceIcon({ children: CircleCheckIcon() })}
      ${TraceTitle({ children: 'Ran pnpm --version' })}
      ${TraceDescription({ children: '2s' })}
    `,
  }),
})
```

`TraceTitle` is cut to one line. `TraceDescription` keeps its width and uses tabular figures, so durations line up.

### A line that links

Put the line inside your own `<a>` or `<button>`. The wrapper gets the focus ring, the cursor becomes a pointer, and the line brightens on hover:

```ts
Trace({
  children: html`<a href="https://pnpm.io/continuous-integration">${TraceLine({
    children: html`
      ${TraceIcon({ children: GlobeIcon() })}
      ${TraceTitle({ children: 'Continuous Integration | pnpm.io' })}
    `,
  })}</a>`,
})
```

### A step that unfolds

```ts
TraceCollapsible({
  children: () => html`
    ${TraceCollapsibleTrigger({
      children: TraceLine({
        status: 'error',
        children: html`
          ${TraceIcon({ children: CircleAlertIcon() })}
          ${TraceTitle({ children: 'Failed to run pnpm install' })}
        `,
      }),
    })}
    ${TraceCollapsibleContent({ children: 'ERR_PNPM_OUTDATED_LOCKFILE' })}
  `,
})
```

The trigger adds a chevron after its content; it turns a quarter when the step is open. A line with the `error` status turns the whole trigger red.

### Controlled

A controlled `open` comes with its `onOpenChange`: without it, the trigger could not close the step. A signal is both:

```ts
const open = signal(true)

TraceCollapsible({
  open,
  onOpenChange: open,
  children: () => html`…`,
})
```

## API

### Trace

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The lines and the steps that unfold. |
| `class` | `Reactive<string>` | — | Merged with the column's classes. |
| `busy` | `Reactive<boolean>` | — | Sets `aria-busy` while steps are still coming in. |
| `id` | `string` | — | The element's `id`. |
| `dataSlot` | `string` | `'trace'` | The `data-slot`. A component built on Trace renames it: `chain-of-thought`, `plan`… |

### TraceLine

| Prop | Type | Default | Description |
|---|---|---|---|
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | Written to `data-status`. `running` shimmers the title, `error` turns the line red, `pending` dims it. |
| `children` | `Slot` | — | A `TraceIcon`, a `TraceTitle`, an optional `TraceDescription`. |
| `class` | `Reactive<string>` | — | Merged with the line's classes. |

### TraceIcon, TraceTitle, TraceDescription

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The glyph, the title, or the detail. |
| `class` | `Reactive<string>` | — | Merged with the part's classes. |

`TraceIcon` is `aria-hidden`: the title says what the step is. An icon after the title moves a little closer to it.

### TraceCollapsible

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | Controlled state. Requires `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the trigger. |
| `class` | `Reactive<string>` | — | Merged with the root's classes. |
| `dataSlot` | `string` | `'trace-collapsible'` | The `data-slot`. |
| `children` | `Parts` | — | The trigger and the content, built in `() =>`. |

### TraceCollapsibleTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | Usually a `TraceLine`. The chevron follows it. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### TraceCollapsibleContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | What the step produced. |
| `class` | `Reactive<string>` | — | On the inner box, which carries the left rule and the indent. |

## Accessibility

The trigger is a native `<button>` with `aria-expanded` and `aria-controls`, as in [Collapsible](/en/nebula/components/collapsible). A closed step is `hidden`: out of the tab order and the accessibility tree. The icons are hidden from screen readers; give a link that opens a new tab a visually hidden note, as the example does.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the step (the native button's click). |
