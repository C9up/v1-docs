# Select

One option from a list, in a listbox the library draws itself. This is the one place nebula gives up a native control: the popup of a `<select>` is drawn by the operating system, its font, colours and checkmarks cannot be styled, and its options hold nothing but text. When plain text is all the options need, [NativeSelect](/en/nebula/components/native-select) is the better choice.

Everything a native select did for free is put back by hand: `role="combobox"` on the trigger and `role="listbox"` on the panel, type-ahead, the arrows, <kbd>Home</kbd>/<kbd>End</kbd>, <kbd>Enter</kbd> and <kbd>Escape</kbd>, and a hidden input so the choice still posts with a plain HTML form. Focus stays on the trigger while the list is open; only `aria-activedescendant` moves, which lets a screen reader announce each option without the focus ring jumping.

The items register themselves as they are built — their label, whether they are disabled — and which options exist, in which order, is read from the list as it is mounted. Closed, the list stays mounted outside the document, so the trigger can show the chosen option's label before the panel has ever opened, and the keyboard finds the options the moment it opens it.

```sh
ream nebula:add select
```

Organism · `organisms/Select.ts` · `primitives/virtualList.ts`

## Usage

<Demo name="select" :min-height="260" />

```ts
import { html } from '@c9up/aurora'
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue,
} from '@c9up/nebula'

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'blueberry', label: 'Blueberry' },
  { value: 'grapes', label: 'Grapes' },
  { value: 'pineapple', label: 'Pineapple' },
]

Select({
  children: () => html`
    ${SelectTrigger({
      class: 'w-full max-w-48',
      label: 'Fruit',
      children: SelectValue({ placeholder: 'Select a fruit' }),
    })}
    ${SelectContent({
      children: () => SelectGroup({ children: html`
        ${SelectLabel({ children: 'Fruits' })}
        ${fruits.map((fruit) => SelectItem({ value: fruit.value, children: fruit.label }))}
      ` }),
    })}
  `,
})
```

`Select` and `SelectContent` take their parts in a thunk — their `children` are typed `Parts`, see [composition](/en/nebula/composition). The other parts take plain values.

## Examples

### Groups, labels and separators

```ts
import { html } from '@c9up/aurora'
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue,
} from '@c9up/nebula'

Select({
  name: 'timezone',
  children: () => html`
    ${SelectTrigger({ label: 'Time zone', class: 'w-[220px]', children: SelectValue({ placeholder: 'Select a time zone' }) })}
    ${SelectContent({
      children: () => html`
        ${SelectGroup({
          children: html`
            ${SelectLabel({ children: 'Europe' })}
            ${SelectItem({ value: 'Europe/Zurich', children: 'Zurich' })}
            ${SelectItem({ value: 'Europe/Paris', children: 'Paris' })}
          `,
        })}
        ${SelectSeparator({})}
        ${SelectGroup({
          children: html`
            ${SelectLabel({ children: 'America' })}
            ${SelectItem({ value: 'America/New_York', children: 'New York' })}
          `,
        })}
      `,
    })}
  `,
})
```

### Controlled

`value` with `onValueChange` puts the choice in your signal. Without `value`, the select holds the choice itself, starting from `defaultValue`:

```ts
import { html, signal } from '@c9up/aurora'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@c9up/nebula'

const status = signal<string | undefined>('open')

Select({
  value: status,
  onValueChange: (value) => status(value),
  children: () => html`
    ${SelectTrigger({ label: 'Status', size: 'sm', children: SelectValue({}) })}
    ${SelectContent({
      children: () => html`
        ${SelectItem({ value: 'open', children: 'Open' })}
        ${SelectItem({ value: 'closed', children: 'Closed' })}
      `,
    })}
  `,
})
```

While `value` reads `undefined`, the select falls back to its own state, so a value that arrives after an async load takes over when it lands.

### Options that follow a signal

Build the items in an accessor inside the thunk. An option added to the signal shows up in the list, a removed one leaves the list and the keyboard, and the trigger keeps showing the chosen option's current name:

```ts
import { html, signal } from '@c9up/aurora'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@c9up/nebula'

const roles = signal<readonly { id: string; name: string }[]>([{ id: 'reader', name: 'Reader' }])

Select({
  name: 'role',
  defaultValue: 'owner',
  children: () => html`
    ${SelectTrigger({ label: 'Role', children: SelectValue({ placeholder: 'Pick a role' }) })}
    ${SelectContent({
      children: () => html`
        ${SelectItem({ value: 'owner', children: 'Owner' })}
        ${() => roles().map((role) => SelectItem({ value: role.id, children: role.name }))}
      `,
    })}
  `,
})
```

When the signal drops the chosen option, the value is kept — it is yours to change — but the trigger shows the placeholder until an option of that value comes back.

### Options with markup

An item can hold an icon, a swatch, two lines. Type-ahead matches the children when they are a plain string; built from markup, an item says what it is called with `textValue`. Inside a `SelectContent`:

```ts
import { html } from '@c9up/aurora'
import { SelectItem } from '@c9up/nebula'

SelectItem({
  value: 'red',
  textValue: 'Red',
  children: html`<span class="size-3 rounded-full bg-red-500"></span>Red`,
})
```

The trigger shows the chosen option's `textValue`, not its markup. Without `textValue`, such an item is matched and shown by its `value`.

### Disabled

```ts
import { html } from '@c9up/aurora'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@c9up/nebula'

Select({
  disabled: () => !canEdit(),
  children: () => html`
    ${SelectTrigger({ label: 'Plan', children: SelectValue({}) })}
    ${SelectContent({
      children: () => html`
        ${SelectItem({ value: 'free', children: 'Free' })}
        ${SelectItem({ value: 'team', children: 'Team' })}
        ${SelectItem({ value: 'enterprise', children: 'Enterprise', disabled: true })}
      `,
    })}
  `,
})
```

A disabled item is skipped by the arrows and by type-ahead, and ignores clicks.

### A long list

The panel is as wide as the trigger at least. Laid over the trigger, it stays 10 px inside the window; opened with `position: 'popper'`, it is no taller than the space left beside the trigger. Either way a long list scrolls. `SelectScrollUpButton` and `SelectScrollDownButton` add arrows that scroll while the pointer rests on them — an affordance on top of the panel's own scrolling, which is why they need no keyboard equivalent. Inside a `Select`:

```ts
import { html } from '@c9up/aurora'
import { SelectContent, SelectItem, SelectScrollDownButton, SelectScrollUpButton } from '@c9up/nebula'

SelectContent({
  position: 'popper',
  side: 'bottom',
  align: 'start',
  children: () => html`
    ${SelectScrollUpButton({})}
    ${countries.map((country) => SelectItem({ value: country.code, children: country.name }))}
    ${SelectScrollDownButton({})}
  `,
})
```

When the panel opens, the chosen option is scrolled into view.

Every `SelectItem` is built, as it registers with the select by being built: a list of a few hundred costs a few hundred options, each time the panel opens. Past a hundred or so, give the options as data to `SelectItems`, which builds only the ones in view — there is no threshold to cross: a short list is all built, since it all fits, and five thousand options cost the same few dozen.

<Demo name="select-items" :min-height="300" />

```ts
import { html } from '@c9up/aurora'
import { Select, SelectContent, SelectItems, SelectTrigger, SelectValue } from '@c9up/nebula'

const zones = Intl.supportedValuesOf('timeZone').map((id) => ({
  id,
  city: (id.split('/').at(-1) ?? id).replaceAll('_', ' '),
  region: id.split('/')[0],
}))

Select({
  name: 'zone',
  defaultValue: 'Europe/Zurich',
  children: () => html`
    ${SelectTrigger({ label: 'Time zone', children: SelectValue({ placeholder: 'Pick a time zone' }) })}
    ${SelectContent({ children: () =>
      SelectItems({
        items: zones,
        value: (zone) => zone.id,
        textValue: (zone) => zone.city,
        group: (zone) => zone.region,
      }) })}
  `,
})
```

The select still walks, seeks and picks every option, built or not, and the trigger shows the chosen one's label before the panel ever opened. The arrows, <kbd>Home</kbd>, <kbd>End</kbd> and type-ahead scroll the list to the option they reach, which builds it. The panel opens on the chosen option: laid on the trigger, or scrolled to with `position: 'popper'`. `group` gives each option a label, shared by the options that follow one another under it. A label stays at the top of the list while its options scroll under it, and the next one pushes it out. Each option is measured once built, so an option on two lines takes its height.

`SelectItems` can follow `SelectItem`s in the same `SelectContent`: the keyboard walks from one to the other, in the order they are written.

### In a form

The select keeps a hidden input carrying the chosen value; with a `name`, it is posted like any field. In a [Field](/en/nebula/components/field), give the trigger the field's ids — see [naming a Select](/en/nebula/components/field#naming-a-select).

## API

### Select

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | — | The name the hidden input posts the value under. |
| `value` | `Reactive<string \| undefined>` | — | The chosen value. While it reads `undefined`, the select's own state is used. |
| `defaultValue` | `string` | — | The value chosen at first when `value` is absent. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the trigger and its keyboard. |
| `invalid` | `Reactive<boolean>` | — | Sets `aria-invalid="true"` on the trigger. |
| `required` | `boolean` | `false` | Sets `aria-required="true"` on the trigger. |
| `onValueChange` | `(value: string) => void` | — | An option was chosen. |
| `class` | `Reactive<string>` | — | Merged into the wrapper's classes. The wrapper is `display: contents`, as Radix renders no box around the trigger: a `w-full` trigger fills the select's parent. |
| `children` | `Parts` | — | The trigger and the content, in a thunk. |

### SelectTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | What the closed select shows — usually a `SelectValue`. |
| `size` | `'default' \| 'sm'` | `'default'` | 32 or 28 px high. |
| `id` | `string` | a minted id | The trigger's `id` — what a `FieldLabel` or `<label for>` points at. |
| `label` | `Reactive<string \| undefined>` | — | Sets `aria-label`, for a select no `<label>` names. |
| `labelledBy` | `Reactive<string \| undefined>` | — | Sets `aria-labelledby`: the id(s) of the element(s) that name it, such as a heading. |
| `describedBy` | `Reactive<string \| undefined>` | — | Sets `aria-describedby`. |
| `class` | `Reactive<string>` | — | Merged last, so a conflicting utility wins. |

### SelectValue

| Prop | Type | Default | Description |
|---|---|---|---|
| `placeholder` | `string` | `'Select…'` | Shown while no option is chosen. |
| `class` | `Reactive<string>` | — | Merged into the value's classes. |

### SelectContent

Renders nothing where it is written: the select moves it into a portal when it opens.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The items, groups and separators, in a thunk. |
| `position` | `'item-aligned' \| 'popper'` | `'item-aligned'` | `'item-aligned'` opens the list over the trigger, with the chosen option (or the first one) lying exactly on it, like a native menu. `'popper'` opens it beside the trigger, like a popover; `side`, `align` and `sideOffset` apply only then. |
| `side` | `Side` | `'bottom'` | With `'popper'`: which side of the trigger the panel opens on: `'top'`, `'right'`, `'bottom'` or `'left'`. |
| `align` | `Align` | `'center'` | With `'popper'`: how the panel lines up along that side: `'start'`, `'center'` or `'end'`. |
| `sideOffset` | `number` | `4` | With `'popper'`: the gap to the trigger, in pixels. |
| `class` | `Reactive<string>` | — | Merged into the panel's classes, read each time it opens. |

### SelectItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Required. What choosing this option sets. |
| `children` | `Slot` | — | The option's content. |
| `textValue` | `string` | the children when a string, else `value` | What type-ahead and the trigger's label use. |
| `disabled` | `boolean` | `false` | Skipped by the keyboard, ignores clicks. |
| `class` | `Reactive<string>` | — | Merged into the option's classes. |

### SelectItems

A long list of options, given as data, inside `SelectContent`; only those in view are built. Generic: `SelectItems<T>`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | Required. The options. An accessor or a signal to follow a list that changes. |
| `value` | `(item: T) => string` | — | Required. The option's value, unique in the select: what is chosen and posted. |
| `textValue` | `(item: T) => string` | the value | What type-ahead matches, the trigger shows once chosen and, without `render`, the option shows. |
| `disabled` | `(item: T) => boolean` | — | As `SelectItem`'s `disabled`. |
| `group` | `(item: T) => string \| undefined` | — | The label the option sits under. |
| `render` | `(item: T) => Slot` | its `textValue` | The option's content. |
| `itemHeight` | `number` | `28` | An option's height before it is measured, in pixels. |
| `class` | `Reactive<string>` | — | Merged into the classes of the block that holds the options. |

### SelectGroup, SelectLabel

`SelectGroup` is a `role="group"` box around related items; `SelectLabel` is the small heading inside it. Both take `children: Slot` and `class: Reactive<string>`.

### SelectSeparator, SelectScrollUpButton, SelectScrollDownButton

A rule between groups, and the two scroll arrows. Each takes only `class: Reactive<string>`.

### selectTriggerClasses, selectContentClasses

`selectTriggerClasses: string` and `selectContentClasses: string` — the trigger's and the panel's class lists, for a control that should look like a select.

## Accessibility

The trigger is a `<button role="combobox">` with `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` naming the list while it is open, and `aria-activedescendant` naming the highlighted option. Its name comes from the `<label>` pointing at its `id`, from `label` or from `labelledBy`. The panel is `role="listbox"`, labelled by the trigger; each item is `role="option"`, with `aria-selected="true"` on the chosen one and `"false"` on the others. Focus never enters the panel. After a choice it is put back on the trigger.

| Key | Action |
|---|---|
| <kbd>ArrowDown</kbd>, <kbd>Enter</kbd>, <kbd>Space</kbd> | On the closed trigger: open, highlighting the chosen option or else the first enabled one. |
| <kbd>ArrowDown</kbd> / <kbd>ArrowUp</kbd> | Open list: highlight the next / previous enabled option, and scroll the list to it. Stops at either end. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Open list: highlight the first / last enabled option. |
| <kbd>Enter</kbd>, <kbd>Space</kbd> | Open list: choose the highlighted option and close. |
| A character | Open list: type-ahead, highlighting the next enabled option whose text starts with the letters typed. A space typed mid-search is part of the search, as in Radix. A one-second pause starts a new search. |
| <kbd>Escape</kbd> | Open list: close without choosing. |

A press outside the panel and the trigger also closes it.

The options of `SelectItems` carry `aria-setsize`, the number of its options, and `aria-posinset`, their place among them: a screen reader announces "12 of 400" although a few dozen exist. Its labels are text, `role="presentation"`.

One text is built in: `SelectValue` shows `'Select…'` until `placeholder` replaces it. The trigger has no name of its own — give it `label`, or an `id` a `FieldLabel` points at; see [languages](/en/nebula/languages).
