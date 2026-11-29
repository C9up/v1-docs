# ModelSelector

A menu that picks the model the agent runs. The trigger shows the current model, the menu groups the models by provider, and picking one checks it and closes the menu. The same parts pick anything of that shape: the demo's second menu picks how hard the agent thinks.

It is a [DropdownMenu](/en/nebula/components/dropdown-menu) with radio rows, and its trigger is styled as an [InputGroup](/en/nebula/components/input-group) button, so it sits in the bottom row of a [PromptInput](/en/nebula/components/prompt-input).

```sh
ream nebula:add model-selector
```

Organism · `organisms/ModelSelector.ts` · [dropdown-menu](/en/nebula/components/dropdown-menu), [input-group](/en/nebula/components/input-group)

## Usage

<Demo name="model-selector" :min-height="360" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorSeparator,
  ModelSelectorTrigger,
  PlusIcon,
  PromptInput,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@c9up/nebula'

const providers = [
  { name: 'OpenAI', models: [{ id: 'gpt-5', name: 'GPT-5' }, { id: 'gpt-5-mini', name: 'GPT-5 mini' }] },
  {
    name: 'Anthropic',
    models: [
      { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5' },
      { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5' },
    ],
  },
]
const models = providers.flatMap((provider) => provider.models)
const efforts = [
  { id: 'low', name: 'Low' },
  { id: 'medium', name: 'Medium' },
  { id: 'high', name: 'High' },
]
const nameOf = (list: { id: string; name: string }[], id: string) => list.find((item) => item.id === id)?.name

const model = signal('gpt-5')
const effort = signal('medium')

html`<div class="mx-auto w-full max-w-lg py-6">${PromptInput({
  onSubmit: ({ text }) => send(text),
  children: () => html`
    ${PromptInputTextarea({ placeholder: 'Ask the agent to change your code...', label: 'Message' })}
    ${PromptInputFooter({
      children: html`
        ${PromptInputButton({ variant: 'outline', class: 'rounded-full', label: 'Attach', children: PlusIcon() })}
        ${ModelSelector({
          children: () => html`
            ${ModelSelectorTrigger({ label: () => `Model: ${nameOf(models, model())}`, class: 'ml-auto', children: () => nameOf(models, model()) })}
            ${ModelSelectorContent({
              children: () =>
                ModelSelectorList({
                  value: model,
                  onValueChange: model,
                  children: () => html`${providers.map(
                    (provider, index) => html`
                      ${index > 0 ? ModelSelectorSeparator({}) : null}
                      ${ModelSelectorGroup({
                        heading: provider.name,
                        children: html`${provider.models.map((item) => ModelSelectorItem({ value: item.id, children: item.name }))}`,
                      })}
                    `,
                  )}`,
                }),
            })}
          `,
        })}
        ${ModelSelector({
          children: () => html`
            ${ModelSelectorTrigger({
              children: () => html`<span class="text-muted-foreground">Effort</span>${nameOf(efforts, effort())}`,
            })}
            ${ModelSelectorContent({
              class: 'w-36',
              children: () =>
                ModelSelectorGroup({
                  heading: 'Effort',
                  children: ModelSelectorList({
                    value: effort,
                    onValueChange: effort,
                    children: () => html`${efforts.map((item) => ModelSelectorItem({ value: item.id, children: item.name }))}`,
                  }),
                }),
            })}
          `,
        })}
        ${PromptInputSubmit({})}
      `,
    })}
  `,
})}</div>`
```

## Examples

### Logos

`ModelSelectorLogo` shows a provider's logo, 12 px, inverted in dark mode. `ModelSelectorName` holds the model's name and cuts it with an ellipsis when it is too long. Serve the logos yourself: the component loads only the `src` you give it.

```ts
ModelSelectorItem({
  value: 'gpt-5',
  children: html`${ModelSelectorLogo({ provider: 'openai', src: '/logos/openai.svg' })}${ModelSelectorName({ children: 'GPT-5' })}`,
})
```

### With the AI SDK

Send the model and the effort with the message, and map them to a model and its provider options on the server:

```ts
chat.sendMessage({ text }, { body: { model: model(), effort: effort() } })
```

## API

### ModelSelector

The menu's state. Renders no element of its own.

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | Controlled state. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | — | Told of every change. |
| `children` | `Parts` | — | The trigger and the content, in a `() =>`. |

### ModelSelectorTrigger

The button that opens the menu, with a chevron after its text.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The current model's name. |
| `label` | `Reactive<string \| undefined>` | — | The button's name (`aria-label`), which replaces its text for a screen reader: write all of it, `` () => `Model: ${name()}` ``. |
| `variant` | `ButtonVariants['variant']` | `'outline'` | The button's variant. |
| `size` | `ButtonVariants['size']` | `'sm'` | `xs`, `sm`, `icon-xs`, `icon-sm` are InputGroup sizes; any other is the Button's own. |
| `hideChevron` | `boolean` | `false` | Hides the chevron. |
| `class` | `Reactive<string>` | — | Merged into the button's classes. |

### ModelSelectorContent

The menu panel.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The list, in a `() =>`. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Alignment along the trigger. |
| `side` | `Side` | `'bottom'` | Which side of the trigger. Flips when there is no room. |
| `sideOffset` | `number` | `4` | Gap from the trigger, in px. |
| `class` | `Reactive<string>` | — | Merged after `w-48`. |

### ModelSelectorList

The radio group of models.

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Reactive<string \| undefined>` | — | The selected model's id. |
| `onValueChange` | `(value: string) => void` | — | Called with the picked model's id. |
| `children` | `Parts` | — | The groups and items, in a `() =>`. |
| `class` | `Reactive<string>` | — | The group's classes. |

### ModelSelectorGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `heading` | `Slot` | — | The provider's name, as the group's label. |
| `children` | `Slot` | — | The provider's models. |
| `class` | `Reactive<string>` | — | The group's classes. |

### ModelSelectorItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | The model's id. |
| `children` | `Slot` | — | The row's content. |
| `disabled` | `boolean` | `false` | Skipped by the keyboard and the pointer. |
| `class` | `Reactive<string>` | — | The row's classes. |

### ModelSelectorLogo

| Prop | Type | Default | Description |
|---|---|---|---|
| `provider` | `string` | — | The provider's id. The image is named "&lt;provider&gt; logo". |
| `src` | `string` | — | The logo's URL. |
| `class` | `Reactive<string>` | — | Merged after `size-3 dark:invert`. |

`ModelSelectorLogoGroup` overlaps several logos and `ModelSelectorName` truncates a name; both take `children` and `class`. `ModelSelectorSeparator` and `ModelSelectorShortcut` are the DropdownMenu's.

## Accessibility

The trigger is a `<button aria-haspopup="menu">` with `aria-expanded`. The panel is a `menu`, and each model a `menuitemradio` with `aria-checked`. Give the trigger a `label` when its text is the model alone, so a screen reader says what the menu picks: the label is the whole name, so it names the model too ("Model: GPT-5").

| Key | Action |
|---|---|
| <kbd>Enter</kbd>, <kbd>Space</kbd>, <kbd>ArrowDown</kbd> | On the trigger: opens the menu on the first row. |
| <kbd>ArrowDown</kbd>, <kbd>ArrowUp</kbd> | Moves between rows. |
| <kbd>Enter</kbd>, <kbd>Space</kbd> | Picks the row and closes the menu. |
| <kbd>Escape</kbd> | Closes the menu and returns focus to the trigger. |
