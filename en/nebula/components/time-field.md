# TimeField

A time of day, typed one segment at a time: hours, minutes, optionally seconds and AM/PM. shadcn has none; it follows React Aria's `TimeField` and the keyboard of the native `<input type=time>`, without the native control's look, which differs in every browser and cannot be styled.

The segments come in the locale's order with its separators, read from `Intl.DateTimeFormat`: `14:05` in French, `2:05 PM` in American English, `오후 2:05` in Korean, where AM/PM comes first. `hourCycle` forces a 12- or a 24-hour clock whatever the locale says. Whatever the display, the value is `HH:mm` (or `HH:mm:ss`) on a 24-hour clock, which is what a server and `<input type=time>` both expect, and a hidden input carries it.

```sh
ream nebula:add time-field
```

Molecule · `molecules/TimeField.ts` · [Input](/en/nebula/components/input)

## Usage

<Demo name="time-field" :min-height="220" />

```ts
import { Field, FieldLabel, fieldIds, TimeField } from '@c9up/nebula'

const ids = fieldIds()

Field({
  ids,
  children: () => html`
    ${FieldLabel({ children: 'Opens at' })}
    ${TimeField({ id: ids.control, name: 'opens', describedBy: ids.describedBy })}
  `,
})
```

Inside a `<form>`, this posts `opens=09:30`, or `opens=` while a segment is empty.

## Examples

### Following a signal

```ts
import { signal } from '@c9up/aurora'

const opens = signal('09:30')

TimeField({ value: opens, onValueChange: opens })
```

Without `value` the field keeps the time itself, starting from `defaultValue`. `onValueChange` receives `""` as soon as a segment is emptied, and the complete time once every segment is filled again. A value equal to the one last reported leaves the segments alone, so echoing `""` back does not wipe the hours the user kept.

### Steps and bounds

```ts
TimeField({ name: 'slot', min: '08:00', max: '18:00', step: 15 })
```

`step` is in minutes: the arrows move the minute segment by it. `min` and `max` do not stop the arrows — a time can go past either bound on the way to a valid one — but a time outside them sets `aria-invalid`, as the native input's validity would. Before the script, all three go to the native input.

### Seconds, and a forced clock

```ts
TimeField({ name: 'alarm', granularity: 'second', hourCycle: 12 })
```

With a 12-hour clock, AM/PM is a segment like the others: <kbd>A</kbd> or <kbd>P</kbd> (or the first letter of the locale's words) picks it, the arrows toggle it, and the value stays empty until it is set.

### With a Form

```ts
import { form } from '@c9up/aurora'

const booking = form({ initial: { at: '' }, validate, submit })
const at = booking.field('at')

TimeField({
  name: 'at',
  value: () => at.value(),
  onValueChange: (time) => booking.set('at', time),
  onBlur: () => at.markTouched(),
  invalid: () => at.touched() && at.error() != null,
})
```

`onBlur` fires when focus leaves the whole field, not when it moves from one segment to the next.

### In another language

```ts
TimeField({
  locale: 'fr-CH',
  labels: { hour: 'Heures', minute: 'Minutes', second: 'Secondes', dayPeriod: 'Matin ou après-midi', empty: 'Vide' },
})
```

## Before the script

The server renders a native `<input type="time">` with the same `id`, `name`, `value`, `min`, `max` and `step` (in seconds there), so a form posts a time before the page is hydrated, or if its script never loads. Once mounted, the segments take its place and keep what was typed into it; focus, if it was there, moves to the first segment. A controlled field (`value` given) keeps the app's value: the time typed before the script is reported through `onValueChange`, and is shown only if the app takes it as its value.

## API

### TimeField

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | generated | On the first segment, and on the native input before the script. Inside a `Field`, pass `ids.control`. |
| `name` | `string` | — | The hidden input's `name`. Its value is `HH:mm[:ss]`, or empty. |
| `value` | `Reactive<string \| undefined>` | — | The time, when you hold it: `HH:mm` or `HH:mm:ss`, `''` for none. |
| `defaultValue` | `string` | — | The starting time, when the field holds it. |
| `granularity` | `'minute' \| 'second'` | `'minute'` | `'second'` adds a seconds segment. |
| `hourCycle` | `12 \| 24` | the locale's | Forces a 12- or a 24-hour clock. |
| `locale` | `string` | the browser's | The segments' order, the separators and the AM/PM words. |
| `min` | `string` | — | Earliest time, `HH:mm[:ss]`. Earlier marks the field invalid. |
| `max` | `string` | — | Latest time, `HH:mm[:ss]`. Later marks the field invalid. |
| `step` | `number` | `1` | Minutes the arrows move the minute segment by, from 1 to 59. |
| `disabled` | `Reactive<boolean>` | `false` | Disables every segment. |
| `readonly` | `Reactive<boolean>` | `false` | Segments can be focused and read, not changed. |
| `required` | `boolean` | `false` | `aria-required` on the segments, `required` on the native input. |
| `invalid` | `Reactive<boolean>` | `false` | Sets `aria-invalid`, which the border and ring key off. |
| `describedBy` | `Reactive<string \| undefined>` | — | Ids of the description and the error. Inside a `Field`, pass `ids.describedBy`. |
| `label` | `string` | — | The group's accessible name, when nothing else names it. |
| `labelledBy` | `string` | from `<label for>` | Id of the element naming the group. |
| `labels` | `Partial<TimeFieldLabels>` | `{ hour: 'Hour', minute: 'Minute', second: 'Second', dayPeriod: 'AM/PM', empty: 'Empty' }` | The segments' names, and what a reader hears for an empty one. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |
| `onValueChange` | `(value: string) => void` | — | The time changed: `HH:mm[:ss]`, or `''` once a segment is emptied. |
| `onBlur` | `(event: FocusEvent) => void` | — | Focus left the whole field. |

### Helpers

`parseTime(text: string): TimeOfDay | undefined` reads `H:mm`, `HH:mm` or `HH:mm:ss` into `{ hours, minutes, seconds }`. `formatTime(time: TimeOfDay, withSeconds: boolean): string` writes it back on a 24-hour clock. `localeHourCycle(locale?: string): 12 | 24` gives the locale's clock.

## Accessibility

The segments sit in a `role="group"` named by the field's label: a `<label for>` pointing at the field's `id` is found on mount and becomes the group's `aria-labelledby` — clicking it focuses the first segment, which carries that `id`. Each segment is an `<input>` with `role="spinbutton"`, its own name (`labels.hour`…), `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and an `aria-valuetext` (`labels.empty` while empty), and `inputmode="numeric"` so a phone opens its number pad. The separators are text hidden from screen readers, so the group reads as one time. `describedBy` and `invalid` go on every segment.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | Moves through the segments, then out of the field. |
| <kbd>←</kbd> / <kbd>→</kbd> | Previous or next segment. |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Steps the segment, wrapping round; the minutes by `step`. An empty segment starts at its first value, or its last going down. |
| <kbd>Home</kbd> / <kbd>End</kbd> | The segment's lowest or highest value. |
| Digits | Fill the segment and move on once no further digit could follow: <kbd>1</kbd> <kbd>4</kbd> gives 14, <kbd>3</kbd> gives 03 at once. |
| <kbd>A</kbd> / <kbd>P</kbd> | Chooses AM or PM in that segment (or the first letter of the locale's words). |
| <kbd>Backspace</kbd> / <kbd>Delete</kbd> | Empties the segment; in an empty one, goes back to the previous segment. |
| Paste | A whole time (`17:45`) pasted into any segment fills them all. |

The segment names and the empty word are built-in English: `labels` replaces them — see [languages](/en/nebula/languages).
