# Direction

Sets the reading direction of a part of the page, and tells a script which way that part reads. nebula's components already follow the direction the page gives them: `<html dir="rtl">`, a `dir` attribute on one panel, a stylesheet setting `direction`. Tabs, Toolbar and Accordion turn their left and right arrows around, and floating surfaces open on the mirrored side. `DirectionProvider` is the way to say it from a component tree.

```sh
ream nebula:add direction
```

Atom · `atoms/Direction.ts` · no dependencies

## Usage

```ts
import { DirectionProvider } from '@c9up/nebula'

DirectionProvider({ direction: 'rtl', children: page })
```

It writes `dir="rtl"` on a wrapper that adds no box (`display: contents`). The page then reads right to left from there down, for nebula's components and for the browser's own controls alike.

## Examples

### Following the language

`direction` takes a signal, so a language switcher turns the page around without a reload:

```ts
import { signal } from '@c9up/aurora'
import { DirectionProvider } from '@c9up/nebula'

const direction = signal<'ltr' | 'rtl'>('ltr')

DirectionProvider({ direction, children: page })

direction('rtl')
```

For the whole document, set `dir` on `<html>` instead: nothing needs wrapping.

### Reading the direction

```ts
import { useDirection } from '@c9up/nebula'

useDirection()        // the document's: 'ltr' or 'rtl'
useDirection(element) // the direction that element is laid out in
```

It reads the computed `direction`, so it answers the same whether the direction came from a provider, an attribute or a stylesheet. On the server, where nothing is laid out, it answers `'ltr'`.

## How it differs from shadcn's

shadcn re-exports Radix's or Base UI's provider, which carries the direction in a React context. A context would be a second answer next to the page's own `dir`, and the two can disagree. nebula's provider writes the attribute instead, so the provider, the browser's mirroring and nebula's arrow keys all read one answer. For the same reason, `useDirection` takes the element to ask about rather than reading a context.

## API

### DirectionProvider

| Prop | Type | Default | Description |
|---|---|---|---|
| `direction` | `Reactive<'ltr' \| 'rtl'>` | `'ltr'` | The direction of everything inside. A signal follows a language switcher. |
| `dir` | `Reactive<'ltr' \| 'rtl'>` | — | Radix's name for `direction`. `direction` wins when both are given. |
| `children` | `Slot` | — | The part of the page that reads in that direction. |

### useDirection

`useDirection(element?: Element | null): 'ltr' | 'rtl'`. The direction `element` is laid out in, or the document's without an argument.

## Accessibility

`dir` is what a screen reader and the browser use to order and mirror text, so the attribute, not a class, carries the direction. Set `lang` alongside it for the language itself: direction does not say which language is spoken.
