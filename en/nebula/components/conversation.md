# Conversation

The thread of a conversation with an agent: the messages, kept scrolled to the latest as the reply streams in, an empty state before the first message, a button back to the end, and a way to download the thread as Markdown. It is the organism inside the [Chat](/en/nebula/components/chat) template, and works on its own in any layout.

```sh
ream nebula:add conversation
```

Organism · `organisms/Conversation.ts` · [button](/en/nebula/components/button), [empty](/en/nebula/components/empty), [message-scroller](/en/nebula/components/message-scroller)

## Usage

<Demo name="conversation" :min-height="560" />

```ts
import { each, html, signal } from '@c9up/aurora'
import { Conversation, ConversationContent, ConversationScrollButton, Message, MessageContent } from '@c9up/nebula'

const messages = signal([{ id: '1', role: 'user', text: 'Why is CI failing?' }])

Conversation({
  children: () => html`
    ${ConversationContent({
      children: each(messages, (message) => message.id, (message) =>
        Message({ align: message.role === 'user' ? 'end' : 'start', children: MessageContent({ children: message.text }) }),
      ),
    })}
    ${ConversationScrollButton({})}
  `,
})
```

The parts (`Conversation`, `ConversationContent`, `ConversationEmptyState`, `ConversationScrollButton`, `ConversationDownload`), their props and the examples are on the [Chat](/en/nebula/components/chat#conversation) page, next to the screen that uses them.

## Accessibility

`ConversationContent` is a `role="log"` region: a screen reader announces each new message once, and `busy` sets `aria-busy` while the reply streams, so it is read when it is complete rather than word by word.
