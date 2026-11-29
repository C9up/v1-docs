# Message

One turn in a conversation: an avatar, the author, a [Bubble](/en/nebula/components/bubble) with the content, its attachments, and a timestamp or a status underneath, laid out in reading order. `align: 'end'` marks the current user's own turn and mirrors the row with `flex-row-reverse`, so the avatar moves to the inline end and the whole row follows the writing direction — the same logical treatment as the bubble.

The children can also be the parts, as shadcn writes them: `MessageAvatar`, then `MessageContent` holding `Bubble`s and a `MessageFooter`, as in the demo. That is how a message reads when none of its shorthand props (`author`, `avatarSrc`, `avatarFallback`, `timestamp`, `status`, `reactions`, `attachments`, `variant`) is set and the children are not plain text; `composed` forces either reading.

The timestamp is always a `<time datetime>`. The visible text is formatted for the reader and may be relative ("2 min ago"), which a machine cannot parse; `datetime` carries the ISO instant beside it, so a screen reader, a scraper and a copy keep the real value.

```sh
ream nebula:add message
```

Molecule · `molecules/Message.ts` · [Avatar](/en/nebula/components/avatar), [Bubble](/en/nebula/components/bubble)

## Usage

<Demo name="message" />

```ts
import { html, type TemplateResult } from '@c9up/aurora'
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
  Marker,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
} from '@c9up/nebula'

const me = (): TemplateResult =>
  MessageAvatar({
    children: Avatar({
      children: () => html`${AvatarImage({ src: '/images/features/frontend.webp', alt: '@me' })}${AvatarFallback({ children: 'ME' })}`,
    }),
  })
const rabbit = (): TemplateResult =>
  MessageAvatar({
    children: Avatar({
      children: () => html`${AvatarImage({ src: '/images/features/database.webp', alt: '@rabbit' })}${AvatarFallback({ children: 'R' })}`,
    }),
  })

html`<div class="flex w-full max-w-sm flex-col gap-6 py-12">
  ${Message({
    align: 'end',
    children: html`${me()}${MessageContent({
      children: Bubble({ children: 'Deploying to prod real quick.' }),
    })}`,
  })}
  ${Message({
    children: html`${rabbit()}${MessageContent({
      children: Bubble({ variant: 'muted', children: 'It’s 4:55 PM. On a Friday.' }),
    })}`,
  })}
  ${Message({
    align: 'end',
    children: html`${me()}${MessageContent({
      children: html`
        ${Bubble({ children: 'It’s a one-line change.' })}
        ${MessageFooter({ children: 'Delivered' })}
      `,
    })}`,
  })}
  ${Message({
    children: html`${rabbit()}${MessageContent({
      children: BubbleGroup({
        children: html`
          ${Bubble({ variant: 'muted', children: 'It’s always a one-line change 😭.' })}
          ${Bubble({
            variant: 'muted',
            composed: true,
            children: html`
              ${BubbleContent({ children: 'Alright, let me take a look.' })}
              ${BubbleReactions({ label: 'Reactions: thumbs up', children: html`<span>👍</span>` })}
            `,
          })}
        `,
      }),
    })}`,
  })}
  ${Marker({
    label: html`<span class="shimmer"><span class="font-medium">Oliver</span> is typing...</span>`,
  })}
</div>`
```

## Examples

### Your own turn

```ts
Message({
  align: 'end',
  timestamp: new Date(),
  children: 'Thanks, reading it now.',
})
```

Your own turn usually has no author and no avatar: each is drawn only when given. `align` is read once, at setup — a message does not change sides.

### A picture, or initials

```ts
Message({
  author: 'Ada Lovelace',
  avatarSrc: '/avatars/ada.jpg',
  avatarFallback: 'AL',
  children: 'Morning!',
})
```

The initials show while the picture loads, when it fails to load, and when there is none. When `author` is a string, it is also the picture's `alt`.

### Sending, failed

`status` takes the timestamp's place under the bubble while a turn is in flight. It is read at setup, so a turn that goes from sending to sent is rebuilt by the list it lives in:

```ts
import { signal } from '@c9up/aurora'
import { Message } from '@c9up/nebula'

interface Outgoing { text: string; sentAt?: string; failed?: boolean }

const outbox = signal<readonly Outgoing[]>([])

const turns = () =>
  outbox().map((turn) =>
    Message({
      align: 'end',
      status: turn.failed === true ? 'Not sent' : turn.sentAt === undefined ? 'Sending…' : undefined,
      timestamp: turn.sentAt,
      children: turn.text,
    }),
  )
```

Hand `turns` to a [MessageScroller](/en/nebula/components/message-scroller) as its `children`.

### How the time reads

By default the time is a short local time (`Intl.DateTimeFormat` with `timeStyle: 'short'`). `formatTime` replaces it:

```ts
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

Message({
  author: 'Ada',
  timestamp: sentAt,
  formatTime: (date) => relative.format(Math.round((date.getTime() - Date.now()) / 60_000), 'minute'),
  children: 'Pushed the fix.',
})
```

A `timestamp` string that is not a date shows no time at all rather than "Invalid Date".

### Attachments and reactions

```ts
import { Attachment, Message } from '@c9up/nebula'

Message({
  author: 'Ada',
  children: 'Here are the figures.',
  attachments: Attachment({ name: 'q3-figures.xlsx', size: 48_213, href: '/files/q3-figures.xlsx' }),
  reactions: [{ emoji: '👍', count: 2, active: true, onToggle: () => toggleReaction('👍') }],
})
```

`reactions` and `variant` go to the bubble as they are — see [Bubble](/en/nebula/components/bubble#reactions).

### A reply in Markdown

Render the assistant's text through [Markdown](/en/nebula/components/markdown), in a `ghost` bubble so the reply has no frame. Keep the person's messages as plain text:

```ts
import { html } from '@c9up/aurora'
import { Bubble, BubbleContent, Markdown, Message, MessageContent } from '@c9up/nebula'

const response = `Here's how to render markdown in a message:

1. Render assistant text through **Markdown**.
2. Keep user messages as plain text.
3. Use a \`ghost\` bubble so the response is unframed.
`

html`<div class="flex w-full max-w-sm flex-col gap-8 py-12">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({ composed: true, children: BubbleContent({ children: 'How do I render markdown in a message?' }) }),
    }),
  })}
  ${Message({
    children: MessageContent({
      children: Bubble({ variant: 'ghost', composed: true, children: BubbleContent({ children: Markdown({ children: response }) }) }),
    }),
  })}
</div>`
```

## API

### Message

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The turn's content, rendered inside a `Bubble`; or the parts, when no shorthand prop is set and it is not plain text. |
| `composed` | `boolean` | — | `true`: the children are the parts, and only `align` and `class` are read. `false`: the shorthand, always. Left out, it follows the children as above. |
| `author` | `Child` | — | The name above the bubble. A string is also the avatar's `alt`. |
| `avatarSrc` | `string` | — | The author's picture. |
| `avatarFallback` | `Child` | — | Initials, shown while the picture loads, when it fails and when there is none. The avatar is drawn when this or `avatarSrc` is given. |
| `timestamp` | `Date \| string` | — | A `Date` or an ISO string, rendered as `<time datetime>`. |
| `formatTime` | `(date: Date) => string` | short local time | How the timestamp reads. |
| `align` | `Reactive<'start' \| 'end'>` | `'start'` | `'end'` for the current user's own turn. The row is mirrored only for the constant `'end'`. |
| `variant` | `Reactive<BubbleVariants['variant']>` | `'default'` | The bubble's look — see [Bubble](/en/nebula/components/bubble#api). |
| `reactions` | `readonly BubbleReaction[]` | — | Passed to the bubble. |
| `attachments` | `Slot` | — | [Attachments](/en/nebula/components/attachment), under the bubble. |
| `status` | `Child` | — | Shown under the bubble in place of the timestamp — "Sending…", "Failed". |
| `class` | `Reactive<string>` | — | Merged into the row's classes. |

### MessageGroup, MessageAvatar, MessageContent, MessageHeader, MessageFooter

The parts a `Message` is built from, and what its children are in the parts reading. `MessageGroup` stacks messages. `MessageAvatar` frames the avatar and lifts it level with the bubble when a footer follows. `MessageContent` is the column of header, bubble and footer. `MessageHeader` holds the author and `MessageFooter` the time or the status. Each takes `children?: Slot`, `class?: Reactive<string>` and `id?: string`.

## Accessibility

The row is `role="article"`, which groups its parts: a screen reader meets one turn rather than a loose picture, a name, a time and a paragraph as four unrelated things. The article has no accessible name of its own; the author is read as its first text. The time is a `<time>` whose `datetime` holds the ISO instant whatever the visible text says. The avatar picture takes `author` as its `alt` when it is a string, and an empty `alt` otherwise.

The message handles no key of its own; reaction buttons are native buttons — see [Bubble](/en/nebula/components/bubble#accessibility). A message never passes `collapsible` to its bubble, so it has no "Show more" toggle. The default time format follows the browser's locale; `formatTime` replaces it — see [languages](/en/nebula/languages).
