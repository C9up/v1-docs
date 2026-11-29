# Item

One row in a list of things: a leading media slot, a title and a description, trailing actions. Settings rows, search results, members of a team and files in an upload list are all this shape, and building each by hand is how one product ends up with four different vertical rhythms.

`ItemContent` is `min-w-0`, so it shrinks to the room left: a long title is cut to one line and a description to two, instead of pushing the actions off the row — the most common bug in a flex row built by hand. Every part but `Item` is a plain styled `<div>`, so they nest as values, with no `() =>`.

```sh
ream nebula:add item
```

Molecule · `molecules/Item.ts` · no dependencies

## Usage

<Demo name="item" />

```ts
import { html } from '@c9up/aurora'
import {
  BadgeCheckIcon,
  Button,
  ChevronRightIcon,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@c9up/nebula'

html`<div class="flex w-full max-w-md flex-col gap-6">
  ${Item({
    variant: 'outline',
    children: html`
      ${ItemContent({
        children: html`
          ${ItemTitle({ children: 'Basic Item' })}
          ${ItemDescription({ children: 'A simple item with title and description.' })}
        `,
      })}
      ${ItemActions({ children: Button({ variant: 'outline', size: 'sm', children: 'Action' }) })}
    `,
  })}
  ${Item({
    variant: 'outline',
    size: 'sm',
    href: '#',
    children: html`
      ${ItemMedia({ children: BadgeCheckIcon({ class: 'size-5' }) })}
      ${ItemContent({ children: ItemTitle({ children: 'Your profile has been verified.' }) })}
      ${ItemActions({ children: ChevronRightIcon({ class: 'size-4' }) })}
    `,
  })}
</div>`
```

## Examples

### Variants and sizes

```ts
Item({ children: 'No border, no background' })              // default
Item({ variant: 'outline', children: 'A border of its own' })
Item({ variant: 'muted', children: 'A tinted background' })
Item({ size: 'sm', children: 'A smaller image, rows closer together' })
Item({ size: 'xs', children: 'Tighter padding, smaller description' })
```

### Media

`ItemMedia` holds an icon, an avatar or a thumbnail, and never shrinks. With `variant: 'icon'`, an icon is sized to 16 px unless it carries its own `size-*` class. Nebula's icons have no size of their own, so an icon in the default variant needs a `size-*` class:

```ts
import { Avatar, AvatarFallback, AvatarImage, ItemMedia, SearchIcon } from '@c9up/nebula'

Item({
  variant: 'outline',
  size: 'sm',
  children: html`
    ${ItemMedia({ variant: 'icon', children: SearchIcon() })}
    ${ItemContent({ children: ItemTitle({ children: 'Saved search: open invoices' }) })}
  `,
})

Item({
  children: html`
    ${ItemMedia({ children: Avatar({ children: () => html`
      ${AvatarImage({ src: user.avatarUrl, alt: user.name })}
      ${AvatarFallback({ children: user.initials })}
    ` }) })}
    ${ItemContent({ children: html`
      ${ItemTitle({ children: user.name })}
      ${ItemDescription({ children: user.email })}
    ` })}
  `,
})
```

The [Avatar](/en/nebula/components/avatar) takes its parts in a thunk because it provides context; the Item parts around it do not.

### A list that follows a signal

`ItemGroup` stacks rows; `ItemSeparator` draws the rule between two of them. Its `children` is an accessor, so the list follows `people`:

```ts
import { ItemGroup, ItemSeparator } from '@c9up/nebula'

ItemGroup({
  children: () => people().map((person, index) => html`
    ${index > 0 ? ItemSeparator() : null}
    ${Item({ children: html`
      ${ItemContent({ children: html`
        ${ItemTitle({ children: person.name })}
        ${ItemDescription({ children: person.role })}
      ` })}
      ${ItemActions({ children: Button({ variant: 'ghost', size: 'sm', children: 'Remove', onClick: () => remove(person.id) }) })}
    ` })}
  `),
})
```

### A row that is a link

Give `href` and the row is rendered as an `<a>`, as shadcn's `asChild` around a link: the variants already carry a hover background and a focus ring for that case:

```ts
import { ChevronRightIcon, Item, ItemActions, ItemContent, ItemTitle } from '@c9up/nebula'

Item({
  variant: 'outline',
  size: 'sm',
  href: '/settings/billing',
  children: html`
    ${ItemContent({ children: ItemTitle({ children: 'Billing' }) })}
    ${ItemActions({ children: ChevronRightIcon({ class: 'size-4' }) })}
  `,
})
```

## API

### Item

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The parts: media, content, actions. |
| `variant` | `Reactive<ItemVariants['variant']>` | `'default'` | `'default'` (transparent), `'outline'` (bordered) or `'muted'` (tinted). |
| `size` | `Reactive<ItemVariants['size']>` | `'default'` | `'default'`, `'sm'` or `'xs'`. `'sm'` keeps the padding and shrinks the image to 32 px; `'xs'` is the tightest and also shrinks the description and the image to 24 px. In an `ItemGroup`, smaller rows sit closer together. Written to `data-size`. |
| `href` | `string` | — | Renders the row as an `<a>` to this address. |
| `id` | `string` | — | The element's `id`. |
| `role` | `string` | — | The row's role, when it is more than a box: `'alert'` for a question that interrupts, `'listitem'` in a `role="list"`. |
| `label` | `Reactive<string \| undefined>` | — | Sets `aria-label`. |
| `labelledBy` | `Reactive<string \| undefined>` | — | Sets `aria-labelledby`: the id of what names the row. |
| `describedBy` | `Reactive<string \| undefined>` | — | Sets `aria-describedby`. |
| `live` | `Reactive<'polite' \| 'assertive' \| 'off' \| undefined>` | — | Sets `aria-live`, for a row whose content changes while it is read. |
| `dataSlot` | `string` | `'item'` | The `data-slot`. A component built on the row renames it. |
| `class` | `Reactive<string>` | — | Merged last, so a conflicting utility wins. |

### ItemGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The rows, stacked in a column. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### ItemMedia

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | An icon, an avatar or an image, at the start of the row. |
| `variant` | `'default' \| 'icon' \| 'image'` | `'default'` | `'icon'` sizes an icon to 16 px; `'image'` crops a picture to a square that follows the item's size. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### ItemContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The title and description. Takes the free width; a second `ItemContent` in the same row keeps its own size. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### ItemTitle

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The row's name, in medium weight, cut to one line; an icon or a badge can sit beside it. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### ItemDescription

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | A muted line under the title, clamped to two lines. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### ItemActions

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | Buttons or an icon, at the end of the row. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### ItemHeader, ItemFooter

Full-width rows above and under the media and content, with their ends pushed apart. Both take `children?: Slot`, `class?: Reactive<string>` and `id?: string`.

### ItemSeparator

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | Leave it empty: the separator is a 1 px rule, and content would spill out of it. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### itemMediaVariants

`itemMediaVariants({ variant?, class? }): string` — the class list an `ItemMedia` carries. `ItemMediaVariants` is the type of its options.

### itemVariants

`itemVariants({ variant?, size?, class? }): string` — the class list an `Item` would carry, for a row that has to be another element, such as a `<button>`. `ItemVariants` is the type of its options.

## Accessibility

An item is a `<div>` with no role, and it handles no key. The focus ring on `:focus-visible` shows only on a row that can take focus — the link form above. `ItemGroup` is not announced as a list and `ItemSeparator` is a drawn line, not a [Separator](/en/nebula/components/separator): for a screen reader to hear "list, 12 items", render the rows inside a `<ul>` with one `<li>` each.
