# Badge

A small status or count marker: ten variants, one size, an optional dot, icons sized to the text. The variants are exported as well as the component, for the same reason as [Button](/en/nebula/components/button)'s — a badge is often a link to the thing it counts, and an anchor needs the classes without the element.

```sh
ream nebula:add badge
```

Atom · `atoms/Badge.ts` · no dependencies

## Usage

<Demo name="badge" />

```ts
import { html } from '@c9up/aurora'
import { Badge } from '@c9up/nebula'

html`<div class="flex w-full flex-wrap justify-center gap-2">
  ${Badge({ children: 'Badge' })}
  ${Badge({ variant: 'secondary', children: 'Secondary' })}
  ${Badge({ variant: 'destructive', children: 'Destructive' })}
  ${Badge({ variant: 'outline', children: 'Outline' })}
</div>`
```

## Examples

### Variants

```ts
Badge({ children: 'Active' })                             // default
Badge({ variant: 'secondary', children: 'Draft' })
Badge({ variant: 'destructive', children: 'Overdue' })
Badge({ variant: 'outline', children: 'v2.4' })
Badge({ variant: 'ghost', children: 'Archived' })
Badge({ variant: 'link', children: 'Changelog' })
```

### State tones

`success`, `warning`, `info` and `neutral` say a state; `destructive` stays the tone of a failure. With `dot`, a mark is drawn before the text, with a shape of its own for each tone.

<Demo name="badge-tones" />

```ts
Badge({ variant: 'success', dot: true, children: 'Deployed' })
Badge({ variant: 'warning', dot: true, children: 'Expiring soon' })
Badge({ variant: 'info', dot: true, children: 'In review' })
Badge({ variant: 'neutral', dot: true, children: 'Archived' })
Badge({ variant: 'destructive', dot: true, children: 'Failed' })
```

`dot` can follow a signal, like `variant`. Always write the state in the text: a badge with a dot and no words is not a supported use.

### With an icon

An SVG inside the badge is sized to 12 px and does not catch the pointer. An icon given `placement: 'inline-start'` or `'inline-end'` tightens the padding on its side.

```ts
import { html } from '@c9up/aurora'
import { Badge, CheckIcon } from '@c9up/nebula'

Badge({ variant: 'secondary', children: html`${CheckIcon({ placement: 'inline-start' })} Verified` })
```

### A count that follows a signal

`children` takes an accessor, and so does `variant`:

```ts
Badge({
  variant: () => (unread() > 0 ? 'default' : 'outline'),
  children: () => `${unread()} unread`,
})
```

### A badge that is a link

There is no `asChild`. Put the variants on the anchor yourself — the hover colour is written for an `<a>` and only applies to one:

```ts
import { html } from '@c9up/aurora'
import { badgeVariants } from '@c9up/nebula'

html`<a href="/inbox" class="${badgeVariants({ variant: 'secondary' })}">3 unread</a>`
```

## API

### Badge

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | Text, an icon, or both. |
| `variant` | `Reactive<'default' \| 'secondary' \| 'destructive' \| 'outline' \| 'ghost' \| 'link' \| 'success' \| 'warning' \| 'info' \| 'neutral'>` | `'default'` | The look. |
| `dot` | `Reactive<boolean>` | `false` | A mark before the text, shaped by the variant. |
| `class` | `Reactive<string>` | — | Merged last, so a conflicting utility wins. |

The badge carries `data-variant`, and the mark `data-slot="badge-dot"`.

### badgeVariants

`badgeVariants({ variant?, class? }): string` — the class list a `Badge` would carry, for an element that should look like one without being one. `BadgeVariants` is that argument without `class`: `{ variant? }`.

## Accessibility

The dot is hidden from screen readers. Its shape tells the tones apart without colour:

| Variant | Shape of the dot |
|---|---|
| `success` | Disc |
| `warning` | Diamond |
| `info` | Ring |
| `neutral` | Dash |
| `destructive` | Square |
| Others | Disc |

The shape does not replace the words: the state still goes in the text.

A `<span>` with no role: it is read as the text it holds, where it stands. A colour says nothing to a screen reader, so the words carry the meaning — `"Overdue"`, not a red dot. A count is clearer with its noun (`"3 unread"`, not `"3"`). On an anchor made with `badgeVariants`, the focus ring is drawn on `:focus-visible`, and `aria-invalid` draws it in the destructive colour.
