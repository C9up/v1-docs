# ColorPicker

A color in a popover, behind a button: a square where saturation runs left to right and brightness bottom to top, a hue bar and an opacity bar, a text field that reads hex, `rgb()`, `hsl()` and `oklch()`, optional swatches, and an eyedropper where the browser has one. shadcn has none; the parts are the ones every design tool shows.

The color is held as HSV, because that is what the square and the hue bar move: a color dragged into the black corner or onto the grey edge keeps its hue, and the hue bar does not jump to red. It is written out in `format` and carried by a hidden input, so a form posts `brand=#3b82f6`.

Before the script runs, the server renders a native `<input type="color">` under the same `id` and `name`: the field can be filled and posted with no script at all. Once the page is hydrated the picker takes its place, and keeps a color chosen there in the meantime.

```sh
ream nebula:add color-picker
```

Organism · `organisms/ColorPicker.ts`, `lib/color.ts` · [Button](/en/nebula/components/button), [Input](/en/nebula/components/input), [Slider](/en/nebula/components/slider)

## Usage

<Demo name="color-picker" :min-height="440" />

```ts
import { ColorPicker, Label } from '@c9up/nebula'

Label({ for: 'accent', children: 'Accent color' })
ColorPicker({
  id: 'accent',
  name: 'accent',
  defaultValue: '#3b82f6',
  swatches: ['#ef4444', '#22c55e', { value: '#3b82f6', label: 'Blue' }],
})
```

Inside a `<form>`, this posts `accent=#3b82f6`, or `accent=#3b82f680` once the opacity is lowered.

The popover stays open while the color is adjusted — closing it on each change would make a drag impossible. <kbd>Escape</kbd>, a click outside or focus leaving it closes it.

## Examples

### Another format

<Demo name="color-picker-format" :min-height="440" />

```ts
ColorPicker({ name: 'accent', format: 'oklch', defaultValue: 'oklch(62.8% 0.2577 29.23)' })
```

`format` decides how the value is written: in the hidden input, in the text field, and to `onValueChange`. The text field reads all four syntaxes whatever the format, so a color pasted from a design tool as `hsl(217 91% 60%)` is taken and shown in the picker's format.

| `format` | Value |
|---|---|
| `'hex'` (default) | `#3b82f6`, or `#3b82f680` when translucent |
| `'rgb'` | `rgb(59 130 246)`, or `rgb(59 130 246 / 0.5)` |
| `'hsl'` | `hsl(217.2 91.2% 59.8%)`, or `hsl(217.2 91.2% 59.8% / 0.5)` |
| `'oklch'` | `oklch(62.31% 0.188 259.81)`, or `oklch(62.31% 0.188 259.81 / 0.5)` |

Each keeps enough decimals to read back as the same 8-bit color.

### Following a signal

```ts
import { signal } from '@c9up/aurora'

const accent = signal<string | undefined>('#3b82f6')

ColorPicker({ value: accent, onValueChange: accent })
```

`value` takes any syntax `parseColor` reads. `onValueChange` is called on every change, a drag included, with the color in `format`. A `value` the caller does not update snaps the picker back, as a controlled [Slider](/en/nebula/components/slider) does.

### In a form

<Demo name="color-picker-form" :min-height="480" />

```ts
import { form, html } from '@c9up/aurora'
import { bind, ColorPicker, Field, FieldError, FieldLabel, fieldIds, Form, SubmitButton } from '@c9up/nebula'

const theme = form({ initial: { brand: '#3b82f6' }, submit: (values) => save(values) })
const { field, set, name } = bind(theme, 'brand')
const ids = fieldIds()

Form({
  form: theme,
  children: [
    Field({
      ids,
      children: () => html`
        ${FieldLabel({ children: 'Brand color' })}
        ${ColorPicker({
          id: ids.control,
          name,
          describedBy: ids.describedBy,
          value: () => field.value(),
          onValueChange: set,
          invalid: () => field.error() !== null,
          alpha: false,
        })}
        ${FieldError({ children: () => field.error() ?? undefined })}
      `,
    }),
    SubmitButton({ form: theme, label: 'Save' }),
  ],
})
```

`id: ids.control` puts the field's id on the trigger, so the label names it and clicking the label opens the picker. `describedBy` adds the field's description and error to the trigger's own description, its current value. `invalid` draws the trigger in the destructive color.

### Opaque only

```ts
ColorPicker({ name: 'brand', alpha: false })
```

`alpha: false` leaves out the opacity bar, and every value is opaque: `#rrggbb`, never `#rrggbbaa`, even when the text field is given a translucent color.

### Without the script

The server's markup is a native `<input type="color">` carrying `id`, `name`, the value, `aria-label`, `aria-describedby`, `aria-invalid` and `disabled`. The swatches are offered in a `<datalist>`, which browsers show in the native picker. It posts `#rrggbb` whatever `format` says, and without opacity: the native control knows nothing else. A server reading the field should therefore accept hex as well as its chosen format; `parseColor` reads both.

### Eyedropper

A button to pick a color from the screen appears only where the browser has `EyeDropper` (Chromium-based browsers today). The color picked keeps the current opacity. Elsewhere the button is not rendered at all.

### In another language

```ts
ColorPicker({
  name: 'accent',
  labels: {
    dialog: 'Choisir une couleur',
    area: 'Saturation et luminosité',
    areaValue: (s, v) => `saturation ${s} %, luminosité ${v} %`,
    hue: 'Teinte',
    hueValue: (h) => `teinte ${h}°`,
    alpha: 'Opacité',
    alphaValue: (a) => `opacité ${a} %`,
    input: 'Valeur de la couleur',
    swatches: 'Couleurs prédéfinies',
    eyeDropper: 'Prélever une couleur à l’écran',
  },
})
```

### Reading and writing colors yourself

`lib/color.ts` holds the conversions the picker uses, as pure functions:

```ts
import { formatColor, parseColor } from '@c9up/nebula'

const color = parseColor('hsl(217 91% 60%)') // { r: 60.18, g: 131.34, b: 245.82, a: 1 }
if (color !== undefined) formatColor(color, 'oklch') // 'oklch(62.61% 0.1859 259.6)'
```

## API

### ColorPicker

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | generated | The trigger's id — and before the script, the native input's. A `<label for>` points here. |
| `name` | `string` | — | The hidden input's `name`. Its value is the color in `format`. |
| `value` | `Reactive<string \| undefined>` | — | The color, when you hold it. Any syntax `parseColor` reads. |
| `defaultValue` | `string` | `'#000000'` | The starting color, when the picker holds it. |
| `format` | `Reactive<'hex' \| 'rgb' \| 'hsl' \| 'oklch'>` | `'hex'` | The syntax the value is written in. |
| `alpha` | `boolean` | `true` | Offer the opacity bar. `false` keeps every value opaque. Read once. |
| `swatches` | `Reactive<readonly ColorSwatch[]>` | — | Preset colors, under the controls. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the trigger. |
| `invalid` | `Reactive<boolean>` | `false` | Sets `aria-invalid` on the trigger. |
| `describedBy` | `Reactive<string \| undefined>` | — | Ids of the elements describing the field, as `Field`'s `describedBy`. |
| `label` | `Reactive<string \| undefined>` | — | The trigger's accessible name, when no `<label>` names it. |
| `labels` | `Partial<ColorPickerLabels>` | see below | The popup's texts. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |
| `onValueChange` | `(value: string) => void` | — | The color changed. Written in `format`. |

`ColorSwatch` is a color's CSS text, or `{ value: string; label: string }` to give it a name a screen reader reads instead of the value. A swatch that does not parse is left out.

### ColorPickerLabels

| Key | Default |
|---|---|
| `dialog` | `'Choose a color'` |
| `area` | `'Saturation and brightness'` |
| `areaValue` | `(s, v) => 'saturation 80%, brightness 60%'` |
| `hue` | `'Hue'` |
| `hueValue` | `(h) => 'hue 210°'` |
| `alpha` | `'Opacity'` |
| `alphaValue` | `(a) => 'opacity 50%'` |
| `input` | `'Color value'` |
| `swatches` | `'Swatches'` |
| `eyeDropper` | `'Pick a color from the screen'` |

### Color functions

| Function | Description |
|---|---|
| `parseColor(text: string): Rgba \| undefined` | Reads `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa` (the `#` may be left out), `rgb()`/`rgba()`, `hsl()`/`hsla()` with commas or spaces and `/ alpha`, and `oklch()`. Named colors are not read. |
| `formatColor(color: Rgba, format: ColorFormat): string` | Writes a color in one of the four syntaxes, with the alpha only when translucent. |
| `rgbaToHsva(color, previous?)` / `hsvaToRgba(color)` | HSV, the picker's own model. `previous` keeps the hue and saturation a grey or a black does not have. |
| `rgbaToOklch(color)` / `oklchToRgba(color)` | OKLCH. A color outside sRGB is clipped channel by channel, not gamut-mapped. |
| `sameColor(a, b): boolean` | Equal once rounded to 8 bits per channel. |

`Rgba` is `{ r, g, b, a }` with channels from 0 to 255 and `a` from 0 to 1; `Hsva` is `{ h, s, v, a }` with `h` in degrees and `s`, `v` in percent.

## Accessibility

The trigger is a `<button>` with `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls` pointing at the popup while it is open. It is named by its `<label>` (or `label`), and described by its current value, then by `describedBy`. The popup is `role="dialog"` named by `labels.dialog`; opening it puts focus on the square's thumb. It is not modal: focus can leave it, and leaving it closes it. <kbd>Escape</kbd> closes it and returns focus to the trigger.

Every control is named and gives its value in words. The square's thumb is a `role="slider"` named `labels.area`, whose `aria-valuetext` gives both values: "saturation 80%, brightness 60%". The hue and opacity bars are native range inputs (the [Slider](/en/nebula/components/slider) atom), named `labels.hue` and `labels.alpha`, read as "hue 210°" and "opacity 50%". The text field is named `labels.input` and marked `aria-invalid` while it holds something that is not a color. Each swatch is a button named by its label (or its value) with `aria-pressed` on the current color.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> on the trigger | Opens or closes the popup. |
| <kbd>←</kbd> / <kbd>→</kbd> on the square | Less or more saturation, by 1%. |
| <kbd>↓</kbd> / <kbd>↑</kbd> on the square | Less or more brightness, by 1%. |
| <kbd>Shift</kbd> + arrows on the square | The same, by 10%. |
| Arrows, <kbd>Page Up</kbd>/<kbd>Page Down</kbd>, <kbd>Home</kbd>/<kbd>End</kbd> on a bar | As on a native range input. |
| <kbd>Enter</kbd> in the text field | Takes the color typed; leaving the field does too. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | Moves between the square, the eyedropper, the bars, the text field and the swatches; past either end, focus leaves the popup, which closes. |
| <kbd>Escape</kbd> | Closes the popup. |

ARIA has no two-dimensional slider: the square is one `role="slider"` whose `aria-valuenow` is the saturation and whose `aria-valuetext` carries both values, so a screen reader announces the change on either axis.

Every text is built-in English: `labels` replaces them — see [languages](/en/nebula/languages).
