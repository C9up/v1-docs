# Combobox

An input you type into to filter a list, then pick from it. The field is a text input with a chevron; typing opens a popup under it and keeps only the items that match. A click on the field or the chevron opens it too. The arrows move a highlight through the list, Enter picks the highlighted item, and the field then shows its label. Focus stays in the field the whole time.

It follows Base UI's combobox, which is what shadcn's combobox is built on. Use a [Select](/en/nebula/components/select) when the list is short enough to need no filter, and a [Command](/en/nebula/components/command) for a palette that runs actions rather than keeping a value.

```sh
ream nebula:add combobox
```

Organism · `organisms/Combobox.ts` · [input-group](/en/nebula/components/input-group), [button](/en/nebula/components/button), `primitives/virtualList.ts`

## Usage

<Demo name="combobox" :min-height="340" />

```ts
import { Combobox } from '@c9up/nebula'

const frameworks = ['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro']

Combobox({
  options: frameworks.map((framework) => ({ value: framework, label: framework })),
  label: 'Framework',
  placeholder: 'Select a framework',
  emptyMessage: 'No items found.',
})
```

`options` is a shorthand. It builds the parts below for you: an input, a popup, an empty state and one item per option.

## Examples

### With parts

The same combobox written with its parts. Use them when you need something the shorthand does not draw: icons in the items, a separator, chips.

```ts
import { html } from '@c9up/aurora'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@c9up/nebula'

Combobox({
  children: () => html`
    ${ComboboxInput({ placeholder: 'Select a framework' })}
    ${ComboboxContent({
      children: () => html`
        ${ComboboxEmpty({ children: 'No items found.' })}
        ${ComboboxList({
          children: frameworks.map((framework) => ComboboxItem({ value: framework, children: framework })),
        })}
      `,
    })}
  `,
})
```

`Combobox` and `ComboboxContent` take their children as a function (`() => html…`), so the parts are built where they can reach the combobox.

### Clear button

`showClear` adds a button that clears the choice. It shows only while something is chosen, and it takes the chevron's place:

```ts
Combobox({
  defaultValue: 'Next.js',
  children: () => html`
    ${ComboboxInput({ placeholder: 'Select a framework', showClear: true })}
    ${ComboboxContent({ children: () => html`…` })}
  `,
})
```

With the shorthand, pass `showClear: true` to `Combobox`. Emptying the field by hand also clears a single choice.

### Groups

`ComboboxGroup` holds items under a `ComboboxLabel`. A group whose items all fail the query is hidden with them. `ComboboxSeparator` draws a line between groups:

```ts
ComboboxList({
  children: timezones.map((zone, index) =>
    ComboboxGroup({
      children: () => html`
        ${ComboboxLabel({ children: zone.region })}
        ${zone.items.map((item) => ComboboxItem({ value: item, children: item }))}
        ${index < timezones.length - 1 ? ComboboxSeparator({}) : null}
      `,
    }),
  ),
})
```

With the shorthand, give options a `group`. Consecutive options with the same `group` share one label, in the order given. A group that comes back later gets a second label: merging them would reorder your list.

### Keywords and labels

The filter matches an item's label, ignoring case and accents. `keywords` adds terms the label does not contain. When an item's children are markup, `textValue` is the text the filter matches and the field shows once it is chosen:

```ts
ComboboxItem({ value: 'chf', textValue: 'Swiss franc', keywords: ['CHF'], children: html`<strong>CHF</strong> Swiss franc` })
```

### Several values

`multiple: true` keeps a list of values. `ComboboxChips` is the field: it shows one `ComboboxChip` per value and a `ComboboxChipsInput` to type in. The popup opens under the whole box.

```ts
import { html } from '@c9up/aurora'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from '@c9up/nebula'

Combobox({
  multiple: true,
  autoHighlight: true,
  defaultValue: ['Next.js'],
  children: () => html`
    ${ComboboxChips({
      class: 'w-full max-w-xs',
      children: html`
        ${ComboboxValue({ children: (values) => values.map((value) => ComboboxChip({ value, children: value })) })}
        ${ComboboxChipsInput({})}
      `,
    })}
    ${ComboboxContent({
      children: () => html`
        ${ComboboxEmpty({ children: 'No items found.' })}
        ${ComboboxList({ children: frameworks.map((framework) => ComboboxItem({ value: framework, children: framework })) })}
      `,
    })}
  `,
})
```

A click on an item adds or removes it and leaves the popup open. A pick made from a typed query clears the query and closes the popup. Backspace in an empty field removes the last chip.

### Input inside the popup

A `ComboboxTrigger` can be the control, with the search field inside the popup. The trigger then shows the choice through `ComboboxValue`. Style it like a button with `buttonVariants`:

```ts
import { html } from '@c9up/aurora'
import {
  buttonVariants, Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList,
  ComboboxTrigger, ComboboxValue,
} from '@c9up/nebula'

Combobox({
  children: () => html`
    ${ComboboxTrigger({
      class: buttonVariants({ variant: 'outline', class: 'w-64 justify-between font-normal' }),
      children: ComboboxValue({ placeholder: 'Select country' }),
    })}
    ${ComboboxContent({
      children: () => html`
        ${ComboboxInput({ showTrigger: false, placeholder: 'Search' })}
        ${ComboboxEmpty({ children: 'No items found.' })}
        ${ComboboxList({ children: countries.map((country) => ComboboxItem({ value: country.value, children: country.label })) })}
      `,
    })}
  `,
})
```

Opening it moves the focus into the search field. Choosing or Escape closes it and gives the focus back to the trigger. Tab out of the popup closes it too, and focus goes where Tab sent it. The search starts empty each time.

### Following a signal

Pass `value` to hold the choice yourself. The field shows whatever `value` reads, and `onValueChange` reports each pick, and `undefined` when the choice is cleared:

```ts
import { signal } from '@c9up/aurora'

const timezone = signal<string | undefined>('Europe/Zurich')

Combobox({
  options: zones.map((zone) => ({ value: zone, label: zone.replace('_', ' ') })),
  value: timezone,
  onValueChange: timezone,
})
```

Without `value`, the combobox holds its own choice, starting from `defaultValue`. With `multiple`, `value`, `defaultValue` and `onValueChange` use a list of strings.

### In a form

With a `name`, hidden inputs post the chosen value (one per value with `multiple`). The visible field posts nothing. `invalid` sets `aria-invalid`, which draws the field in the destructive colour, and `disabled` disables it:

```ts
Combobox({
  name: 'country',
  options: countries,
  invalid: () => errors().country !== undefined,
  disabled: submitting,
})
```

Enter with nothing highlighted closes the popup and lets the form submit, as in a plain text field.

Text typed in the field before the page is hydrated stays there and becomes the search. The chosen value is unchanged, so a `value` given by the app still decides the choice; emptying the field of a single choice clears it, as it does afterwards.

### Naming it

Give the combobox a name. Its `id` goes on the input, which a [Label](/en/nebula/components/label)'s `for` or a [Field](/en/nebula/components/field)'s `FieldLabel` then names:

```ts
import { html } from '@c9up/aurora'
import { Combobox, Field, FieldDescription, FieldLabel, fieldIds } from '@c9up/nebula'

const ids = fieldIds()

Field({
  ids,
  children: () => html`
    ${FieldLabel({ children: 'Country' })}
    ${Combobox({ id: ids.control, describedBy: ids.describedBy, options: countries })}
    ${FieldDescription({ children: 'Where to look for keywords.' })}
  `,
})
```

With no label beside it, `label` sets `aria-label`; `labelledBy` points at an element already on the page, such as a heading. With the input inside the popup, these name the trigger instead.

### In another language

Every text the combobox writes has a prop:

```ts
Combobox({
  options: fruits,
  placeholder: 'Choose a fruit',
  emptyMessage: 'No fruit by that name.',
})

ComboboxInput({ triggerLabel: 'Open', clearLabel: 'Clear', showClear: true })
ComboboxChip({ value, removeLabel: 'Remove', children: value })
```

### Groups of a collection

<Demo name="combobox-collection" :min-height="380" />

`ComboboxCollection` maps a list of items to `ComboboxItem`s. Inside a `ComboboxGroup` that has `items`, it uses them; or give it its own `items`. Its `children` is a function of the item and its index, as shadcn's `<ComboboxCollection>{(item) => …}</ComboboxCollection>`. A list that is a signal or a function is followed: the items are rebuilt when it changes.

```ts
ComboboxGroup({
  items: zone.items,
  children: () => html`
    ${ComboboxLabel({ children: zone.value })}
    ${ComboboxCollection<string>({ children: (item) => ComboboxItem({ value: item, children: item }) })}
  `,
})
```

The items are real parts, so filtering, groups, keywords and the keyboard treat them like any other `ComboboxItem`, and they can share a list with a virtualized `ComboboxItems`. A collection builds all its items; for thousands of options, use `ComboboxItems`.

### Anchoring the popup

<Demo name="combobox-anchor" :min-height="340" />

`useComboboxAnchor()` returns an anchor, as shadcn's hook returns the ref of the element the popup hangs from. Give it to `ComboboxChips` (`anchor`) and to `ComboboxContent` (`anchor`): the popup is as wide as that box and opens under it, and it gets `data-chips="true"`. `ComboboxContent`'s `anchor` also takes an element, an element's `id`, or a function that returns one, to hang the popup from a box of your own. For such a box, give it the anchor's `ref` rather than its `id`: it is then found on a page the server rendered too, where the browser may number its ids otherwise.

```ts
const anchor = useComboboxAnchor()

html`<div ref=${anchor.ref} class="w-80">…</div>
${Combobox({
  children: () => html`
    ${ComboboxInput({})}
    ${ComboboxContent({ anchor, children: () => list })}
  `,
})}`
```

### Type-ahead on the trigger

<Demo name="combobox-typeahead" :min-height="340" />

With the input inside the popup, a closed trigger that has focus picks by typing, as a [Select](/en/nebula/components/select) does. A letter picks the first enabled item whose label starts with it; the same letter again goes to the next one, wrapping around; letters typed within a second add up (`ca` goes to *Canada*). The popup does not open. The letters are looked for among every option, those of `ComboboxItems` not built included, in the order written, whatever was last searched in the popup. Modifier keys and IME input are ignored, and <kbd>Space</kbd> only counts in the middle of a search. It works with one value; with `multiple`, or while the popup is open, the keys do nothing.

### Long lists

<Demo name="combobox-items" :min-height="380" />

```ts
import { html } from '@c9up/aurora'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItems, ComboboxList } from '@c9up/nebula'

const zones = Intl.supportedValuesOf('timeZone').map((id) => ({
  id,
  city: (id.split('/').at(-1) ?? id).replaceAll('_', ' '),
  region: id.split('/')[0],
}))

Combobox({
  label: 'Time zone',
  defaultValue: 'Europe/Zurich',
  children: () => html`
    ${ComboboxInput({ placeholder: 'Pick a time zone' })}
    ${ComboboxContent({ children: () => html`
      ${ComboboxEmpty({ children: 'No time zone found.' })}
      ${ComboboxList({ children: () =>
        ComboboxItems({
          items: zones,
          value: (zone) => zone.id,
          textValue: (zone) => zone.city,
          keywords: (zone) => [zone.id, zone.region],
          group: (zone) => zone.region,
        }) })}
    ` })}
  `,
})
```

Items written one by one with `ComboboxItem` are all built, the ones the query hides included: each registers with the combobox as it is built. Past a hundred or so, give the options as data to `ComboboxItems`, which builds only the ones in view — a short list is all built, since it all fits; five thousand options cost the same dozen. `options` does it for you past 100 entries: a hundred or fewer are built as parts, as before.

The combobox still filters, walks and picks every option, built or not, and the field shows the chosen one's label before the popup ever opened. The arrows scroll the list to the option they highlight, which builds it; the popup opens scrolled to the chosen option; each keystroke in the field starts the list again from its top. `group` gives each option a label: options that follow one another under the same label share it, and a label with no match left is dropped. A label stays at the top of the list while its options scroll under it, and the next one pushes it out. Each option is measured once built, so an option on two lines takes its height.

`ComboboxItems` can follow `ComboboxItem`s in the same `ComboboxList`: the arrows walk from one to the other, in the order they are written.

## API

### Combobox

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The parts, in a thunk. Left out, `options` builds them. |
| `options` | `readonly ComboboxOption[]` | — | Shorthand: the items. Past 100, only those in view are built — see [long lists](#long-lists). |
| `multiple` | `boolean` | `false` | Keep a list of values. |
| `value` | `Reactive<string \| undefined>` | — | Controls the choice (`Reactive<readonly string[]>` with `multiple`). |
| `defaultValue` | `string` | — | The starting choice when `value` is absent (`readonly string[]` with `multiple`). |
| `onValueChange` | `(value: string \| undefined) => void` | — | Each pick, and `undefined` when cleared (`(value: readonly string[]) => void` with `multiple`). |
| `name` | `string` | — | Posts the chosen value(s) with the form through hidden inputs. |
| `autoHighlight` | `boolean` | `false` | Highlight the first match while typing. The arrows then wrap from the last item to the first without stopping on the field. |
| `id` | `string` | a minted id | The input's `id` (the trigger's with the input inside the popup). |
| `label` | `Reactive<string \| undefined>` | — | Sets `aria-label` on the input. |
| `labelledBy` | `Reactive<string \| undefined>` | — | Sets `aria-labelledby` on the input. |
| `describedBy` | `Reactive<string \| undefined>` | — | Sets `aria-describedby` on the input. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the field, its buttons and its items. |
| `invalid` | `Reactive<boolean>` | — | Sets `aria-invalid` on the input. |
| `placeholder` | `string` | `'Select…'` | Shorthand: the input's placeholder. |
| `emptyMessage` | `string` | `'No results found.'` | Shorthand: shown when the query matches nothing. |
| `showClear` | `boolean` | `false` | Shorthand: a button that clears the choice. |
| `class` | `Reactive<string>` | — | Shorthand: merged into the input group's classes. With parts, into the wrapper, which is `display: contents`. |
| `contentClass` | `Reactive<string>` | — | Shorthand: merged into the popup's classes. |
| `searchPlaceholder` | `string` | — | Deprecated. The input is the search field now; used when `placeholder` is absent. |

### ComboboxOption

| Field | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Required. What is chosen and posted. |
| `label` | `string` | — | Required. Shown in the list and in the field; the filter matches it. |
| `keywords` | `readonly string[]` | — | Extra terms that match the option. |
| `disabled` | `boolean` | — | Shown dimmed; it cannot be picked and the arrows skip it. |
| `group` | `string` | — | The label it is listed under. |

### ComboboxInput

| Prop | Type | Default | Description |
|---|---|---|---|
| `placeholder` | `Reactive<string \| undefined>` | — | Shown while the field is empty. |
| `showTrigger` | `boolean` | `true` | The chevron that opens the popup. |
| `showClear` | `boolean` | `false` | A clear button, shown while something is chosen. |
| `triggerLabel` | `string` | `'Open'` | The chevron's `aria-label`. |
| `clearLabel` | `string` | `'Clear'` | The clear button's `aria-label`. |
| `id`, `label`, `labelledBy`, `describedBy` | `string`, `Reactive<string \| undefined>` | the root's, outside the popup | Name the input, as on `Combobox`. Inside the popup, the root's naming goes to the trigger instead. |
| `invalid` | `Reactive<boolean>` | the root's | Sets `aria-invalid`. |
| `disabled` | `Reactive<boolean>` | the root's | Disables the input and its buttons. |
| `children` | `Slot` | — | More addons, after the chevron. |
| `class` | `Reactive<string>` | — | Merged into the input group's classes. |

### ComboboxContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The popup's parts, in a thunk. |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | Where it opens. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | How it lines up with the field. |
| `sideOffset` | `number` | `6` | Gap to the field, in pixels. |
| `anchor` | `ComboboxAnchor \| HTMLElement \| string \| (() => HTMLElement \| null)` | the field, chips or trigger | The box the popup hangs from; an anchor from `useComboboxAnchor()`, an element, an `id`, or a function. Sets `data-chips`. |
| `class` | `Reactive<string>` | — | Merged into the popup's classes. |

The popup is as wide as the field (or the chips, or the trigger) and opens under it.

### ComboboxList, ComboboxItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `ComboboxList.children` | `Slot` | — | The items and groups. |
| `ComboboxItem.value` | `string` | — | Required. What is chosen and posted. |
| `ComboboxItem.children` | `Slot` | — | What the item shows. |
| `ComboboxItem.textValue` | `string` | the children, if a string | What the filter matches and the field shows. |
| `ComboboxItem.keywords` | `readonly string[]` | — | Extra terms that match the item. |
| `ComboboxItem.disabled` | `boolean` | — | Shown dimmed; it cannot be picked and the arrows skip it. |

Every part except `ComboboxValue` takes `class`, merged into its classes.

### ComboboxItems

A long list of options, given as data, inside `ComboboxList`; only those in view are built. Generic: `ComboboxItems<T>`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | Required. The options. An accessor or a signal to follow a list that changes. |
| `value` | `(item: T) => string` | — | Required. The option's value, unique in the combobox: what is chosen and posted. |
| `textValue` | `(item: T) => string` | the value | What the filter matches, the field shows once chosen and, without `render`, the option shows. |
| `keywords` | `(item: T) => readonly string[]` | — | Extra terms that match the option. |
| `disabled` | `(item: T) => boolean` | — | As `ComboboxItem`'s `disabled`. |
| `group` | `(item: T) => string \| undefined` | — | The label the option sits under. |
| `render` | `(item: T) => Slot` | its `textValue` | The option's content. |
| `itemHeight` | `number` | `28` | An option's height before it is measured, in pixels. |
| `initialViewport` | `number` | `252` | The list's height assumed before it is measured, in pixels: the most `ComboboxList` grows to. |
| `class` | `Reactive<string>` | — | Merged into the classes of the block that holds the options. |

### ComboboxEmpty, ComboboxGroup, ComboboxLabel, ComboboxSeparator

`ComboboxEmpty` shows its children when the query matches nothing. `ComboboxGroup` takes its children in a thunk (`Parts`) and holds items under a `ComboboxLabel`; the group is named after that label. `ComboboxSeparator` draws a line.

### ComboboxCollection, useComboboxAnchor

| Prop | Type | Default | Description |
|---|---|---|---|
| `ComboboxCollection.items` | `Reactive<readonly T[]>` | the group's `items` | The list to map. |
| `ComboboxCollection.children` | `(item: T, index: number) => Child` | — | Required. Draws one item, usually a `ComboboxItem`. |
| `ComboboxGroup.items` | `Reactive<readonly unknown[]>` | — | The list its `ComboboxCollection` maps. |
| `ComboboxChips.anchor` | `ComboboxAnchor` | — | An anchor from `useComboboxAnchor()`, which the popup then hangs from. |

`useComboboxAnchor(): ComboboxAnchor` — an object with a `ref` to give a box of your own (`ref=${anchor.ref}`), an `element()` and an `id`; call it in the component's setup and pass the result to `ComboboxChips` and `ComboboxContent`.

### ComboboxTrigger, ComboboxValue

| Prop | Type | Default | Description |
|---|---|---|---|
| `ComboboxTrigger.children` | `Slot` | — | Shown before the chevron, usually a `ComboboxValue`. |
| `ComboboxTrigger.id`, `label`, `labelledBy`, `describedBy` | `string`, `Reactive<string \| undefined>` | the root's | Name the trigger. |
| `ComboboxTrigger.disabled` | `Reactive<boolean>` | the root's | Disables the trigger. |
| `ComboboxTrigger.class` | `Reactive<string>` | — | Its look, for example `buttonVariants({ variant: 'outline' })`. |
| `ComboboxValue.placeholder` | `string` | — | Shown while nothing is chosen. |
| `ComboboxValue.children` | `(selected: readonly string[]) => Child` | — | Draws the chosen values, for example as chips. Without it, the labels are shown, separated by commas. |

### ComboboxChips, ComboboxChip, ComboboxChipsInput

| Prop | Type | Default | Description |
|---|---|---|---|
| `ComboboxChips.children` | `Slot` | — | The chips and the `ComboboxChipsInput`. |
| `ComboboxChip.value` | `string` | — | Required. The value the chip stands for. |
| `ComboboxChip.children` | `Slot` | — | What the chip shows. |
| `ComboboxChip.showRemove` | `boolean` | `true` | The button that removes it. |
| `ComboboxChip.removeLabel` | `string` | `'Remove'` | That button's `aria-label`. |
| `ComboboxChipsInput.placeholder` | `Reactive<string \| undefined>` | — | Shown while the field is empty. |
| `ComboboxChipsInput.id`, `label`, `labelledBy`, `describedBy` | `string`, `Reactive<string \| undefined>` | the root's | Name the field. |
| `ComboboxChipsInput.invalid` | `Reactive<boolean>` | the root's | Sets `aria-invalid`. |
| `ComboboxChipsInput.name` | `Reactive<string \| undefined>` | — | The text field's own `name`, so what is typed posts with the form. |
| `ComboboxChipsInput.onKeyDown` | `(event: KeyboardEvent) => void` | — | Runs before the field's own keys; `event.preventDefault()` skips them (Backspace on the chips, the arrows, the popup). |

## Accessibility

The input has `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, and `aria-controls` pointing at the `listbox` while the popup is open. The highlighted `option` is announced through `aria-activedescendant`; focus does not leave the input. Chosen options have `aria-selected="true"` and a check mark. `ComboboxEmpty` is a polite live region, so "No items found." is read out when it appears. With `multiple`, the list has `aria-multiselectable="true"`.

The chevron and the clear button have `tabindex="-1"`: they are for the pointer, and the keyboard does the same from the field. They are labelled `Open` and `Clear`. With the input inside the popup, the trigger is the control instead: `role="combobox"`, in the tab order, opening a `dialog`.

The options of `ComboboxItems` carry `aria-setsize`, the number of its options the query keeps, and `aria-posinset`, their place among them: a screen reader announces "12 of 400" although a dozen exist. Its labels are text, `role="presentation"`.

A click outside the popup, or Tab out of the field, closes it. The pointer moving over an item highlights it.

| Key | Action |
|---|---|
| typing | Open the popup and keep the matching items. |
| <kbd>ArrowDown</kbd>, <kbd>ArrowUp</kbd> | Closed: open, on the chosen item or the first (last) one. Open: highlight the next or previous match. Past either end the highlight goes back to the field, then wraps; with `autoHighlight` it wraps at once. |
| <kbd>Enter</kbd> | Pick the highlighted item. Nothing highlighted: close and let the form submit. |
| <kbd>Escape</kbd> | Open: close and put the chosen label back in the field. Closed: clear the choice. |
| letters | On a closed trigger (input inside the popup, one value): pick the first item whose label starts with them; the same letter again goes to the next. |
| <kbd>Backspace</kbd> | With chips, in an empty field: remove the last chip. |
| <kbd>ArrowLeft</kbd>, <kbd>ArrowRight</kbd> | With chips: from the start of the field, move onto the chips and between them. <kbd>Backspace</kbd> or <kbd>Delete</kbd> removes the chip in focus. |

Its texts are English by default; the props above replace them — see [languages](/en/nebula/languages).
