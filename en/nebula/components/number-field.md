# NumberField

A number, an amount or a percentage, typed or stepped with − and +, the arrows or the wheel, inside its bounds and written the way the page's language writes it: `1’234.50` in de-CH, `1,234.50` in en-US, `CHF 12.50`, `25%`. shadcn has none; React Aria's NumberField is the model.

What is typed is read back in the same format, so a Swiss user may type `1’234.5` as well as `1234.5`. A text that reads as no number goes back to the last valid one when the field is left. The form receives the raw number, `1234.5`, never the formatted text a server would have to parse in every language.

```sh
ream nebula:add number-field
```

Molecule · `molecules/NumberField.ts` · [button](/en/nebula/components/button)

## Usage

<Demo name="number-field" />

```ts
import { NumberField } from '@c9up/nebula'

NumberField({ name: 'quantity', label: 'Quantity', defaultValue: 1, min: 1, max: 99 })
```

The value is a `number`, or `null` for an empty field. It is committed when the field is left, on <kbd>Enter</kbd> and on each step: `onValueChange` hears `12`, never the `1` typed on the way.

## Examples

### An amount in CHF

`formatOptions` takes `Intl.NumberFormat`'s options: decimals, currency, percentage, unit.

```ts
NumberField({
  name: 'price',
  label: 'Price',
  defaultValue: 1234.5,
  min: 0,
  step: 0.05,
  formatOptions: { style: 'currency', currency: 'CHF' },
})
```

The field shows `CHF 1,234.50` in en-US; the form posts `price=1234.5`.

### A percentage

With `style: 'percent'` the value is a fraction: `0.15` shows `15%`, and typing `20` gives `0.2`. The step is one percent (`0.01`) unless `step` says otherwise.

```ts
NumberField({
  name: 'discount',
  label: 'Discount',
  defaultValue: 0.15,
  min: 0,
  max: 1,
  formatOptions: { style: 'percent' },
})
```

### Decimals and units

```ts
NumberField({ name: 'weight', label: 'Weight', step: 0.1, formatOptions: { style: 'unit', unit: 'kilogram', maximumFractionDigits: 1 } })
NumberField({ name: 'rate', label: 'Rate', formatOptions: { minimumFractionDigits: 2, maximumFractionDigits: 2 } })
```

A typed number is cut to the decimals the format shows: with two, `3.14159` becomes `3.14`.

### The language

By default the number is written in the page's language, read from `<html lang>`, then the browser's. `locale` fixes it:

```ts
NumberField({ name: 'amount', label: 'Montant', locale: 'de-CH', defaultValue: 1234.5 })
```

The buttons are named "Increase" and "Decrease"; `incrementLabel` and `decrementLabel` replace them — see [languages](/en/nebula/languages).

### In a Field

The field takes the ids of a [Field](/en/nebula/components/field), which names it, describes it and shows its error:

```ts
import { html } from '@c9up/aurora'
import { Field, FieldDescription, FieldError, FieldLabel, fieldIds, NumberField } from '@c9up/nebula'

const ids = fieldIds()

Field({
  ids,
  children: () => html`
    ${FieldLabel({ children: 'Quantity' })}
    ${NumberField({ id: ids.control, name: 'quantity', min: 1, describedBy: ids.describedBy, invalid })}
    ${FieldDescription({ children: 'Between 1 and 99.' })}
    ${FieldError({ children: error })}
  `,
})
```

### In a Form

Bind it to one field of an Aurora `form()`, inside a [Form](/en/nebula/components/form): the value goes to the form on each commit, and leaving the field marks it touched.

```ts
import { form, html } from '@c9up/aurora'
import { Field, FieldError, FieldLabel, Form, fieldIds, NumberField, SubmitButton } from '@c9up/nebula'

const order = form({
  initial: { quantity: 1 as number | null },
  validate: (values) => (values.quantity === null ? { quantity: 'Required' } : {}),
  submit: (values) => http.post('/orders', values),
})
const quantity = order.field('quantity')
const ids = fieldIds()
const error = () => (quantity.touched() ? (quantity.error() ?? undefined) : undefined)

Form({
  form: order,
  children: html`
    ${Field({
      ids,
      children: () => html`
        ${FieldLabel({ children: 'Quantity' })}
        ${NumberField({
          id: ids.control,
          name: 'quantity',
          min: 1,
          value: () => quantity.value(),
          onValueChange: (value) => quantity.set(value),
          onBlur: () => quantity.markTouched(),
          invalid: () => error() !== undefined,
          describedBy: ids.describedBy,
        })}
        ${FieldError({ children: error })}
      `,
    })}
    ${SubmitButton({ form: order, label: 'Order' })}
  `,
})
```

### Before the script

The server renders a plain `<input inputmode="decimal">` holding the raw number (`1234.5`) under `name`: it can be typed into, and a form posted before the script sends what was typed. Once the script runs, the field shows the formatted number, takes what was typed before it as its value, and hands `name` to a hidden input that posts the raw number. The − and + buttons need the script: they are greyed until it runs.

A controlled field (`value` given) keeps the app's value: what was typed before the script is reported through `onValueChange`, and is shown only if the app takes it as its value. A text that reads as no number yet (a lone `-`) is left in the field.

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Reactive<number \| null \| undefined>` | — | The number, controlled. `null` is an empty field. Steps and commits still report through `onValueChange`. |
| `defaultValue` | `number \| null` | `null` | The number an uncontrolled field starts at. |
| `min` | `Reactive<number \| undefined>` | — | The lowest number. A typed number below it is raised to it. |
| `max` | `Reactive<number \| undefined>` | — | The highest number. |
| `step` | `Reactive<number \| undefined>` | `1`, or `0.01` for a percentage | How far an arrow or a button moves. Steps land on the grid that starts at `min` (or 0): `1.3` steps up to `2`. |
| `formatOptions` | `Reactive<Intl.NumberFormatOptions \| undefined>` | — | How the number is written: decimals, `style: 'currency'` with `currency`, `style: 'percent'`, `style: 'unit'` with `unit`. |
| `locale` | `Reactive<string \| undefined>` | the page's | The BCP 47 language the number is written in. Default `<html lang>`, then the browser's. |
| `name` | `string` | — | Posts the raw number under this name. |
| `id` | `string` | minted | The text field's id, which a `<label for>` names. |
| `label` | `Reactive<string \| undefined>` | — | The accessible name, for a field no `<label>` names. |
| `placeholder` | `Reactive<string \| undefined>` | — | Shown while the field is empty. |
| `disabled` | `Reactive<boolean>` | `false` | Neither typed into, stepped nor posted. |
| `readonly` | `Reactive<boolean>` | `false` | Shown and posted, but neither typed into nor stepped. |
| `required` | `Reactive<boolean>` | `false` | Sets `required` on the text field. |
| `invalid` | `Reactive<boolean>` | `false` | Sets `aria-invalid`, which draws the field in the destructive colour. |
| `describedBy` | `Reactive<string \| undefined>` | — | `aria-describedby`: the help text and the error. |
| `incrementLabel` | `Reactive<string>` | `'Increase'` | The + button's name. |
| `decrementLabel` | `Reactive<string>` | `'Decrease'` | The − button's name. |
| `class` | `Reactive<string>` | — | Merged into the group's classes: the border is the group's. |
| `inputClass` | `Reactive<string>` | — | Merged into the text field's classes. |
| `onValueChange` | `(value: number \| null) => void` | — | Each committed change: a step, or a typed number once the field is left or on <kbd>Enter</kbd>. |
| `onBlur` | `(event: FocusEvent) => void` | — | The field is left, after what was typed is committed. |

## Accessibility

The text field is a `spinbutton`, as the [ARIA pattern](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/) has it. `aria-valuenow` holds the number, `aria-valuemin` and `aria-valuemax` the bounds, and `aria-valuetext` the formatted number, so a screen reader says "CHF 12.50" rather than "12.5". `inputmode="decimal"` asks a phone for its number pad.

| Key | Action |
|---|---|
| <kbd>ArrowUp</kbd> / <kbd>ArrowDown</kbd> | Up / down one step. |
| <kbd>PageUp</kbd> / <kbd>PageDown</kbd> | Up / down ten steps. |
| <kbd>Home</kbd> / <kbd>End</kbd> | To `min` / `max`. Without that bound, the key moves the caret as usual. |
| <kbd>Enter</kbd> | Commits what is typed; in a form, the form is then submitted as usual. |
| The wheel | Up / down one step, only while the field has the focus: scrolling the page over it changes nothing. |

The − and + buttons are named "Decrease" and "Increase" (`decrementLabel`, `incrementLabel`), point at the field with `aria-controls`, and are disabled at the bounds. Held down, they keep stepping. They are out of the Tab order, as React Aria's: the arrows do the same from the field, and a press with the mouse leaves the focus where it was.

A disabled or read-only field steps neither from the keys nor from the buttons. Until the script runs, the field is a plain text box: no `spinbutton` role, since the arrows do nothing yet.
