# Task

A piece of work an agent does, and its steps, under one line that unfolds. Write the title in the present tense while a step runs, in the past tense once every step is done. Several tasks sit one after the other.

It is built on [Trace](/en/nebula/components/trace): the task is a `TraceCollapsible`, each step a `TraceLine`. The part names and props follow Vercel's AI Elements (Apache-2.0).

```sh
ream nebula:add task
```

Organism · `organisms/Task.ts` · [Trace](/en/nebula/components/trace)

## Usage

<Demo name="task" :min-height="360" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  CircleCheckIcon,
  LoaderCircleIcon,
  Message,
  MessageContent,
  Task,
  TaskContent,
  TaskItem,
  TaskTrigger,
  Trace,
} from '@c9up/nebula'

const tasks = [
  {
    title: ['Finding the project files', 'Found the project files'],
    steps: [
      ['Searching for generateMetadata', 'Searched for generateMetadata'],
      ['Reading app/layout.tsx', 'Read app/layout.tsx'],
      ['Reading app/page.tsx', 'Read app/page.tsx'],
    ],
  },
  {
    title: ['Updating the page metadata', 'Updated the page metadata'],
    steps: [
      ['Editing app/layout.tsx', 'Edited app/layout.tsx'],
      ['Editing app/page.tsx', 'Edited app/page.tsx'],
    ],
  },
]
// Each task writes itself once per finished step: 4 states, then 3. Then the answer.
const starts = [0, 4]
const step = signal(7)
const round = signal(0)
const busy = (): boolean => step() < 7
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  round(round() + 1)
  step(0)
  timers = [900, 1800, 2700, 3600, 4500, 5400, 6300].map((at, index) => setTimeout(() => step(index + 1), at))
}

const taskRow = (index: number): TemplateResult | null => {
  const item = tasks[index]
  const start = starts[index]
  if (item === undefined || start === undefined) return null
  const done = (): number => Math.min(step() - start, item.steps.length)
  const stepStatus = (at: number): 'running' | 'error' | undefined => (at < done() ? undefined : busy() ? 'running' : 'error')
  const status = (): 'running' | 'error' | undefined => {
    const shown = item.steps.slice(0, done() + 1).map((_, at) => stepStatus(at))
    return shown.includes('error') ? 'error' : shown.includes('running') ? 'running' : undefined
  }
  // Open while it runs, unless the reader chose.
  const open = signal<boolean | undefined>(undefined)
  return Task({
    open: () => open() ?? status() === 'running',
    onOpenChange: open,
    children: () => html`
      ${TaskTrigger({
        status,
        icon: () => (status() === 'running' ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()),
        title: () => item.title[done() < item.steps.length ? 0 : 1] ?? '',
      })}
      ${TaskContent({
        children: () =>
          item.steps
            .slice(0, done() + 1)
            .map((line, at) => TaskItem({ status: stepStatus(at), children: (at < done() ? line[1] : line[0]) ?? '' })),
      })}
    `,
  })
}
const shown = starts.map((start) => memo(() => step() >= start))

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Add Open Graph metadata to the home page.' }),
      }),
    }),
  })}
  ${() => {
    round()
    return Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${Trace({ children: html`${() => (shown[0]?.() ? taskRow(0) : null)}${() => (shown[1]?.() ? taskRow(1) : null)}` })}
          ${() =>
            busy()
              ? null
              : html`<p>Added Open Graph defaults to app/layout.tsx and a title, description and image for the home page in app/page.tsx.</p>`}
        `,
      }),
    })
  }}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Replay' }))}
</div>`
```

`Task` goes in `() =>`: its trigger and content read the open state from it — see [composition](/en/nebula/composition).

## Examples

### Status

Set the task's status from its steps.

| Steps | `status` | Title |
|---|---|---|
| A step is still running | `'running'` | Updating the page metadata |
| A step failed | `'error'` | Failed to update the page metadata |
| Every step is done | none | Updated the page metadata |

### A file in a step

```ts
TaskItem({ icon: FileTextIcon(), children: html`Read ${TaskItemFile({ children: 'app/page.tsx' })}` })
```

### A step that links

Put the step inside your own `<a>`, as with a [Trace](/en/nebula/components/trace#a-line-that-links) line:

```ts
html`<a href="/files/app/page.tsx">${TaskItem({ children: 'Read app/page.tsx' })}</a>`
```

## API

### Task

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | Controlled state. Comes with `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `defaultOpen` | `boolean` | `true` | Starting state when uncontrolled: a task shows its steps. |
| `class` | `Reactive<string>` | — | Merged with the Trace's classes. |
| `children` | `Parts` | — | The trigger and the content, built in `() =>`. |

### TaskTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `Reactive<string>` | — | What the task does or did. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | `running` shimmers the title, `error` turns it red. |
| `icon` | `Slot` | — | A glyph before the title. |
| `children` | `Slot` | — | Replaces the icon and the title inside the line. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### TaskContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The `TaskItem`s. They sit in a Trace. |
| `class` | `Reactive<string>` | — | On the indented box. |

### TaskItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | What the step did. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | The line's status. |
| `icon` | `Slot` | — | A glyph before the text. |
| `class` | `Reactive<string>` | — | Merged with the line's classes. |

### TaskItemFile

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The file name. |
| `class` | `Reactive<string>` | — | Merged with the chip's classes. |

## Accessibility

The task's line is a native `<button>` with `aria-expanded` and `aria-controls`, as in [Trace](/en/nebula/components/trace). A closed task is `hidden`. The icons are hidden from screen readers; the tense of the title says whether the task runs or is done.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the task. |
