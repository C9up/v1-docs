# Subagent

Work an agent hands to a subagent. The run is one line, like "Ran the research subagent". Open it for the tool calls the subagent made and what it found.

It is built on [Trace](/en/nebula/components/trace): the run is a `TraceCollapsible`, its tool calls a nested Trace. A tool call with output unfolds to show it. The part names and props follow Vercel's AI Elements `Agent` (Apache-2.0), named after shadcn's page; a tool call is a line with a status instead of an accordion item.

```sh
ream nebula:add subagent
```

Organism · `organisms/Subagent.ts` · [Trace](/en/nebula/components/trace), [Badge](/en/nebula/components/badge), [Code Block](/en/nebula/components/code-block)

## Usage

<Demo name="subagent" :min-height="440" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  CircleCheckIcon,
  CodeBlock,
  CodeBlockContent,
  LoaderCircleIcon,
  Message,
  MessageContent,
  Subagent,
  SubagentContent,
  SubagentHeader,
  SubagentTool,
  SubagentTools,
  Trace,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const commands = [
  { command: 'grep -rn cacheKey scripts', stdout: 'scripts/optimize-images.ts:14:  const cacheKey = process.env.COMMIT_SHA' },
  {
    command: 'sed -n 13,15p scripts/optimize-images.ts',
    stdout: 'const cacheDir = ".next/cache/images"\nconst cacheKey = process.env.COMMIT_SHA\nconst cached = await restoreCache(cacheDir, cacheKey)',
  },
  { command: 'ls public/images | wc -l', stdout: '1240' },
]

// 0: started. 1 to 3: running that command. 4: the report. 5: the answer.
const step = signal(5)
const round = signal(0)
const busy = (): boolean => step() < 5
const running = (): boolean => step() < 4
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  round(round() + 1)
  step(0)
  timers = [600, 1600, 2600, 3600, 4000].map((at, index) => setTimeout(() => step(index + 1), at))
}
// Each row re-renders only when its own phase changes.
const phases = commands.map((_, at) => memo(() => (step() < at + 1 ? 'hidden' : step() === at + 1 ? 'running' : 'done')))
const started = memo(() => step() >= 1)

const toolRow = (index: number): TemplateResult | null => {
  const tool = commands[index]
  const current = phases[index]?.()
  if (tool === undefined || current === undefined || current === 'hidden') return null
  if (current === 'running') return SubagentTool({ status: 'running', title: `Running ${tool.command}` })
  return SubagentTool({
    title: `Ran ${tool.command}`,
    children: CodeBlock({ size: 'sm', children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: tool.stdout }) }),
  })
}
const name = (): string => (running() ? 'Running the research subagent' : 'Ran the research subagent')
const icon = (): TemplateResult => (running() ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon())

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Why does image optimization rerun on every deploy?' }),
      }),
    }),
  })}
  ${() => {
    round()
    return Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${() =>
            started()
              ? Subagent({
                  defaultOpen: true,
                  children: () => html`
                    ${SubagentHeader({ name, icon, status: () => (running() ? 'running' : undefined) })}
                    ${SubagentContent({
                      class: 'flex flex-col gap-3',
                      children: html`
                        ${SubagentTools({ children: html`${() => toolRow(0)}${() => toolRow(1)}${() => toolRow(2)}` })}
                        ${() =>
                          running()
                            ? null
                            : html`<p>The cache is keyed on the commit SHA, so every deploy misses it and optimizes all 1,240 images again.</p>`}
                      `,
                    })}
                  `,
                })
              : // Nothing to open yet: a plain line.
                Trace({
                  children: TraceLine({
                    status: 'running',
                    children: html`${TraceIcon({ children: icon })}${TraceTitle({ children: name })}`,
                  }),
                })}
          ${() =>
            busy()
              ? null
              : html`<p>Image optimization reruns because its cache is keyed on the commit SHA, which changes on every deploy. Key the cache on a hash of public/images instead, and unchanged images will be skipped.</p>`}
        `,
      }),
    })
  }}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Replay' }))}
</div>`
```

`Subagent` goes in `() =>`: its header and content read the open state from it — see [composition](/en/nebula/composition).

## Examples

### States

| The run | `status` | Name |
|---|---|---|
| Still running, the chat streams | `'running'` | Running … |
| Finished | none | Ran … |
| Failed, or stopped while running | `'error'` | Failed to run … |

A `SubagentTool`'s glyph follows its status: a spinner while it runs, an alert when it failed, a check when done.

### Details

Put the task the subagent was given at the top, its model in the header, and how long it ran after the name:

```ts
Subagent({
  children: () => html`
    ${SubagentHeader({ name: 'Ran the research subagent', model: 'gpt-5-mini', children: TraceDescription({ children: '12s' }) })}
    ${SubagentContent({
      class: 'flex flex-col gap-3',
      children: html`
        ${SubagentInstructions({ children: 'Find out why image optimization reruns on every deploy.' })}
        ${SubagentTools({ children: SubagentTool({ title: 'Ran grep -rn cacheKey scripts' }) })}
        ${SubagentOutput({ schema: '{ cause: string; fix: string }' })}
      `,
    })}
  `,
})
```

## API

### Subagent

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | Controlled state. Comes with `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `class` | `Reactive<string>` | — | Merged with the Trace's classes. |
| `children` | `Parts` | — | The header and the content, built in `() =>`. |

### SubagentHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `Reactive<string>` | — | The run, in the tense of its state. |
| `model` | `Reactive<string \| undefined>` | — | Shown in a secondary Badge after the name. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | `running` shimmers the name, `error` turns it red. |
| `icon` | `Slot` | a bot | The glyph before the name. |
| `children` | `Slot` | — | After the name and the model: a `TraceDescription`. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### SubagentContent, SubagentTools

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The content, or the `SubagentTool`s (in a Trace). |
| `class` | `Reactive<string>` | — | On the indented box, or on the Trace. |

### SubagentTool

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `Slot` | — | The call, in the tense of its state. |
| `description` | `Slot` | — | A detail after the title. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | Left out, done. |
| `icon` | `Slot` | from the status | The glyph before the title. |
| `children` | `Slot` | — | The call's output. Given, the line unfolds to show it. |
| `defaultOpen` | `boolean` | `false` | Whether a call with output starts open. |
| `class` | `Reactive<string>` | — | On the line, or on the call that unfolds. |

### SubagentInstructions

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The task the subagent was given. |
| `label` | `Slot` | `'Instructions'` | The heading over it. |
| `class` | `Reactive<string>` | — | Merged with the block's classes. |

### SubagentOutput

| Prop | Type | Default | Description |
|---|---|---|---|
| `schema` | `Reactive<string>` | — | The shape of what the subagent returns, in a Code Block. |
| `label` | `Slot` | `'Output Schema'` | The heading over it. |
| `class` | `Reactive<string>` | — | Merged with the block's classes. |

## Accessibility

The run and each tool call with output are native `<button>`s with `aria-expanded` and `aria-controls`, as in [Trace](/en/nebula/components/trace). A closed panel is `hidden`. The glyphs are hidden from screen readers, so the name and the titles carry the state in their words ("Running …", "Ran …"). In a chat, the reply sits in the [MessageScroller](/en/nebula/components/message-scroller)'s log, which tells screen readers that it is being written.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the run or a tool call. |
