# ToggleGroup

A row of toggles acting as one control: text alignment, a set of filters, a view switcher.

`type` decides the behaviour and the semantics together, because they have to move together. `'single'` is a radio group — one value, `role="radio"` on each button, and picking one clears the rest. `'multiple'` is a set of independent toggle buttons, each with `aria-pressed`. Getting that pairing wrong is the usual bug with this control: a single-select group announcing each option as "pressed" tells a screen-reader user they can turn several on at once.

The items are drawn with [Toggle](/en/nebula/components/toggle)'s own `toggleVariants`, so a grouped toggle and a standalone one cannot drift apart. Only the corners are overridden, to weld the row into one shape.

```sh
ream nebula:add toggle-group
```

Molecule · `molecules/ToggleGroup.ts` · [toggle](/en/nebula/components/toggle)

## Usage

<Demo name="toggle-group" />

```ts
import { html } from '@c9up/aurora'
import { BoldIcon, ItalicIcon, ToggleGroup, ToggleGroupItem, UnderlineIcon } from '@c9up/nebula'

ToggleGroup({
  variant: 'outline',
  type: 'multiple',
  children: () => html`
    ${ToggleGroupItem({ value: 'bold', ariaLabel: 'Toggle bold', children: BoldIcon() })}
    ${ToggleGroupItem({ value: 'italic', ariaLabel: 'Toggle italic', children: ItalicIcon() })}
    ${ToggleGroupItem({ value: 'underline', ariaLabel: 'Toggle underline', children: UnderlineIcon() })}
  `,
})
```

The items go in `() =>`: they read the selection from the group's context — see [composition](/en/nebula/composition). `onValueChange` always receives an array, in both modes; in `'single'` mode it holds at most one value.

## Examples

### Several on at once

```ts
ToggleGroup({
  type: 'multiple',
  defaultValue: ['bold'],
  children: () => html`
    ${ToggleGroupItem({ value: 'bold', ariaLabel: 'Bold', children: 'B' })}
    ${ToggleGroupItem({ value: 'italic', ariaLabel: 'Italic', children: 'I' })}
    ${ToggleGroupItem({ value: 'underline', ariaLabel: 'Underline', children: 'U' })}
  `,
})
```

A single letter or an icon is not a name: `ariaLabel` gives the item one.

### From data, spaced apart

```ts
ToggleGroup({
  type: 'multiple',
  variant: 'outline',
  spacing: 'default',
  onValueChange: (value) => filterBy(value),
  children: () =>
    html`${() => statuses().map((status) => ToggleGroupItem({ value: status.id, children: status.name }))}`,
})
```

`statuses` is a signal, so the items are built in an accessor inside the thunk, which runs only once — see [composition](/en/nebula/composition). `spacing` is the gap between the items, in spacing units: `2` by default, each item rounded on its own. `0` joins them into one bar with only the outer corners rounded. `'default'` and `'0'` still work and mean `2` and `0`.

### Outline, with an icon

```ts
import { html } from '@c9up/aurora'
import { CheckIcon, ToggleGroup, ToggleGroupItem } from '@c9up/nebula'

ToggleGroup({
  type: 'single',
  variant: 'outline',
  size: 'sm',
  children: () => html`
    ${ToggleGroupItem({ value: 'all', children: 'All' })}
    ${ToggleGroupItem({ value: 'done', children: html`${CheckIcon()} Done` })}
  `,
})
```

`variant` and `size` set on the group win over the same props on an item.

### Disabled

```ts
import { html, signal } from '@c9up/aurora'
import { ToggleGroup, ToggleGroupItem } from '@c9up/nebula'

const saving = signal(false)

ToggleGroup({
  type: 'single',
  disabled: saving,
  children: () => html`
    ${ToggleGroupItem({ value: 'draft', children: 'Draft' })}
    ${ToggleGroupItem({ value: 'published', children: 'Published' })}
    ${ToggleGroupItem({ value: 'archived', disabled: true, children: 'Archived' })}
  `,
})
```

The group's `disabled` follows its accessor and disables every item; an item's own `disabled` disables just that one.

### Clearing the choice

In `'single'` mode, clicking the item that is on turns it off and leaves the group empty — `onValueChange` receives `[]`. That is the difference with a [RadioGroup](/en/nebula/components/radio-group), which always keeps one; handle the empty case: `value[0]` is then `undefined`.

## API

### ToggleGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `type` | `'single' \| 'multiple'` | `'single'` | One value or several — and the matching roles. Read once, at setup. |
| `defaultValue` | `string \| readonly string[]` | — | On at first render. Nothing is on without it. |
| `variant` | `Reactive<'default' \| 'outline'>` | — | The items' look, over their own. The items follow it when it changes. |
| `size` | `Reactive<'default' \| 'sm' \| 'lg'>` | — | The items' size, over their own. The items follow it when it changes. |
| `spacing` | `0 … 8 \| 'default' \| '0'` | `2` | The gap between the items, in spacing units. `0` joins them into one bar. `'default'` is `2`, `'0'` is `0`. Read once, at setup. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | A row, or a column of full-width items. Written to `data-orientation`. Read once, at setup. |
| `value` | `Reactive<string \| readonly string[] \| undefined>` | — | The items that are on, controlled. Wins over the group's own state while it reads as defined. |
| `disabled` | `Reactive<boolean>` | `false` | Disables every item. |
| `onValueChange` | `(value: readonly string[]) => void` | — | The values that are on, after each click, controlled or not. |
| `label` | `Reactive<string>` | — | The group's accessible name, such as `'Text alignment'`. Written to `aria-label`. |
| `class` | `Reactive<string>` | — | Merged into the group's classes. |
| `children` | `Parts` | — | The `ToggleGroupItem`s, built in `() =>`. |

### ToggleGroupItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | What the item contributes to the group's value. |
| `children` | `Slot` | — | The content: text, an icon, or both. |
| `ariaLabel` | `string` | — | Sets `aria-label`. Required when the content is an icon alone. |
| `disabled` | `boolean` | `false` | Disables this item. |
| `variant` | `'default' \| 'outline'` | `'default'` | Used when the group sets none. |
| `size` | `'default' \| 'sm' \| 'lg'` | `'default'` | Used when the group sets none. |
| `class` | `Reactive<string>` | — | Merged last into the item's classes. |

## Accessibility

`type: 'single'` renders `role="radiogroup"` with `role="radio"` and `aria-checked` on each item; `type: 'multiple'` renders `role="toolbar"`, as Radix's, with `aria-pressed` on each item and no role. `data-state="on"` or `"off"` is set on every item for styling, and the focused item is raised above its neighbours so its ring is not hidden under them.

`label` names the group: a screen reader announces it before the items. Without it the group has no name. You can also put it in a `FieldSet` with a `FieldLegend` (see [Field](/en/nebula/components/field)): the `<fieldset>` is announced with its legend before the items.

As Radix's, the group is one tab stop, and the arrows move between its items:

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Enters the group on the item last focused — else the first one on, else the first — then leaves it. |
| <kbd>ArrowRight</kbd> / <kbd>ArrowLeft</kbd> | Next or previous item, wrapping at the ends, mirrored in right-to-left text. <kbd>ArrowDown</kbd> / <kbd>ArrowUp</kbd> with `orientation: 'vertical'`. |
| <kbd>Home</kbd> / <kbd>End</kbd> | First or last item. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Turns the focused item on or off (the native button's click). |
