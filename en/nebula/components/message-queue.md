# MessageQueue

The messages that wait for the agent to finish its reply: each one can be sent now, edited or removed. Use it above the message field, when the person may write while the agent works.

It differs from [Queue](/en/nebula/components/queue), which is the agent's todo list, done or not, in sections: here nothing is done or not, and the buttons of each message always show.

The application owns the list. A button only calls back: the message leaves when the application takes it out, at once or once a server has answered.

```sh
ream nebula:add message-queue
```

Organism · `organisms/MessageQueue.ts` · [Button](/en/nebula/components/button)

## Usage

<Demo name="message-queue" :min-height="420" />

```ts
import { each, html, signal } from '@c9up/aurora'
import {
  MessageQueue,
  MessageQueueHeader,
  MessageQueueItem,
  MessageQueueItemActions,
  MessageQueueItemContent,
  MessageQueueItemEdit,
  MessageQueueItemRemove,
  MessageQueueItemSend,
  MessageQueueList,
} from '@c9up/nebula'

const messages = signal<readonly { id: string; text: string }[]>([
  { id: 'm1', text: 'Then run the tests again.' },
])

MessageQueue({
  label: 'Waiting messages',
  returnFocus: () => document.querySelector<HTMLTextAreaElement>('textarea[name=message]'),
  children: html`
    ${MessageQueueHeader({ children: 'Sent after this reply' })}
    ${MessageQueueList({
      children: each(
        messages,
        (message) => message.id,
        (message) =>
          MessageQueueItem({
            children: () => html`
              ${MessageQueueItemContent({ children: () => message().text })}
              ${MessageQueueItemActions({
                children: html`
                  ${MessageQueueItemSend({ onClick: () => send(message().id) })}
                  ${MessageQueueItemEdit({ onClick: () => edit(message().id) })}
                  ${MessageQueueItemRemove({ onClick: () => remove(message().id) })}
                `,
              })}
            `,
          }),
      ),
    })}
  `,
})
```

Give the `children` of `MessageQueueItem` as a `() =>`: its parts read the item's state.

## Examples

### Busy and locked

`busy` says that something is being done with a message: its buttons are disabled. `locked` is for a message already handed to the agent: it has no buttons.

```ts
MessageQueueItem({
  busy: () => message().isBeingRemoved,
  locked: () => message().isWithAgent,
  children: () => html`…`,
})
```

### An error and attachments

`MessageQueueItemDescription` is a line under the message. `tone: 'destructive'` shows it as an error. For attachments, use [Queue](/en/nebula/components/queue)'s `QueueItemFile` and `QueueItemImage`.

```ts
html`
  ${MessageQueueItemContent({ children: 'Use these colours.' })}
  ${MessageQueueItemDescription({ tone: 'destructive', children: 'Not sent: the server did not answer.' })}
  ${MessageQueueItemAttachments({
    children: html`
      ${QueueItemImage({ src: preview })}
      ${QueueItemFile({ children: 'charter.pdf' })}
    `,
  })}
`
```

### A button of your own, and a footer

`MessageQueueItemAction` takes a `label` and a glyph. `MessageQueueFooter` holds buttons for the whole queue; empty, it takes no room.

```ts
MessageQueueItemAction({
  label: 'Move up',
  onClick: () => moveUp(message().id),
  children: ArrowUpIcon(),
})

MessageQueueFooter({ children: Button({ size: 'sm', onClick: stopAndSend, children: 'Stop and send' }) })
```

### Hiding an empty queue

A condition that reads the list itself rebuilds the whole queue at each change, and the focus then goes to `returnFocus` instead of the next message. Put the condition in a `memo`:

```ts
import { html, memo } from '@c9up/aurora'

const hasMessages = memo(() => messages().length > 0)

html`${() => (hasMessages() ? MessageQueue({ returnFocus, children: html`…` }) : null)}`
```

### Language

```ts
MessageQueue({ label: 'Messages en attente', children: html`…` })

MessageQueueItemSend({ label: 'Envoyer maintenant', onClick: send })
MessageQueueItemEdit({ label: 'Modifier', onClick: edit })
MessageQueueItemRemove({ label: 'Retirer', onClick: remove })
```

See [languages](/en/nebula/languages).

## API

### MessageQueue

A `<section>`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | `'Queued messages'` | The section's accessible name. |
| `returnFocus` | `() => HTMLElement \| null \| undefined` | — | Where the focus goes when the last message leaves with it, usually the message field. |
| `children` | `Slot` | — | The header, the list, the footer. |
| `class` | `Reactive<string>` | — | Merged into the section's classes. |

### MessageQueueItem

One message, a `<li>`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `busy` | `Reactive<boolean>` | `false` | Disables the message's buttons. |
| `locked` | `Reactive<boolean>` | `false` | Removes the message's buttons. |
| `children` | `Parts` | — | The content, the description, the attachments, the actions, in a `() =>`. |
| `class` | `Reactive<string>` | — | The row's classes. |

### MessageQueueHeader, MessageQueueList, MessageQueueFooter

`MessageQueueHeader` says what the messages wait for; a change is announced. `MessageQueueList` is a `<ul>`, which scrolls past `max-h-48`. All three take `children` and `class`.

### MessageQueueItemContent, MessageQueueItemDescription, MessageQueueItemAttachments, MessageQueueItemActions

All take `children` and `class`. The content is cut after two lines. `MessageQueueItemDescription` also takes `tone`: `Reactive<'muted' \| 'destructive'>`, default `'muted'`. `MessageQueueItemActions` shows nothing on a locked message.

### MessageQueueItemSend, MessageQueueItemEdit, MessageQueueItemRemove, MessageQueueItemAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | `'Send now'`, `'Edit'`, `'Remove'` | The button's accessible name. Required for `MessageQueueItemAction`. |
| `children` | `Slot` | an arrow, a pencil, a cross | The glyph. `MessageQueueItemAction` has none by default. |
| `onClick` | `(event: MouseEvent) => void` | — | Not called while the message is busy. |
| `class` | `Reactive<string>` | — | The button's classes. |

`MessageQueueItemActions` and the four buttons must be inside a `MessageQueueItem`.

## Touch behaviour

The buttons show without hovering, and are 36 px on a touch screen. The list scrolls under the finger. When the focus returns to a text field, the on-screen keyboard may open.

## Accessibility

The queue is a named section holding a list, so a screen reader says how many messages wait. The header is a live region. An error in a description is not announced: announce it yourself if the person must hear it. The buttons of a busy message stay focusable and carry `aria-disabled`.

Removing a message does not lose the focus. When the button that holds it goes, because its message is removed or locked, the focus moves to the same button of the next message, else of the previous one, else to `returnFocus()`. This also holds when the message leaves later, after a server's answer. A person who has gone elsewhere meanwhile is left there. Without `returnFocus`, the focus is lost with the last message.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Goes from one button to the next. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Presses the button. |
