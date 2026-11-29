# Checkpoint

A point in the conversation you can return to. It is a [Marker](/en/nebula/components/marker) after a turn, with a Restore button. Restore keeps that turn and drops every message after it.

The parts and their props follow Vercel's AI Elements (Apache License 2.0).

```sh
ream nebula:add checkpoint
```

Organism · `organisms/Checkpoint.ts` · [Marker](/en/nebula/components/marker) · [Button](/en/nebula/components/button) · [Tooltip](/en/nebula/components/tooltip)

## Usage

<Demo name="checkpoint" :min-height="320" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  Checkpoint,
  CheckpointTrigger,
  Message,
  MessageContent,
} from '@c9up/nebula'

const turns: { mine: boolean; text: string; checkpoint?: string }[] = [
  { mine: true, text: 'Rename the button component to action.' },
  { mine: false, text: 'Renamed Button to Action in components/ui/button.tsx.', checkpoint: 'Button renamed' },
  { mine: true, text: 'Update the docs to match.' },
  { mine: false, text: 'Updated the Button page to say Action.' },
]
// How many turns are shown: restoring keeps the turns up to the checkpoint.
const count = signal(turns.length)
const busy = signal(false)
const shown = turns.map((_, index) => memo(() => count() > index))
let timer: ReturnType<typeof setTimeout> | undefined

const next = (): void => {
  const sent = count()
  if (sent >= turns.length) return
  count(sent + 1)
  busy(true)
  timer = setTimeout(() => {
    count(sent + 2)
    busy(false)
  }, 600)
}

const asked = (text: string): TemplateResult =>
  Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({ align: 'end', variant: 'muted', composed: true, children: BubbleContent({ children: text }) }),
    }),
  })

const turn = (index: number): TemplateResult | null => {
  const entry = turns[index]
  if (entry === undefined) return null
  if (entry.mine) return asked(entry.text)
  const mark = entry.checkpoint
  return html`
    ${Message({ children: MessageContent({ children: html`<p>${entry.text}</p>` }) })}
    ${
      mark === undefined
        ? null
        : Checkpoint({
            children: html`${mark}${() =>
              index < count() - 1
                ? CheckpointTrigger({
                    label: `Restore to ${mark}`,
                    onClick: () => {
                      clearTimeout(timer)
                      busy(false)
                      count(index + 1)
                    },
                    children: 'Restore',
                  })
                : null}`,
          })
    }
  `
}

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${turns.map((_, index) => html`${() => (shown[index]?.() ? turn(index) : null)}`)}
  ${() =>
    busy() || count() >= turns.length
      ? null
      : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: next, children: 'Continue' })}
</div>`
```

Restoring is yours to do: keep the messages up to that turn and drop the rest. The button shows only on a checkpoint that has turns after it.

## Examples

### An icon and a tooltip

```ts
Checkpoint({
  children: html`
    ${CheckpointIcon({})}
    Button renamed
    ${CheckpointTrigger({ tooltip: 'Restores the conversation to this point', onClick: restore, children: 'Restore' })}
  `,
})
```

`CheckpointIcon` is a bookmark by default. The tooltip sits under the button, aligned to its start.

## API

### Checkpoint

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The label, a `CheckpointIcon` before it and a `CheckpointTrigger` after it. |
| `class` | `Reactive<string>` | — | Merged with the marker's classes. |

### CheckpointIcon

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Child` | a bookmark | The glyph. |
| `class` | `Reactive<string>` | — | Merged with the box's classes. |

### CheckpointTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The button's text, such as "Restore". |
| `variant` | `Reactive<ButtonVariants['variant']>` | `"outline"` | As [Button](/en/nebula/components/button). |
| `size` | `Reactive<ButtonVariants['size']>` | `"xs"` | As [Button](/en/nebula/components/button). |
| `tooltip` | `Child` | — | A tooltip under the button. |
| `label` | `Reactive<string \| undefined>` | — | `aria-label`. Name the checkpoint: "Restore to Button renamed". |
| `disabled` | `Reactive<boolean>` | `false` | Disables the button. |
| `onClick` | `(event: MouseEvent) => void` | — | Restores the conversation. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

## Accessibility

The checkpoint is a marker with text, so it carries `role="status"`, as [Marker](/en/nebula/components/marker) explains. Several checkpoints all have a "Restore" button: give each one a `label` that names its checkpoint, so a screen reader can tell them apart. The icon is hidden from screen readers.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Restores the conversation (the native button's click). |
