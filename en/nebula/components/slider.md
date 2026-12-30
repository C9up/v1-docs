# Slider

Pick a number from a range by dragging a thumb along a track: a volume, an opacity, a budget.

It has shadcn's parts — a muted track, the primary range filling it up to the value, a thumb — around a native `<input type="range">` laid transparent over the track, with one thumb. For one thumb the native control already brings the keyboard, the right role and value announcements, and touch behaviour that a rebuilt slider would have to get right on its own. There is no two-thumb range slider; it lies horizontal or, with `orientation: "vertical"`, stands up. Two sliders, or two number fields, cover a minimum and a maximum.

The range is an SVG `<rect>` moved by its `transform` attribute, as in [Progress](/en/nebula/components/progress): it is in the server's markup and no Content-Security-Policy blocks it. The price is the thumb, which can only be reached through two vendor pseudo-elements. Both are written out in full as literal classes — Tailwind finds classes by reading the file as text, so a variant assembled at runtime would generate no rule, and a browser drops a whole rule that names a pseudo-element it does not know, so the two cannot share one selector.

```sh
ream nebula:add slider
```

Atom · `atoms/Slider.ts` · no dependencies

## Usage

<Demo name="slider" />

```ts
import { Slider } from '@c9up/nebula'

Slider({ defaultValue: 75, max: 100, step: 1, label: 'Volume', class: 'mx-auto w-full max-w-xs' })
```

Left to itself, the slider starts at `defaultValue` and follows the thumb. Given `value`, it is controlled: a signal and the thumb stay in step both ways, setting `volume(80)` elsewhere moves the thumb, and a value the app does not write back sends the thumb back to it.

```ts
import { signal } from '@c9up/aurora'
import { Slider } from '@c9up/nebula'

const volume = signal(50)

Slider({ label: 'Volume', value: volume, onValueChange: (value) => volume(value) })
```

A thumb moved before the page was hydrated is kept. On mount the slider takes its value and reports it through `onValueChange` then `onValueCommit`. A controlled slider follows its `value`: the moved thumb stays only if the app writes the reported value back.

## Examples

### Range and step

```ts
import { signal } from '@c9up/aurora'
import { Slider } from '@c9up/nebula'

const opacity = signal(1)

Slider({
  label: 'Opacity',
  min: 0,
  max: 1,
  step: 0.05,
  value: opacity,
  onValueChange: (value) => opacity(value),
})
```

`onValueChange` receives a `number`, not the input's string, and fires on every movement of the thumb, not only when it is let go.

### A visible label, a readout, and a form

```ts
import { html, signal } from '@c9up/aurora'
import { Label, Slider } from '@c9up/nebula'

const budget = signal(500)

html`
  <div class="flex items-center justify-between">
    ${Label({ for: 'budget', children: 'Monthly budget' })}
    <span class="text-sm text-muted-foreground">${() => `CHF ${budget()}`}</span>
  </div>
  ${Slider({ id: 'budget', name: 'budget', min: 100, max: 2000, step: 50, value: budget, onValueChange: (value) => budget(value) })}
`
```

A [Label](/en/nebula/components/label) pointing at the slider's `id` names it, so `label` is not needed. With `name`, the slider posts with its form like any input.

## API

### Slider

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | — | The input's `id`, for a `<label for>`. |
| `name` | `string` | — | The input's `name`, for a form post. |
| `value` | `Reactive<number \| undefined>` | — | Controlled: the thumb's position. A move only asks to change it. |
| `defaultValue` | `number` | `min` | Where an uncontrolled slider starts. |
| `min` | `Reactive<number>` | `0` | The lowest value. |
| `max` | `Reactive<number>` | `100` | The highest value. |
| `step` | `Reactive<number>` | `1` | The increment the thumb snaps to. |
| `disabled` | `Reactive<boolean>` | `false` | Sets the native `disabled`, and `data-disabled` on the root. |
| `label` | `Reactive<string \| undefined>` | — | Sets `aria-label`, for a slider no `<label>` names. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | A row, or a column with the minimum at the bottom. Written to `data-orientation` on the root, the track and the range, and to `aria-orientation` on the input when vertical. Read once, at setup. A vertical slider takes its height from its parent (`h-full`, at least `min-h-40`). |
| `class` | `Reactive<string>` | — | Merged last into the root's classes: size the slider here. |
| `onValueChange` | `(value: number, event: Event) => void` | — | Every movement of the thumb, with the value as a number. |
| `onValueCommit` | `(value: number, event: Event) => void` | — | Once the thumb is let go, or a key has moved it (the input's `change`). |
| `valueText` | `(value: number) => string` | — | The value in words, for `aria-valuetext` ("hue 210°" rather than "210"). |

### sliderClasses

`sliderClasses: string` — the classes of the transparent native input and its thumb, laid over a horizontal track. A vertical slider stands its input up with `writing-mode: vertical-lr` and `direction: rtl`, so the minimum is at the bottom.

## Accessibility

A native range input: announced as a slider with its current value, its minimum and its maximum, focusable, removed from the tab order when `disabled`. It needs a name — `label`, or a `<label>` pointing at its `id`. A ring is drawn around the thumb on hover, while it is pressed and on `:focus-visible`.

The keys are the browser's own:

| Key | Action |
|---|---|
| <kbd>ArrowRight</kbd> / <kbd>ArrowUp</kbd> | Increases by one `step`. |
| <kbd>ArrowLeft</kbd> / <kbd>ArrowDown</kbd> | Decreases by one `step`. |
| <kbd>PageUp</kbd> / <kbd>PageDown</kbd> | Increases / decreases by a larger amount, set by the browser. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Goes to `min` / `max`. |
