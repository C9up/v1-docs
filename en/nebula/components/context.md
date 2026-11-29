# Context

How much of the model's context window the conversation has used. A small outline button shows the share used; resting the pointer on it, or focusing it, opens a card with the tokens used out of the window, a [Progress](/en/nebula/components/progress) bar, and one row per kind of token.

It is a [HoverCard](/en/nebula/components/hover-card) around a [Button](/en/nebula/components/button). The counts are reactive: usage grows while a reply streams, and every figure follows it.

```sh
ream nebula:add context
```

Organism · `organisms/Context.ts` · [button](/en/nebula/components/button), [hover-card](/en/nebula/components/hover-card), [progress](/en/nebula/components/progress)

## Usage

<Demo name="context" :min-height="280" />

```ts
import { html } from '@c9up/aurora'
import {
  Context,
  ContextContent,
  ContextContentBody,
  ContextContentHeader,
  ContextInputUsage,
  ContextOutputUsage,
  ContextReasoningUsage,
  ContextTrigger,
} from '@c9up/nebula'

const usage = { inputTokens: 8420, outputTokens: 1260, reasoningTokens: 980 }

html`<div class="flex justify-center py-12">${Context({
  usedTokens: usage.inputTokens + usage.outputTokens + usage.reasoningTokens,
  maxTokens: 128_000,
  usage,
  openDelay: 10,
  closeDelay: 100,
  children: () => html`
    ${ContextTrigger({})}
    ${ContextContent({
      children: html`
        ${ContextContentHeader({})}
        ${ContextContentBody({
          children: html`${ContextInputUsage({})}${ContextOutputUsage({})}${ContextReasoningUsage({})}`,
        })}
      `,
    })}
  `,
})}</div>`
```

## Examples

### The cost

nebula holds no price list. Compute the cost in the app, pass it as `cost`, and `ContextContentFooter` shows it in `currency`. Without a cost the footer renders nothing:

```ts
Context({
  usedTokens: used,
  maxTokens: 128_000,
  cost: 0.04,
  currency: 'EUR',
  children: () => html`
    ${ContextTrigger({})}
    ${ContextContent({ children: html`${ContextContentHeader({})}${ContextContentFooter({})}` })}
  `,
})
```

### Another language

`locale` formats the numbers. The texts are props of the parts; `useContextValue()` gives the figures to a trigger of your own:

```ts
Context({
  usedTokens: used,
  maxTokens: 128_000,
  usage,
  locale: 'fr-FR',
  children: () => {
    const value = useContextValue()
    return html`
      ${ContextTrigger({ children: () => `${value.percent()} du contexte` })}
      ${ContextContent({
        children: html`
          ${ContextContentHeader({ title: 'Contexte', progressLabel: 'Contexte utilisé' })}
          ${ContextContentBody({ children: html`${ContextInputUsage({ label: 'Entrée' })}${ContextOutputUsage({ label: 'Sortie' })}` })}
        `,
      })}
    `
  },
})
```

### With the AI SDK

Read the usage from the metadata of the agent's message. The AI SDK does not send the context window: set `maxTokens` from the model you use.

```ts
const usage = () => lastMessage()?.metadata?.usage
Context({
  usedTokens: () => (usage()?.inputTokens ?? 0) + (usage()?.outputTokens ?? 0),
  maxTokens: 128_000,
  usage,
  children: () => html`…`,
})
```

## API

### Context

The figures and the hover card. Renders no element of its own.

| Prop | Type | Default | Description |
|---|---|---|---|
| `usedTokens` | `Reactive<number>` | — | The tokens the conversation holds now. |
| `maxTokens` | `Reactive<number>` | — | The model's context window. |
| `usage` | `Reactive<ContextUsage \| undefined>` | — | `inputTokens`, `outputTokens`, `reasoningTokens`, `cachedInputTokens`, for the rows. |
| `modelId` | `Reactive<string \| undefined>` | — | The model the counts are for, for parts of your own. |
| `cost` | `Reactive<number \| undefined>` | — | The total cost the app computed. |
| `currency` | `string` | `'USD'` | The cost's currency. |
| `locale` | `string` | `'en-US'` | The locale numbers are formatted in. Fixed by default, so the server and the browser write the same text. |
| `openDelay` | `number` | `0` | Wait before opening, in ms. |
| `closeDelay` | `number` | `0` | Wait before closing, in ms. |
| `open`, `defaultOpen`, `onOpenChange` | | | As [HoverCard](/en/nebula/components/hover-card). |
| `children` | `Parts` | — | The trigger and the content, in a `() =>`. |

### ContextTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | `'8% context'` | Replaces the button's text. |
| `variant` | `ButtonVariants['variant']` | `'outline'` | The button's variant. |
| `size` | `ButtonVariants['size']` | `'sm'` | The button's size. |
| `class` | `Reactive<string>` | — | The button's classes. |

### ContextContent

The card, 256 px wide, its sections stacked. Takes `children`, `side`, `align`, `sideOffset` and `class`, as `HoverCardContent`.

### ContextContentHeader

"Context  10.7K / 128K", then the bar.

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `Slot` | `'Context'` | The title row's text. |
| `progressLabel` | `string` | `'Context used'` | The bar's accessible name. |
| `children` | `Slot` | — | Replaces the title row and the bar. |
| `class` | `Reactive<string>` | — | The header's classes. |

### ContextContentBody

The usage rows, stacked. Takes `children` and `class`.

### ContextInputUsage, ContextOutputUsage, ContextReasoningUsage, ContextCacheUsage

One kind of token each. A kind the usage does not report, or reports as zero, renders nothing.

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Slot` | `'Input'`, `'Output'`, `'Reasoning'`, `'Cache'` | The row's label. |
| `children` | `Slot` | — | Replaces the row. |
| `class` | `Reactive<string>` | — | The row's classes. |

### ContextContentFooter

"Total cost  $0.04", from `Context`'s `cost`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Slot` | `'Total cost'` | The row's label. |
| `children` | `Slot` | — | Replaces the row. |
| `class` | `Reactive<string>` | — | The footer's classes. |

### useContextValue()

Called during a component's setup inside `Context`, it returns the figures: `usedTokens()`, `maxTokens()`, `usage()`, `modelId()`, `cost()`, `ratio()` (0 to 1), `percent()` (`'8%'`), and `formatTokens(n)`, `formatCost(n)` in the context's locale.

## Accessibility

The trigger is a real `<button>`: <kbd>Tab</kbd> reaches it, and focus opens the card the way the pointer does. The card is a `dialog` named by its trigger, and the bar is a `progressbar` named "Context used", with its value as a percentage. <kbd>Escape</kbd> closes the card.
