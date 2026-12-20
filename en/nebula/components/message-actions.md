# Message Actions

The row of buttons under an answer: regenerate it, rate it, copy it. Each action is an icon button with a name and, when you give one, a tooltip. A copy action puts the text on the clipboard and says so.

The parts and their props follow Vercel's AI Elements (Apache License 2.0), where `MessageActions` and `MessageAction` replaced the former `Actions` and `Action`.

```sh
ream nebula:add message-actions
```

Organism · `organisms/MessageActions.ts` · [Button](/en/nebula/components/button) · [Tooltip](/en/nebula/components/tooltip) · [Message](/en/nebula/components/message)

## Usage

<Demo name="message-actions" :min-height="320" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  RefreshCcwIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from '@c9up/nebula'

const answer = 'Use a CSS grid on the parent with place-items: center.'
const rating = signal<'up' | 'down' | null>(null)
const rate = (value: 'up' | 'down') => () => rating(rating() === value ? null : value)

Message({
  children: MessageContent({
    children: html`
      <p>${answer}</p>
      ${MessageActions({
        children: html`
          ${MessageAction({ label: 'Retry', tooltip: 'Regenerate the answer', onClick: regenerate, children: RefreshCcwIcon() })}
          ${MessageAction({ label: 'Like', pressed: () => rating() === 'up', onClick: rate('up'), children: ThumbsUpIcon() })}
          ${MessageAction({ label: 'Dislike', pressed: () => rating() === 'down', onClick: rate('down'), children: ThumbsDownIcon() })}
          ${MessageAction({ label: 'Copy', tooltip: 'Copy the answer', copy: answer })}
        `,
      })}
    `,
  }),
})
```

`copy` makes the action a copy action: it shows a copy glyph by default, then a check for two seconds once the text is on the clipboard. Give it a function to copy the text as it is at the time of the click, such as a reply still streaming.

## Examples

### Actions and a branch selector on one row

`MessageToolbar` is the row under a message that holds the actions on one side and a [Message Branch](/en/nebula/components/message-branch) selector on the other.

```ts
MessageToolbar({
  children: html`
    ${MessageBranchSelector({ children: html`${MessageBranchPrevious({})}${MessageBranchPage({})}${MessageBranchNext({})}` })}
    ${MessageActions({ children: MessageAction({ label: 'Copy', copy: () => answer() }) })}
  `,
})
```

## API

### MessageActions

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The `MessageAction`s. |
| `label` | `Reactive<string>` | `"Message actions"` | The toolbar's name. |
| `loop` | `boolean` | `true` | The arrows wrap from the last button to the first. |
| `class` | `Reactive<string>` | — | Merged with the row's classes. |

### MessageAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The glyph. A copy action shows a copy glyph, then a check. |
| `label` | `Reactive<string \| undefined>` | the tooltip | `aria-label`. One of `label` and `tooltip` is required. |
| `tooltip` | `string` | — | A tooltip above the button. |
| `variant` | `ButtonVariants['variant']` | `"ghost"` | As [Button](/en/nebula/components/button). |
| `size` | `ButtonVariants['size']` | `"icon-sm"` | As [Button](/en/nebula/components/button). |
| `pressed` | `Reactive<boolean \| undefined>` | — | `aria-pressed`, for a toggle such as a thumbs up. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the button. |
| `onClick` | `(event: MouseEvent) => void` | — | Runs the action. |
| `copy` | `Reactive<string>` | — | The text to put on the clipboard. |
| `copiedLabel` | `string` | `"Copied"` | The name once copied, also announced. |
| `onCopy` | `() => void` | — | Called once the text is on the clipboard. |
| `onError` | `(error: Error) => void` | — | Called when the clipboard is missing or refuses. |
| `timeout` | `number` | `2000` | How long the check shows, in ms. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### MessageToolbar

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The actions and the branch selector. |
| `class` | `Reactive<string>` | — | Merged with the row's classes. |

## Accessibility

The row is a `toolbar` named "Message actions", with a single tab stop: the arrows move between its buttons. Under every answer of a long conversation, that is one press of Tab per answer instead of one per button. Before the script runs, each button is its own tab stop.

Every action needs a name. A tooltip describes a button but does not name it, since it shows only on hover and focus, so `label` falls back to the tooltip's text when you give no label. A rating is a toggle: `pressed` sets `aria-pressed`.

A screen reader does not read a name that changes on the button in focus. So a copy action, on top of becoming "Copied", says it in a polite live region. When the clipboard refuses, nothing is claimed and `onError` is called.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Enters the row on its last focused button, then leaves it. |
| <kbd>←</kbd> / <kbd>→</kbd> | The previous or next button, wrapping. |
| <kbd>Home</kbd> / <kbd>End</kbd> | The first or last button. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Runs the action. |
