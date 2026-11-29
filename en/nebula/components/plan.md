# Plan

The steps an agent means to take, under a title that unfolds. The header shimmers while the agent writes or works the plan; each step is a line with its own status.

It is built on [Trace](/en/nebula/components/trace): the header is the line of a `TraceCollapsible`, the steps are `TraceLine`s. The part names and props follow Vercel's AI Elements (Apache-2.0). Vercel's `PlanTrigger` is left out: the whole header line is the button.

```sh
ream nebula:add plan
```

Organism · `organisms/Plan.ts` · [Trace](/en/nebula/components/trace)

## Usage

<Demo name="plan" :min-height="380" />

```ts
import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  CircleCheckIcon,
  CircleIcon,
  CircleDotIcon,
  RouteIcon,
  Message,
  MessageContent,
  Plan,
  PlanContent,
  PlanDescription,
  PlanHeader,
  PlanTitle,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const steps = ['Install @base-ui/react', 'Replace the Radix imports', 'Rename asChild to render', 'Run the type checker']

// The step in progress; steps.length once all are done; one more once the
// answer is written.
const step = signal(steps.length + 1)
const busy = (): boolean => step() <= steps.length
const current = (): number => Math.min(step(), steps.length)
const working = (): boolean => busy() && current() < steps.length
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  step(0)
  timers = [1200, 2400, 3600, 4800, 4900].map((at, index) => setTimeout(() => step(index + 1), at))
}

const stepLine = (title: string, index: number): TemplateResult => {
  const state = (): 'done' | 'running' | 'pending' => (index < current() ? 'done' : index === current() ? 'running' : 'pending')
  return TraceLine({
    status: () => (state() === 'pending' ? 'pending' : state() === 'running' && busy() ? 'running' : undefined),
    children: html`
      ${TraceIcon({ children: () => (state() === 'done' ? CircleCheckIcon() : state() === 'running' ? CircleDotIcon() : CircleIcon()) })}
      ${TraceTitle({ children: title })}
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
        children: BubbleContent({ children: 'Migrate the dialog components to Base UI.' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        ${Plan({
          isStreaming: working,
          defaultOpen: true,
          children: () => html`
            ${PlanHeader({
              children: html`
                ${TraceIcon({ children: RouteIcon() })}
                ${PlanTitle({ children: 'Plan: migrate to Base UI' })}
                ${PlanDescription({ children: () => `${current()} of ${steps.length} done` })}
              `,
            })}
            ${PlanContent({ children: steps.map(stepLine) })}
          `,
        })}
        ${() => (busy() ? null : html`<p>Migrated Dialog and AlertDialog. The type checker passes.</p>`)}
      `,
    }),
  })}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Replay' }))}
</div>`
```

`Plan` goes in `() =>`: its header reads the streaming state from it — see [composition](/en/nebula/composition).

## Examples

### An action

A button cannot sit inside another button, so the header takes its actions beside the line, through `action`:

```ts
PlanHeader({
  children: html`${PlanTitle({ children: 'Plan: migrate to Base UI' })}`,
  action: PlanAction({ children: Button({ size: 'xs', onClick: build, children: 'Build' }) }),
})
```

### A description above the steps

```ts
PlanContent({
  children: html`<p>Base UI drops asChild for a render prop.</p>${steps.map(stepLine)}`,
})
```

### A footer

`PlanFooter` is a row after the content, shown whether the plan is open or closed.

## API

### Plan

| Prop | Type | Default | Description |
|---|---|---|---|
| `isStreaming` | `Reactive<boolean>` | `false` | The header shimmers while true, and the root carries `aria-busy`. |
| `open` | `Reactive<boolean>` | — | Controlled state. Comes with `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `class` | `Reactive<string>` | — | Merged with the Trace's classes. |
| `children` | `Parts` | — | The header, the content and the footer, built in `() =>`. |

### PlanHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The line: a `TraceIcon`, a `PlanTitle`, a `PlanDescription`. |
| `action` | `Slot` | — | Beside the button, not in it: a `PlanAction`. |
| `class` | `Reactive<string>` | — | Merged with the header row's classes. |

### PlanTitle, PlanDescription

`TraceTitle` and `TraceDescription` under the plan's names: `children` and `class`. The title is cut to one line; the description keeps its width.

### PlanAction, PlanFooter

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The buttons, or the footer's content. |
| `class` | `Reactive<string>` | — | Merged with the box's classes. |

### PlanContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The steps, usually `TraceLine`s. They sit in a Trace. |
| `class` | `Reactive<string>` | — | On the indented box. |

## Accessibility

The header line is a native `<button>` with `aria-expanded` and `aria-controls`, as in [Trace](/en/nebula/components/trace). A closed plan is `hidden`. The icons are hidden from screen readers, so a step's state must also be in its words or in the description ("2 of 4 done").

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the plan. |
