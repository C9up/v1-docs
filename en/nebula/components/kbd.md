# Kbd

A keyboard key, rendered inline, drawn as a small key cap. It is an atom of its own because shortcut hints turn up everywhere — tooltips, empty states, help text. Inside a [Command](/en/nebula/components/command) or a menu, the right-aligned hint at the end of an item is that component's own `…Shortcut` part; `Kbd` is for the rest.

```sh
ream nebula:add kbd
```

Atom · `atoms/Kbd.ts` · no dependencies

## Usage

<Demo name="kbd" />

```ts
import { html } from '@c9up/aurora'
import { Kbd, KbdGroup } from '@c9up/nebula'

html`<div class="flex flex-col items-center gap-4">
  ${KbdGroup({
    children: html`${Kbd({ children: '⌘' })}${Kbd({ children: '⇧' })}${Kbd({ children: '⌥' })}${Kbd({ children: '⌃' })}`,
  })}
  ${KbdGroup({ children: html`${Kbd({ children: 'Ctrl' })}<span>+</span>${Kbd({ children: 'B' })}` })}
</div>`
```

## Examples

### A combination

One `Kbd` per key, so each reads as its own cap:

```ts
import { html } from '@c9up/aurora'
import { Kbd } from '@c9up/nebula'

html`Press ${Kbd({ children: '⌘' })} ${Kbd({ children: 'K' })} to search.`
```

### In a tooltip

The trigger wraps a real control, so a keyboard user reaches the hint too. Inside a `TooltipContent`, the key takes the tooltip's colours:

```ts
import { html } from '@c9up/aurora'
import { Button, Kbd, Tooltip, TooltipContent, TooltipTrigger } from '@c9up/nebula'

Tooltip({
  children: () => html`
    ${TooltipTrigger({ children: Button({ children: 'Save' }) })}
    ${TooltipContent({ children: html`Save ${Kbd({ children: 'Ctrl' })} ${Kbd({ children: 'S' })}` })}
  `,
})
```

### With an icon

An icon inside a key is sized to 12 px, unless it carries its own `size-*` class:

```ts
import { ArrowRightIcon, Kbd } from '@c9up/nebula'

Kbd({ children: ArrowRightIcon() })
```

## API

### Kbd

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The key's name or symbol. |
| `class` | `Reactive<string>` | — | Merged into the key's classes. |

### KbdGroup

Wraps the keys of one shortcut, such as `Ctrl` `K`, and spaces them evenly.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The `Kbd` keys of the shortcut. |
| `class` | `Reactive<string>` | — | Merged into the group's classes. |

## Accessibility

A native `<kbd>`, read as the text it holds. `KbdGroup` is a `<kbd>` too: keys nested in a `<kbd>` mark one combination. A symbol such as `⌘` is read by its name, if at all, and differently from one screen reader to the next; where the shortcut matters, the sentence around it can name the key in words. The key does not catch the pointer and cannot be selected, so a click or a drag on it goes to what lies beneath.
