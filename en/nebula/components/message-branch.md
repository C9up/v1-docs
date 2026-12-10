# Message Branch

The versions of one answer, read one at a time. A regenerated answer does not replace the one before it: each version stays a branch, and the reader goes back and forth with a previous and a next button, "2 of 3" between them.

The parts and their props follow Vercel's AI Elements (Apache License 2.0), where the `MessageBranch` parts replaced the former `Branch` parts (`BranchMessages` became `MessageBranchContent`).

```sh
ream nebula:add message-branch
```

Organism · `organisms/MessageBranch.ts` · [Button](/en/nebula/components/button) · [Message](/en/nebula/components/message) · [Message Actions](/en/nebula/components/message-actions)

## Usage

<Demo name="message-branch" :min-height="320" />

```ts
import { html } from '@c9up/aurora'
import {
  Message,
  MessageBranch,
  MessageBranchContent,
  MessageBranchNext,
  MessageBranchPage,
  MessageBranchPrevious,
  MessageBranchSelector,
  MessageContent,
} from '@c9up/nebula'

const versions = [
  'React is a JavaScript library for building user interfaces from components.',
  'React lets you describe a screen as a tree of components…',
  'React is Meta’s open-source library for the view layer…',
]

MessageBranch({
  defaultBranch: 0,
  onBranchChange: (index) => saveChoice(index),
  children: () => html`
    ${MessageBranchContent({
      children: versions.map((text) => Message({ children: MessageContent({ children: html`<p>${text}</p>` }) })),
    })}
    ${MessageBranchSelector({
      children: html`${MessageBranchPrevious({})}${MessageBranchPage({})}${MessageBranchNext({})}`,
    })}
  `,
})
```

`MessageBranchContent` takes one entry per branch, oldest first. Every branch is built; the ones not shown are `hidden`, so they keep their state. Give the list as a function and a new version shows up in the count as soon as it is added.

## Examples

### Holding the branch yourself

```ts
const branch = signal(0)

MessageBranch({
  branch,
  onBranchChange: branch,
  children: () => html`…`,
})
```

With `branch`, the index is yours: the buttons call `onBranchChange` and show what `branch` says.

### Wrapping around

By default the previous button is disabled on the first branch and the next one on the last. `loop: true` wraps from the last branch to the first and back, as Vercel's does.

## API

### MessageBranch

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The content and the selector, in a `() =>`. |
| `defaultBranch` | `number` | `0` | The branch shown first, from 0. |
| `branch` | `Reactive<number \| undefined>` | — | The branch shown, when you hold it. |
| `onBranchChange` | `(branchIndex: number) => void` | — | Called with the new index. |
| `loop` | `boolean` | `false` | Wrap around at the ends. |
| `announcement` | `(page: number, total: number) => string` | `"Branch 2 of 3"` | What the live region says on a change. |
| `class` | `Reactive<string>` | — | Merged with the root's classes. |

### MessageBranchContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Reactive<readonly Child[]>` | — | One entry per branch. |
| `class` | `Reactive<string>` | — | Merged with each branch box's classes. |

### MessageBranchSelector

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | `MessageBranchPrevious`, `MessageBranchPage`, `MessageBranchNext`. |
| `label` | `string` | — | The group's name. |
| `class` | `Reactive<string>` | — | Merged with the group's classes. |

Hidden while there is a single branch.

### MessageBranchPrevious, MessageBranchNext

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | a chevron | The glyph. |
| `label` | `string` | `"Previous branch"` / `"Next branch"` | `aria-label`. |
| `variant` | `ButtonVariants['variant']` | `"ghost"` | As [Button](/en/nebula/components/button). |
| `size` | `ButtonVariants['size']` | `"icon-sm"` | As [Button](/en/nebula/components/button). |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### MessageBranchPage

| Prop | Type | Default | Description |
|---|---|---|---|
| `format` | `(page: number, total: number) => string` | `"2 of 3"` | The text; `page` counts from 1. |
| `class` | `Reactive<string>` | — | Merged with the text's classes. |

## Accessibility

Only the branch shown is in the accessibility tree: the others are `hidden`, from the server render on, so a page whose script has not run yet shows one answer and not all of them.

At an end, the button is disabled with `aria-disabled`, not `disabled`: it stays focusable, so the focus does not fall back to the page when the reader reaches the last branch, and a screen reader says it is unavailable. On a change, the focus stays on the button pressed and a polite live region says "Branch 2 of 3"; set `announcement` to say "Answer 2 of 3" or to translate it.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | The previous or next branch (the native button's click). |
