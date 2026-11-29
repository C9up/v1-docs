# Suggestion

A prompt the person sends to the agent in one click. Each suggestion is an outline [Button](/en/nebula/components/button) with the prompt as its label. Put a row of them above the [PromptInput](/en/nebula/components/prompt-input).

The row scrolls sideways when the suggestions do not fit. `scroll-fade-x` fades the edge that has more to show, and each button keeps its label on one line.

```sh
ream nebula:add suggestion
```

Organism · `organisms/Suggestion.ts` · [button](/en/nebula/components/button)

## Usage

<Demo name="suggestion" :min-height="320" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Bubble,
  Message,
  MessageContent,
  PlusIcon,
  PromptInput,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  Suggestion,
  Suggestions,
} from '@c9up/nebula'

const suggestions = [
  'Add a dark mode toggle',
  'Fix the failing build',
  'Write tests for the form',
  'Upgrade to Next.js 16',
  'Add a loading state',
  'Find unused dependencies',
]

const replies: Record<string, string> = {
  'Add a dark mode toggle': 'Added a ModeToggle to the site header. It calls setTheme from next-themes.',
  // …one reply per suggestion
}

const turn = signal<{ prompt: string; reply: string } | null>(null)

const send = (prompt: string): void => {
  turn({ prompt, reply: replies[prompt] ?? 'This demo only knows the suggestions. Pick one.' })
}

html`<div class="mx-auto flex w-full max-w-lg flex-col gap-6 py-6 text-sm">
  ${() => {
    const current = turn()
    return current === null
      ? null
      : html`<div class="flex flex-col gap-4">
          ${Message({
            align: 'end',
            children: MessageContent({ children: Bubble({ align: 'end', variant: 'muted', children: current.prompt }) }),
          })}
          ${Message({ children: MessageContent({ children: html`<p>${current.reply}</p>` }) })}
        </div>`
  }}
  <div class="flex flex-col gap-2">
    ${Suggestions({
      label: 'Suggestions',
      children: html`${suggestions.map((suggestion) => Suggestion({ suggestion, onClick: send }))}`,
    })}
    ${PromptInput({
      onSubmit: ({ text }) => send(text.trim()),
      children: () => html`
        ${PromptInputTextarea({ placeholder: 'Ask the agent to change your code...', label: 'Message' })}
        ${PromptInputFooter({
          children: html`
            ${PromptInputButton({ variant: 'outline', class: 'rounded-full', label: 'Attach files', children: PlusIcon() })}
            ${PromptInputSubmit({ class: 'ml-auto' })}
          `,
        })}
      `,
    })}
  </div>
</div>`
```

## Examples

### A shorter label

`children` replaces the label. The prompt sent is still `suggestion`:

```ts
Suggestion({ suggestion: 'Find the packages nothing imports and remove them', onClick: send, children: 'Clean up dependencies' })
```

### With the AI SDK

The label is the message. Send it as it is:

```ts
Suggestion({ suggestion, onClick: (text) => chat.sendMessage({ text }) })
```

## API

### Suggestions

The row. A `<div role="group">` that scrolls sideways, with its scrollbar hidden.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The `Suggestion`s. |
| `label` | `string` | — | The group's accessible name, e.g. `'Suggestions'`. |
| `class` | `Reactive<string>` | — | Merged into the row's classes. |

### Suggestion

One prompt, as a `Button` that does not shrink.

| Prop | Type | Default | Description |
|---|---|---|---|
| `suggestion` | `string` | — | The prompt. It is the label unless `children` is given. |
| `onClick` | `(suggestion: string) => void` | — | Called with the prompt. |
| `children` | `Slot` | — | Replaces the label. |
| `variant` | `ButtonVariants['variant']` | `'outline'` | The button's variant. |
| `size` | `ButtonVariants['size']` | `'sm'` | The button's size. |
| `disabled` | `Reactive<boolean>` | — | Disables the button. |
| `class` | `Reactive<string>` | — | Merged after `shrink-0`. |

## Accessibility

Each suggestion is a real `<button type="button">`: <kbd>Tab</kbd> reaches it and <kbd>Enter</kbd> or <kbd>Space</kbd> sends it. Give the row a `label`, so a screen reader announces "Suggestions, group" before the first button. The hidden scrollbar does not hide anything from the keyboard: focusing a button scrolls it into view.
