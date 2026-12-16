# Reasoning

The model's thinking, folded under one line. The line reads "Thinking" and shimmers while the model thinks, then "Thought for 5s". It opens when the model starts and closes a second after it stops. Once the reader opens or closes it, their choice wins: the line stops moving on its own.

Before the text has a first character, the line is not a button: there is nothing to open yet.

It is built on [Trace](/en/nebula/components/trace). The part names and props follow Vercel's AI Elements (Apache-2.0). The text is rendered as [Markdown](/en/nebula/components/markdown), as Vercel's is. With `plain: true`, it is shown as written, line breaks kept.

```sh
ream nebula:add reasoning
```

Organism · `organisms/Reasoning.ts` · [Trace](/en/nebula/components/trace)

## Usage

<Demo name="reasoning" :min-height="460" />

```ts
import { html, signal } from '@c9up/aurora'
import { Bubble, BubbleContent, Button, Markdown, Message, MessageContent, Reasoning, ReasoningContent, ReasoningTrigger } from '@c9up/nebula'

const thought =
  'The deploy log has three phases. Install takes 38s and next build takes 52s, both normal for this repo.\n\nImage optimization takes 3m 50s. It reruns on every deploy because its cache key includes the commit hash, so the cache never hits.'
const words = thought.split(/(?<= )/)

// How many words are written; one more than all of them once the answer is.
const step = signal(words.length + 1)
const round = signal(0)
const busy = (): boolean => step() <= words.length
const thinking = (): boolean => step() < words.length
const text = (): string => words.slice(0, step()).join('')
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  round(round() + 1)
  step(0)
  const at = [...words.map((_, index) => 40 * (index + 1)), 40 * words.length + 400]
  timers = at.map((time, index) => setTimeout(() => step(index + 1), time))
}

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Why is the checkout deploy so slow?' }),
      }),
    }),
  })}
  ${() => {
    // A new reply on each replay, with its own open state.
    const replayed = round() > 0
    return Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${Reasoning({
            isStreaming: thinking,
            // Finished, it shows open.
            defaultOpen: replayed ? undefined : true,
            // The server measured it.
            duration: 5,
            children: () => html`
              ${ReasoningTrigger()}
              ${ReasoningContent({ children: text })}
            `,
          })}
          ${() =>
            busy()
              ? null
              : Markdown({
                  children:
                    'Image optimization is the bottleneck. Key its cache on the lockfile and the image directory instead of the commit hash, and the deploy should take under two minutes.',
                })}
        `,
      }),
    })
  }}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Replay' }))}
</div>`
```

`Reasoning` goes in `() =>`: its trigger and content read its state — see [composition](/en/nebula/composition).

## Examples

### Duration

Without `duration`, Reasoning times the stream itself: from the moment `isStreaming` turns true to the moment it turns false, rounded up to the second. When the server measured it, pass it:

```ts
Reasoning({ isStreaming, duration: () => message.metadata.reasoningSeconds, children: () => html`…` })
```

### In another language

`getThinkingMessage` writes the title for a state:

```ts
ReasoningTrigger({
  getThinkingMessage: (streaming, duration) =>
    streaming ? 'Réflexion' : duration === undefined ? 'Réflexion de quelques secondes' : `Réflexion de ${duration} s`,
})
```

### Closed by default

`defaultOpen: false` starts it closed and keeps it from opening on its own.

### Your own part

`useReasoning()`, called in a part built inside `Reasoning`, gives `isStreaming`, `isOpen` and `duration` as accessors.

## API

### Reasoning

| Prop | Type | Default | Description |
|---|---|---|---|
| `isStreaming` | `Reactive<boolean>` | `false` | True while the model thinks. |
| `open` | `Reactive<boolean>` | — | Controlled state. Comes with `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every change, the automatic ones included. |
| `defaultOpen` | `boolean` | open if streaming | Starting state. `false` also keeps it from opening on its own. |
| `duration` | `Reactive<number \| undefined>` | measured | Seconds spent thinking. |
| `class` | `Reactive<string>` | — | Merged with the Trace's classes. |
| `children` | `Parts` | — | The trigger and the content, built in `() =>`. |

### ReasoningTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `getThinkingMessage` | `(isStreaming: boolean, duration?: number) => Child` | "Thinking", "Thought for 5s" | The title for a state. |
| `children` | `Slot` | — | Replaces the whole line inside the button. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### ReasoningContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Reactive<string>` | — | The reasoning, as it streams, in Markdown. Nothing is drawn while it is empty. |
| `plain` | `boolean` | `false` | Shows the text as written, line breaks kept (`whitespace-pre-wrap`), instead of as Markdown. |
| `allowedImagePrefixes`, `allowedLinkPrefixes`, `defaultOrigin` | | | Handed to the [Markdown](/en/nebula/components/markdown): which URLs the reasoning may load images from and link to. |
| `class` | `Reactive<string>` | — | On the indented box. |

### useReasoning

`useReasoning(): { isStreaming: () => boolean; isOpen: () => boolean; duration: () => number | undefined }`

## Accessibility

Once there is text, the line is a native `<button>` with `aria-expanded` and `aria-controls`. Its name is the title, so it says "Thinking" or "Thought for 5s". A closed panel is `hidden`. The reasoning is not a live region: read word by word, it would drown the reply. In a chat, the reply sits in the [MessageScroller](/en/nebula/components/message-scroller)'s log, which tells screen readers that it is being written.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the reasoning. |
