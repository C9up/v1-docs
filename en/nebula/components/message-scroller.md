# MessageScroller

A conversation that follows its newest message without yanking the reader. It is shadcn's set of parts — a provider, the root, the viewport, the content, the items and the scroll buttons — with the behaviour of shadcn's own primitive:

- **Following the end.** With `autoScroll`, the viewport stays at the end while text arrives, but only while the reader is there. A wheel, a touch move or a scrolling key hands the viewport to the reader; reaching the end again follows again.
- **Anchored turns.** An item marked `scrollAnchor` — the user's own question — is scrolled to the top of the viewport when it is added, with a 64 px peek of the turn before it, instead of the view jumping to the bottom. The reply then grows under it. A spacer after the items makes the room while the reply is still short.
- **The first measure.** Until the scroller has moved to its first position (the end, by default), the root and the viewport carry `data-pending-scroll`, which hides the viewport: the log never flashes at the top. The script sets it when the viewport mounts, never the server, so a page whose script is slow, blocked or broken still shows the conversation.
- **Items added above.** Older turns loaded at the top keep the view where it was.
- **The edges.** `data-scrollable="start end"` says which way there is more to read, and a `MessageScrollerButton` for that direction becomes active.

```sh
ream nebula:add message-scroller
```

Organism · `organisms/MessageScroller.ts` · [Button](/en/nebula/components/button)

## Usage

<Demo name="message-scroller" />

The demo replays a scripted conversation: Send adds the next question, the reply streams in word by word, and the question settles at the top of the viewport. The scroller's part of it:

```ts
import { each, html, signal } from '@c9up/aurora'
import {
  Card, CardContent, Message, MessageScroller, MessageScrollerButton, MessageScrollerContent,
  MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport,
} from '@c9up/nebula'

interface ChatTurn { id: string; role: 'user' | 'assistant'; text: string }

const turns = signal<readonly ChatTurn[]>(firstExchange)
const busy = signal(false)

MessageScrollerProvider({
  children: () => html`${Card({
    class: 'mx-auto h-140 w-full max-w-sm gap-0',
    children: html`
      ${/* CardHeader: "New Chat", "How can I help you today?", a reset button */ ''}
      ${CardContent({
        class: 'flex-1 overflow-hidden p-0',
        children: MessageScroller({
          children: html`
            ${MessageScrollerViewport({
              children: MessageScrollerContent({
                busy,
                class: 'p-(--card-spacing)',
                children: each(turns, (turn) => turn.id, (turn) =>
                  MessageScrollerItem({
                    messageId: turn().id,
                    scrollAnchor: turn().role === 'user',
                    children: () =>
                      turn().role === 'user'
                        ? Message({ align: 'end', variant: 'secondary', children: turn().text })
                        : Message({ variant: 'ghost', children: turn().text }),
                  }),
                ),
              }),
            })}
            ${MessageScrollerButton({})}
          `,
        }),
      })}
      ${/* CardFooter: the queued question and the Send button */ ''}
    `,
  })}`,
})
```

The viewport scrolls inside the height its parent gives it: the card's `h-140` here. A viewport without a height of its own grows with its content and never scrolls.

## Examples

### Following a streamed reply

```ts
MessageScrollerProvider({
  autoScroll: true,
  children: () => MessageScroller({
    class: 'h-96',
    children: html`
      ${MessageScrollerViewport({
        children: MessageScrollerContent({
          children: () => turns().map((turn) => MessageScrollerItem({ messageId: turn.id, children: turn.text })),
        }),
      })}
      ${MessageScrollerButton({})}
    `,
  }),
})
```

Growth is watched with a `ResizeObserver` on the content and on the viewport, and items with a `MutationObserver`: a reply that grows in place moves the end without adding a node, and the scroller follows it all the same.

### Commands and state

Inside the provider, three functions read it during a component's setup, as shadcn's hooks are called from a render:

```ts
import { useMessageScroller, useMessageScrollerScrollable, useMessageScrollerVisibility } from '@c9up/nebula'

const { scrollToEnd, scrollToStart, scrollToMessage } = useMessageScroller()
const scrollable = useMessageScrollerScrollable() // signal: { start, end }
const visibility = useMessageScrollerVisibility() // signal: { currentAnchorId, visibleMessageIds }

scrollToMessage('turn-4', { align: 'start', behavior: 'smooth' })
```

`scrollToMessage` finds an item by its `messageId`; asked before the item exists, it waits for it. The visibility is watched only while a component that called `useMessageScrollerVisibility` is mounted.

### A long conversation

<Demo name="message-scroller-items" :min-height="600" />

```ts
MessageScrollerContent({
  busy,
  children: () =>
    MessageScrollerItems<Turn>({
      items: turns, // 10,000, oldest first
      messageId: (turn) => turn.id,
      scrollAnchor: (turn) => turn.role === 'user',
      textValue: (turn) => turn.text,
      render: (turn) =>
        html`${() =>
          turn().role === 'user'
            ? Message({ align: 'end', variant: 'secondary', children: turn().text })
            : Message({ variant: 'ghost', children: turn().text })}`,
    }),
})
```

Past a few hundred turns, give the conversation as data to `MessageScrollerItems`, inside `MessageScrollerContent`. Only the turns in view are built, plus three on each side; two empty blocks above and below hold the height of the others, so the scroll bar has the length of the whole conversation. Each turn is measured once built, and `estimateSize` (`160`) is only the guess for the turns not yet seen.

The scroller works the same as with `MessageScrollerItem`, built or not: it opens at the end (or at the start, or on the last anchored turn), follows a reply that grows while the reader is at the end, scrolls a new anchored turn to the top with the turn before it peeking, and `scrollToMessage` reaches a turn far off screen. A reader who scrolled up keeps the message they were reading when messages arrive below or when older ones are loaded above, at the top of the list too.

`render` gets accessors, as `each` gives them: a turn is built once and follows its message as it changes, so a reply that streams in updates in place. Change `items` as a whole, with a new array: append to send, prepend to load the history, replace to open another conversation. A message that changes is a new object in that array (`{ ...turn, text }`), as `each` expects: a row is redrawn when its message is another object, so one changed in place keeps showing what it showed.

The server sends the turns of the first screen, the last ones when the log opens at the end, without any `style` attribute. <kbd>Ctrl</kbd>+<kbd>F</kbd> only finds the turns that are built: keep `MessageScrollerItem` for a conversation short enough to be searched whole.

### The one-call form

Outside a provider, `MessageScroller` builds its own: provider (following the end), viewport, content and end button, around the turns you give it.

```ts
MessageScroller({
  label: 'Support chat',
  jumpLabel: 'Back to the latest message',
  class: 'h-96',
  children: () => messages().map((m) => Message({ author: m.author, children: m.text })),
})
```

## API

### MessageScrollerProvider

| Prop | Type | Default | Description |
|---|---|---|---|
| `autoScroll` | `boolean` | `false` | Follow the end while the reader is there. |
| `defaultScrollPosition` | `'start' \| 'end' \| 'last-anchor'` | `'end'` | Where the first items open. `'last-anchor'` opens on the last anchored turn. |
| `scrollEdgeThreshold` | `number` | `8` | How far from an edge still counts as at it, in px. |
| `scrollPreviousItemPeek` | `number` | `64` | How much of the turn before an anchor stays in view, in px. |
| `scrollMargin` | `number` | `0` | Room kept above a message scrolled to, in px. |
| `children` | `Parts` | — | The scroller and whatever reads it. |

### MessageScroller

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | Inside a provider: the viewport and the buttons. Outside one: the turns. |
| `label` | `string` | `'Messages'` | Outside a provider: the viewport's name. |
| `jumpLabel` | `string` | `'Scroll to end'` | Outside a provider: the end button's name. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. Where the height goes. |

### MessageScrollerViewport

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The content. |
| `label` | `string` | `'Messages'` | The region's accessible name. |
| `role` | `string` | `'region'` | The viewport's role. |
| `preserveScrollOnPrepend` | `boolean` | `true` | Keep the view in place when items are added above. |
| `class` | `Reactive<string>` | — | Merged into the viewport's classes. |

### MessageScrollerContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The items. |
| `role` | `string` | `'log'` | The list's role. |
| `busy` | `Reactive<boolean>` | — | Sets `aria-busy` while a reply streams in. |
| `spacerClass` | `string` | — | Classes for the spacer after the items. |
| `class` | `Reactive<string>` | — | Merged into the content's classes. |

### MessageScrollerItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The turn. |
| `messageId` | `string` | — | Names the item for `scrollToMessage` and the visibility state. |
| `scrollAnchor` | `boolean` | `false` | Scroll the item to the top when it is added. |
| `class` | `Reactive<string>` | — | Merged into the item's classes. The item lets the browser skip the layout of turns far off screen (`content-visibility: auto`). |

### MessageScrollerItems

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | The messages, oldest first. |
| `messageId` | `(item: T) => string` | — | Each message's id: the key of its row, and the name `scrollToMessage` and the visibility state know it by. |
| `render` | `(item: () => T, index: () => number) => Slot` | — | Builds a message's turn, once; the accessors follow the message as it changes. |
| `scrollAnchor` | `(item: T) => boolean` | — | Scroll the message to the top when it is added — the user's own turn. |
| `textValue` | `(item: T) => string` | the row's text | What is read out when the message is added. Without it, a message added far off screen is not read out. |
| `estimateSize` | `number` | `160` | A message's height until it is measured, in px. |
| `overscan` | `number` | `3` | Messages built beyond each edge of the viewport. |
| `itemClass` | `Reactive<string>` | — | Merged into each message's row classes. |
| `class` | `Reactive<string>` | — | Merged into the block's classes. The block takes the content's `gap`. |

### MessageScrollerButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `direction` | `'start' \| 'end'` | `'end'` | Which edge it scrolls to. |
| `behavior` | `ScrollBehavior` | `'smooth'` | How it scrolls there. |
| `variant` | Button `variant` | `'secondary'` | The button's look. |
| `size` | Button `size` | `'icon-sm'` | The button's size. |
| `label` | `string` | `'Scroll to end'` / `'Scroll to start'` | The hidden name next to the arrow. |
| `children` | `Slot` | an arrow and `label` | Replaces the content. |
| `onClick` | `(event: MouseEvent) => void` | — | Runs first; `preventDefault()` cancels the scroll. |
| `class` | `Reactive<string>` | — | Merged into the button's classes. |

### Functions

| Function | Returns |
|---|---|
| `useMessageScroller()` | `{ scrollToEnd(options?), scrollToStart(options?), scrollToMessage(id, options?) }`, each `true` when it could act. `options` is `{ align?, behavior?, scrollMargin? }`, `align` one of `'start' \| 'center' \| 'end' \| 'nearest'`. |
| `useMessageScrollerScrollable()` | A signal of `{ start: boolean; end: boolean }`. |
| `useMessageScrollerVisibility()` | A signal of `{ currentAnchorId: string \| null; visibleMessageIds: readonly string[] }`. |

## Accessibility

The viewport is a focusable `role="region"` named by `label`, so a keyboard user scrolls it with the browser's own keys; those keys, like a wheel or a touch move, hand the viewport to the reader. The content is `role="log"` with `aria-relevant="additions"`: screen readers announce new turns as they arrive.

With `MessageScrollerItems`, the turns sit in a block marked `aria-live="off"`: the window builds and drops them as the reader scrolls, and that must not be read out as messages arriving. A hidden element next to it, still inside the log, reads out the messages that are added — their `textValue`, or the text of their row. The first fill, the history loaded above and a new conversation are not read out.

A scroll button is a native `<button>` with a hidden name. While there is nothing more to read its way, it is `inert`, out of the tab order, and faded out. Clicking it blurs it and scrolls.

The names are built in English: `label` on the viewport and the button replaces them — see [languages](/en/nebula/languages).
