# InputGroup

An input with something attached to it: a currency before it, a `.com` after it, a search icon, a clear button. It reads as one box, and it is drawn as one.

The border, the focus ring and the invalid state live on the **group**, not on the control. An input with its own border inside a bordered group draws two rectangles, and a ring around the input alone leaves the addons outside it. So the control inside gives all of that up — that is the whole of `inputGroupControlClasses`. The group draws the ring when its control has `:focus-visible`, so focusing the input lights up the whole control, addons included.

```sh
ream nebula:add input-group
```

Molecule · `molecules/InputGroup.ts` · [button](/en/nebula/components/button), [input](/en/nebula/components/input), [textarea](/en/nebula/components/textarea)

## Usage

<Demo name="input-group" />

```ts
import { html } from '@c9up/aurora'
import { InputGroup, InputGroupAddon, InputGroupInput, SearchIcon } from '@c9up/nebula'

InputGroup({
  class: 'max-w-xs',
  children: html`
    ${InputGroupInput({ label: 'Search', placeholder: 'Search...' })}
    ${InputGroupAddon({ children: SearchIcon() })}
    ${InputGroupAddon({ align: 'inline-end', children: '12 results' })}
  `,
})
```

`InputGroup` provides no context, so its children are a plain value. `InputGroupInput` is an [Input](/en/nebula/components/input) with the stripped-down classes; it takes every `Input` prop.

## Examples

### Before and after

```ts
import { InputGroupText } from '@c9up/nebula'

InputGroup({
  children: html`
    ${InputGroupAddon({ children: InputGroupText({ children: 'https://' }) })}
    ${InputGroupInput({ name: 'domain', label: 'Domain', placeholder: 'example' })}
    ${InputGroupAddon({ align: 'inline-end', children: InputGroupText({ children: '.com' }) })}
  `,
})
```

`align` places the addon: `inline-start` before the control and `inline-end` after it, whatever their order in `children`; `block-start` and `block-end` stack it above or below and let the group grow. It is written to the addon's `data-align`, which the group's classes read. A click on the addon's own surface focuses the group's control, its `InputGroupInput` or its `InputGroupTextarea`; a click on a button inside it is left to the button. shadcn's addon focuses an `<input>` only.

### A button inside

`InputGroupButton` is a [Button](/en/nebula/components/button) that defaults to `ghost` and `xs`: a filled button the height of the field would turn the group into two controls side by side, which is what the group exists to avoid.

```ts
import { signal } from '@c9up/aurora'
import { InputGroupButton } from '@c9up/nebula'

const query = signal('')

InputGroup({
  children: html`
    ${InputGroupAddon({ children: SearchIcon() })}
    ${InputGroupInput({ label: 'Search', value: query, onInput: (value) => query(value) })}
    ${InputGroupAddon({ align: 'inline-end', children: InputGroupButton({
      children: 'Clear',
      disabled: () => query() === '',
      onClick: () => query(''),
    }) })}
  `,
})
```

### Invalid and disabled

The group reads the state of its control. A control with `invalid` turns the group's border and ring destructive, and a disabled control dims the whole group. A disabled button in an addon does not: a send button disabled while the field is empty leaves the field as it is. Pass the state to the control:

```ts
const invalid = () => errors().has('price')

InputGroup({
  children: html`
    ${InputGroupAddon({ children: InputGroupText({ children: 'CHF' }) })}
    ${InputGroupInput({ name: 'price', type: 'number', label: 'Price', invalid, disabled: sending })}
  `,
})
```

The input's `invalid` sets `aria-invalid` on the field, which a screen reader announces. The input's `disabled` takes it out of the tab order and out of the form. The group's own `invalid` and `disabled` only change how the group looks: `invalid` sets `aria-invalid` on the group, and `disabled` sets `data-disabled`, which dims the group and its addons and stops the pointer.

### A textarea

The group grows to fit a textarea, and a `block-end` addon stacks under it:

```ts
import { InputGroupTextarea } from '@c9up/nebula'

html`
  <label for="message" class="sr-only">Message</label>
  ${InputGroup({
    children: html`
      ${InputGroupTextarea({ id: 'message', name: 'message', placeholder: 'Write a message…' })}
      ${InputGroupAddon({ align: 'block-end', class: 'justify-end', children: InputGroupButton({
        variant: 'default',
        children: 'Send',
        onClick: () => send(),
      }) })}
    `,
  })}
`
```

Here a `<label>` pointing at the field's `id` names it, kept for screen readers with `sr-only`; the `label` prop (`aria-label`) does the same without an element. A placeholder is not a name.

## API

### InputGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The control and its addons, in the order they are drawn. |
| `invalid` | `Reactive<boolean>` | `false` | Draws the group in the destructive colour (`aria-invalid` on the group). |
| `disabled` | `Reactive<boolean>` | `false` | Dims the group and blocks the pointer (`data-disabled="true"`, which also dims the addons). Does not disable the control. |
| `class` | `Reactive<string>` | — | Merged last into the group's classes. |

### InputGroupInput

An [Input](/en/nebula/components/input) with `inputGroupControlClasses` merged before your `class`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | — | The field's `id`. |
| `name` | `string` | — | The field's `name`. |
| `type` | `Reactive<string>` | `'text'` | The native `type`. |
| `value` | `Reactive<string>` | `''` | Bound to the `value` property, so a signal and the field stay in step. |
| `placeholder` | `Reactive<string>` | — | The native placeholder. Not a name. |
| `autocomplete` | `string` | — | The native `autocomplete`. |
| `spellcheck` | `boolean` | — | `false` turns the browser's spell checker off. |
| `autocapitalize` | `'off' \| 'none' \| 'on' \| 'sentences' \| 'words' \| 'characters'` | — | The native `autocapitalize`. |
| `disabled` | `Reactive<boolean>` | `false` | Sets the native `disabled`. |
| `readonly` | `Reactive<boolean>` | `false` | Sets the native `readonly`. |
| `required` | `Reactive<boolean>` | `false` | Sets the native `required`. |
| `invalid` | `Reactive<boolean>` | `false` | Sets `aria-invalid` on the field. |
| `describedBy` | `Reactive<string \| undefined>` | — | Sets `aria-describedby`: the id of the element describing the error. |
| `label` | `Reactive<string \| undefined>` | — | Sets `aria-label`, for a field no `<label>` names. |
| `class` | `Reactive<string>` | — | Merged last. |
| `onInput` | `(value: string, event: Event) => void` | — | Every keystroke, with the field's text. |
| `onChange` | `(value: string, event: Event) => void` | — | On commit, with the field's text. |
| `onBlur` | `(event: FocusEvent) => void` | — | Focus left the field. |
| `onKeyDown` | `(event: KeyboardEvent) => void` | — | Key handler. |

Its `data-slot` is always `input-group-control`: the group's focus and invalid classes look for that slot.

### InputGroupTextarea

A [Textarea](/en/nebula/components/textarea) with `inputGroupControlClasses`, `resize-none` and `py-2` merged before your `class`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | — | The field's `id`. |
| `name` | `string` | — | The field's `name`. |
| `value` | `Reactive<string>` | `''` | Bound to the `value` property. |
| `placeholder` | `Reactive<string>` | — | The native placeholder. |
| `rows` | `Reactive<number>` | — | The native `rows`. |
| `disabled` | `Reactive<boolean>` | `false` | Sets the native `disabled`. |
| `readonly` | `Reactive<boolean>` | `false` | Sets the native `readonly`. |
| `required` | `Reactive<boolean>` | `false` | Sets the native `required`. |
| `invalid` | `Reactive<boolean>` | `false` | Sets `aria-invalid` on the field. |
| `describedBy` | `Reactive<string \| undefined>` | — | Sets `aria-describedby`. |
| `label` | `Reactive<string \| undefined>` | — | Sets `aria-label`, for a field no `<label>` names. |
| `class` | `Reactive<string>` | — | Merged last. |
| `onInput` | `(value: string, event: Event) => void` | — | Every keystroke, with the field's text. |
| `onChange` | `(value: string, event: Event) => void` | — | On commit, with the field's text. |
| `onBlur` | `(event: FocusEvent) => void` | — | Focus left the field. |
| `onKeyDown`, `onPaste`, `onCompositionStart`, `onCompositionEnd` | handlers | — | As [Textarea](/en/nebula/components/textarea)'s: the keyboard, a paste, an input method's composition. |

### InputGroupAddon

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | An icon, a unit, a button. An SVG inside is sized to 16 px. |
| `align` | `'inline-start' \| 'inline-end' \| 'block-start' \| 'block-end'` | `'inline-start'` | Where it sits, written to `data-align`. |
| `class` | `Reactive<string>` | — | Merged into the addon's classes. |

### InputGroupButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The button's content. |
| `type` | `Reactive<'button' \| 'submit' \| 'reset'>` | `'button'` | The native `type`. It may change: a send button turns into a stop button. |
| `variant` | `'default' \| 'destructive' \| 'outline' \| 'secondary' \| 'ghost' \| 'link'` | `'ghost'` | The look. |
| `size` | `'xs' \| 'sm' \| 'icon-xs' \| 'icon-sm'`, or any Button size | `'xs'` | The four named sizes fit inside the group and are written to `data-size`. Any other Button size is passed to the Button as it is. |
| `disabled` | `Reactive<boolean>` | `false` | Sets the native `disabled`. |
| `label` | `Reactive<string \| undefined>` | — | Sets `aria-label`. Required in practice for the `icon-*` sizes. |
| `pressed` | `Reactive<boolean \| undefined>` | — | Makes it a toggle button (`aria-pressed`), as Button's. |
| `onClick` | `(event: MouseEvent) => void` | — | Click handler. |
| `class` | `Reactive<string>` | — | Merged after the size's classes and `shadow-none`. |

### InputGroupText

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | Static text: a currency, a domain suffix. |
| `class` | `Reactive<string>` | — | Merged into the span's classes. |

### inputGroupControlClasses

`inputGroupControlClasses: string` — what a control gives up to sit in a group: its border, rounding, background, shadow and focus ring. Put it on a control of your own — a native `<select>`, say — to place it in an `InputGroup`.

## Accessibility

The group is a `<div role="group">`, and so is each addon. The control inside keeps its own semantics and needs its own name — `label`, or a `<label>` pointing at its `id`. An addon's text is not part of that name: "CHF" before a price field is seen, not announced with the field, so put it in the label when it matters ("Price in CHF"). The focus ring is drawn on the group while its control has `:focus-visible`, so it surrounds the addons as well.

An `InputGroupButton` with only an icon needs a `label`, which becomes its `aria-label`.

The group adds no key handling; every control in it keeps its native keyboard behaviour and its own tab stop.
