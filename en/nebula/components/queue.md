# Queue

An agent's todo list, in sections that unfold: what is left to do, and what is done. The todo in progress shimmers while the agent works.

It is built on [Trace](/en/nebula/components/trace): a section is a `TraceCollapsible`, a todo a `TraceLine`. The todos stay a list (`<ul>`, `<li>`), so a screen reader says how many there are. The part names and props follow Vercel's AI Elements (Apache-2.0). Vercel's list scrolls on its own; nebula's does not — put it in a [ScrollArea](/en/nebula/components/scroll-area) if it must.

```sh
ream nebula:add queue
```

Organism · `organisms/Queue.ts` · [Trace](/en/nebula/components/trace), [Button](/en/nebula/components/button)

## Usage

<Demo name="queue" :min-height="380" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  ListChecksIcon,
  Bubble,
  BubbleContent,
  Button,
  CircleCheckIcon,
  CircleIcon,
  CircleDotIcon,
  ListTodoIcon,
  Message,
  MessageContent,
  Queue,
  QueueItem,
  QueueItemContent,
  QueueItemIndicator,
  QueueList,
  QueueSection,
  QueueSectionContent,
  QueueSectionLabel,
  QueueSectionTrigger,
} from '@c9up/nebula'

const todos = [
  'Add a dark variant to the theme tokens',
  'Read the theme from a cookie',
  'Add a toggle to the settings page',
  'Check contrast on the charts',
]
type Todo = { content: string; index: number }

// The todo in progress; todos.length once all are done; one more once the
// answer is written.
const step = signal(todos.length + 1)
const round = signal(0)
const busy = (): boolean => step() <= todos.length
const current = (): number => Math.min(step(), todos.length)
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  round(round() + 1)
  step(0)
  timers = [1400, 2800, 4200, 5600, 5700].map((at, index) => setTimeout(() => step(index + 1), at))
}

const all = todos.map((content, index) => ({ content, index }))
const pending = memo(() => all.filter((todo) => todo.index >= current()))
const completed = memo(() => all.filter((todo) => todo.index < current()))
const hasPending = memo(() => pending().length > 0)
const hasCompleted = memo(() => completed().length > 0)

const item = (todo: Todo): TemplateResult => {
  const inProgress = todo.index === current()
  const done = todo.index < current()
  return QueueItem({
    status: () => (inProgress && busy() ? 'running' : undefined),
    children: html`
      ${QueueItemIndicator({ children: done ? CircleCheckIcon() : inProgress ? CircleDotIcon() : CircleIcon() })}
      ${QueueItemContent({ children: todo.content })}
    `,
  })
}
const section = (list: () => Todo[], label: string, icon: () => TemplateResult) =>
  QueueSection({
    children: () => html`
      ${QueueSectionTrigger({ children: QueueSectionLabel({ count: () => list().length, label, icon: icon() }) })}
      ${QueueSectionContent({ children: QueueList({ children: () => list().map(item) }) })}
    `,
  })

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Add dark mode to the settings page.' }),
      }),
    }),
  })}
  ${() => {
    round()
    return Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${Queue({
            children: html`
              ${() => (hasPending() ? section(pending, 'to do', ListTodoIcon) : null)}
              ${() => (hasCompleted() ? section(completed, 'completed', ListChecksIcon) : null)}
            `,
          })}
          ${() => (busy() ? null : html`<p>Dark mode is in. The toggle is under Settings, Appearance.</p>`)}
        `,
      }),
    })
  }}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Replay' }))}
</div>`
```

`QueueSection` goes in `() =>`: its trigger and content read the open state from it — see [composition](/en/nebula/composition).

## Examples

### Todo statuses

| Todo | Section | Indicator | `QueueItem` status |
|---|---|---|---|
| Pending | To do | `CircleIcon` (the default) | none |
| In progress | To do | a glyph of your own | `'running'` while the agent works |
| Completed | Completed | `QueueItemIndicator({ completed: true })` draws a check | none |

### Actions and attachments

The actions show when the todo is hovered or holds the focus, and always on a touch screen. Give each one a `label`: it is an icon button.

```ts
QueueItem({
  children: html`
    ${QueueItemIndicator()}
    ${QueueItemContent({ children: 'Check contrast on the charts' })}
    ${QueueItemDescription({ children: 'Charts page' })}
    ${QueueItemActions({ children: QueueItemAction({ label: 'Remove', onClick: remove, children: XIcon() }) })}
  `,
  attachment: QueueItemAttachment({
    children: html`${QueueItemImage({ src: '/charts.png' })}${QueueItemFile({ children: 'contrast.md' })}`,
  }),
})
```

## API

### Queue

A `Trace` with the `data-slot` `queue`: `children` (the `QueueSection`s) and `class`.

### QueueSection

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | Controlled state. Comes with `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `defaultOpen` | `boolean` | `true` | Starting state when uncontrolled. |
| `class` | `Reactive<string>` | — | Merged with the section's classes. |
| `children` | `Parts` | — | The trigger and the content, built in `() =>`. |

### QueueSectionTrigger, QueueSectionContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | A `QueueSectionLabel`, or a `QueueList`. |
| `class` | `Reactive<string>` | — | On the button, or on the indented box. |

### QueueSectionLabel

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | — | The section's name. |
| `count` | `Reactive<number \| undefined>` | — | Written before the label: "2 to do". |
| `icon` | `Slot` | — | A glyph before the text. |
| `class` | `Reactive<string>` | — | Merged with the line's classes. |

### QueueList

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The `QueueItem`s, in a `<ul>`. |
| `class` | `Reactive<string>` | — | Merged with the list's classes. |

### QueueItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The line: an indicator, the content, a description, actions. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | The line's status. |
| `attachment` | `Slot` | — | Under the line: a `QueueItemAttachment`. |
| `class` | `Reactive<string>` | — | Merged with the `<li>`'s classes. |

### QueueItemIndicator

| Prop | Type | Default | Description |
|---|---|---|---|
| `completed` | `Reactive<boolean>` | `false` | A check when true, an empty circle otherwise. |
| `children` | `Slot` | — | Another glyph. |
| `class` | `Reactive<string>` | — | Merged with the icon box's classes. |

### QueueItemContent, QueueItemDescription

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The todo, or a detail after it. |
| `completed` | `Reactive<boolean>` | `false` | Strikes the text through. |
| `class` | `Reactive<string>` | — | Merged with the title's or the description's classes. |

### QueueItemActions, QueueItemAttachment, QueueItemFile

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The buttons, the attached items, or a file name. |
| `class` | `Reactive<string>` | — | Merged with the box's classes. |

### QueueItemAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | — | The button's name, read by a screen reader. |
| `children` | `Slot` | — | The glyph. |
| `onClick` | `(event: MouseEvent) => void` | — | Called on click. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the button. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### QueueItemImage

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `Reactive<string>` | — | The image. |
| `alt` | `Reactive<string>` | `''` | Empty by default: the todo's text says what it is. |
| `class` | `Reactive<string>` | — | Merged with the thumbnail's classes. |

## Accessibility

Each section's line is a native `<button>` with `aria-expanded` and `aria-controls`. The todos are a `<ul>` of `<li>`, so a screen reader announces the list and its length. The glyphs are hidden from screen readers: a todo's state comes from its section. An action is an icon button named by its `label`; it is never only visible on hover, since it shows on focus and on touch screens too.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes a section, or runs an action. |
| <kbd>Tab</kbd> | Moves to the next section or action. |
