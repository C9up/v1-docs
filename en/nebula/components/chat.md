# Chat

The screen of a conversation with an agent. Three bands: a header with the thread's title, its description and its actions; the thread, which takes the height left; and the composer, held at the bottom. A long conversation scrolls inside the thread band and never pushes the field off the screen.

`Chat` is a template: it lays out what it is given and owns no state. The thread is a `Conversation`, the organism on this page: a [MessageScroller](/en/nebula/components/message-scroller) where the person's turn is the scroll anchor, so a new question settles near the top and the reply streams in under it. The composer is a [PromptInput](/en/nebula/components/prompt-input), with [Suggestions](/en/nebula/components/suggestion) above it if you like.

```sh
ream nebula:add chat
```

Template · `templates/Chat.ts` · no dependencies<br>
Organism · `organisms/Conversation.ts` · [button](/en/nebula/components/button), [empty](/en/nebula/components/empty), [message-scroller](/en/nebula/components/message-scroller)

## Usage

<Demo name="chat" :min-height="820" />

The demo plays a scripted agent. Each turn streams a thought and a command into a [Trace](/en/nebula/components/trace), then the reply, written in [Markdown](/en/nebula/components/markdown) as it streams. The screen around it is this:

```ts
import { each, html, signal } from '@c9up/aurora'
import {
  Bubble,
  Button,
  Chat,
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
  DropdownMenuSeparator,
  GlobeIcon,
  Markdown,
  Message,
  MessageCircleDashedIcon,
  MessageContent,
  MessageScrollerItem,
  PaperclipIcon,
  PromptInput,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuItem,
  PromptInputActionMenuTrigger,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  RotateCwIcon,
  TelescopeIcon,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@c9up/nebula'

// messages, busy, send and reset come from your chat state; steps() draws a turn's Trace.
const render = (message: () => ChatMessage) =>
  message().role === 'user'
    ? MessageScrollerItem({
        messageId: message().id,
        scrollAnchor: true,
        children: Message({
          align: 'end',
          children: MessageContent({ children: Bubble({ align: 'end', variant: 'muted', children: message().text }) }),
        }),
      })
    : MessageScrollerItem({
        messageId: message().id,
        children: Message({
          children: MessageContent({
            class: 'gap-3',
            children: html`${steps(message())}${Markdown({ children: () => message().text })}`,
          }),
        }),
      })

Chat({
  class: 'h-200',
  title: 'New Thread',
  description: 'Ask the agent to change your code.',
  actions: Tooltip({
    children: () => html`
      ${TooltipTrigger({
        children: Button({ variant: 'outline', size: 'icon', label: 'Reset conversation', disabled: busy, onClick: reset, children: RotateCwIcon() }),
      })}
      ${TooltipContent({ children: html`<p>Reset</p>` })}
    `,
  }),
  children: html`
    <div class="h-full" ?hidden="${() => messages().length > 0}">${ConversationEmptyState({
      icon: MessageCircleDashedIcon(),
      title: 'What should we build?',
      description: 'The agent can read your code, run commands and make changes. Press send to start.',
    })}</div>
    <div class="h-full min-h-0" ?hidden="${() => messages().length === 0}">${Conversation({
      children: () => html`
        ${ConversationContent({ busy, class: 'gap-6 px-8 py-0', children: each(messages, (message) => message.id, render) })}
        ${ConversationScrollButton({})}
      `,
    })}</div>
  `,
  composer: PromptInput({
    onSubmit: ({ text }) => send(text),
    children: () => html`
      ${PromptInputTextarea({ placeholder: 'Ask the agent...', label: 'Message', class: 'min-h-14' })}
      ${PromptInputFooter({
        class: 'pt-1',
        children: html`
          ${PromptInputActionMenu({
            children: () => html`
              ${PromptInputActionMenuTrigger({ class: 'rounded-lg', label: 'Add context' })}
              ${PromptInputActionMenuContent({
                class: 'w-44',
                children: () => html`
                  ${PromptInputActionMenuItem({ children: html`${PaperclipIcon()}Add Photos & Files` })}
                  ${DropdownMenuSeparator({})}
                  ${PromptInputActionMenuItem({ children: html`${TelescopeIcon()}Deep Research` })}
                  ${PromptInputActionMenuItem({ children: html`${GlobeIcon()}Web Search` })}
                `,
              })}
            `,
          })}
          ${PromptInputSubmit({ disabled: busy, class: 'ml-auto rounded-lg' })}
        `,
      })}
    `,
  }),
})
```

## Examples

### Download the conversation

`ConversationDownload` saves the thread as a Markdown file. It sits in the thread's top corner:

```ts
Conversation({
  children: () => html`
    ${ConversationContent({ children: each(messages, (message) => message.id, render) })}
    ${ConversationDownload({ messages })}
    ${ConversationScrollButton({})}
  `,
})
```

Messages in the AI SDK's shape (`parts` of type `text`) or with a plain `text` both work. `messagesToMarkdown(messages)` gives the same text without the button.

### Suggestions above the field

The composer band stacks what it is given:

```ts
Chat({
  title: 'New Thread',
  children: Conversation({ children: () => html`…` }),
  composer: html`
    ${Suggestions({ label: 'Suggestions', children: html`${prompts.map((prompt) => Suggestion({ suggestion: prompt, onClick: send }))}` })}
    ${PromptInput({ onSubmit, children: () => html`…` })}
  `,
})
```

## API

### Chat

The screen. A `<section>` named by its title, which fills its parent's height: give the parent a height, or one in `class`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `Child` | — | The thread's name, an `<h2>`. It names the section. |
| `description` | `Child` | — | Under the title, muted. |
| `actions` | `Slot` | — | At the header's end: reset, share, download. |
| `children` | `Slot` | — | The thread: a `Conversation`, or an empty state. |
| `composer` | `Slot` | — | At the bottom: the suggestions and the prompt input. |
| `class` | `Reactive<string>` | — | The section's classes. |

With no title, description or actions, the header is left out.

### Conversation

The scroller and its state; it fills its parent's height.

| Prop | Type | Default | Description |
|---|---|---|---|
| `autoScroll` | `boolean` | `true` | Follow the reply while the reader is at the end. |
| `defaultScrollPosition` | `'start' \| 'end' \| 'last-anchor'` | `'end'` | Where a thread opened with messages starts. |
| `scrollPreviousItemPeek` | `number` | `64` | How much of the turn before an anchor stays in view, in px. |
| `children` | `Parts` | — | The content and the buttons, in a `() =>`. |
| `class` | `Reactive<string>` | — | The scroller's classes. |

### ConversationContent

The scrolling region and the log inside it. Wrap each message in a `MessageScrollerItem` with its `messageId`, and set `scrollAnchor` on the person's turns.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The messages. |
| `label` | `string` | `'Messages'` | The region's name. |
| `busy` | `Reactive<boolean>` | — | `aria-busy` on the log while a reply streams. |
| `class` | `Reactive<string>` | — | The log's classes: the gap between turns and the padding. |

### ConversationEmptyState

An [Empty](/en/nebula/components/empty) state for the thread before the first message.

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `Slot` | `'No messages yet'` | The title. |
| `description` | `Slot` | `'Start a conversation to see messages here'` | The text under it; `null` leaves it out. |
| `icon` | `Child` | — | An icon, in a tile. |
| `children` | `Slot` | — | Replaces the title, the text and the icon. |
| `class` | `Reactive<string>` | — | Merged after `h-full`. |

### ConversationScrollButton

The MessageScroller's end button: it brings the reader back to the newest message, and shows only while there is more below. Takes [MessageScrollerButton](/en/nebula/components/message-scroller)'s props.

### ConversationDownload

| Prop | Type | Default | Description |
|---|---|---|---|
| `messages` | `Reactive<readonly ConversationMessage[]>` | — | `{ role, text?, parts? }`. |
| `filename` | `string` | `'conversation.md'` | The file's name. |
| `formatMessage` | `(message, index) => string` | `**Role:** text` | Writes one message. |
| `label` | `string` | `'Download conversation'` | The button's hidden name. |
| `children` | `Slot` | — | Replaces the download icon. |
| `variant`, `size` | | `'outline'`, `'icon'` | The button's look. |
| `class` | `Reactive<string>` | — | Merged into the button's classes. |

## Accessibility

The screen is a `<section>` named by its `<h2>` title. The thread is a `region` named "Messages", and the messages are in a `log` with `aria-relevant="additions"`, so a screen reader announces each new message; `busy` sets `aria-busy` while a reply streams. The scroll button is a real button, out of the tab order while the reader is already at the end. Each message is an `article`.
