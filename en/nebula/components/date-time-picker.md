# DateTimePicker

A moment — an appointment, a deadline — picked as a day on a [Calendar](/en/nebula/components/calendar) and a time in a [TimeField](/en/nebula/components/time-field), in one popover, in one time zone. The trigger and the popover are [DatePicker](/en/nebula/components/date-picker)'s: a button showing the moment in full through `Intl.DateTimeFormat`, focus back on the button when the popover closes.

The two halves are filled in one go. Picking a day while the time is still empty moves focus to the hours; picking a day once a time is set closes the popover, as in DatePicker. Typing a time never closes it, so the minutes can still be corrected.

```sh
ream nebula:add date-time-picker
```

Organism · `organisms/DateTimePicker.ts` · [Button](/en/nebula/components/button), [Calendar](/en/nebula/components/calendar), [DatePicker](/en/nebula/components/date-picker), [TimeField](/en/nebula/components/time-field)

## Usage

<Demo name="date-time-picker" :min-height="520" />

```ts
import { DateTimePicker } from '@c9up/nebula'

DateTimePicker({ name: 'starts', timeZone: 'Europe/Zurich' })
```

Inside a `<form>`, this posts `starts=2026-03-29T10:00:00+02:00`, or `starts=` while the day or the time is missing.

## Time zones

The day and the time are wall-clock values in `timeZone` — an IANA name, the browser's zone by default — and the value is the instant they name, in ISO 8601 with that zone's offset **on that day**. The offset is worked out from the day chosen, not from today, so a meeting at 10:00 stays at 10:00 when its day moves across a daylight-saving switch:

| Day picked in `Europe/Zurich` | Value |
|---|---|
| 28 March 2026, 10:00 | `2026-03-28T10:00:00+01:00` |
| 29 March 2026, 10:00 (summer time starts) | `2026-03-29T10:00:00+02:00` |
| 24 October 2026, 10:00 | `2026-10-24T10:00:00+02:00` |
| 25 October 2026, 10:00 (summer time ends) | `2026-10-25T10:00:00+01:00` |

Two times are awkward on a switch day, and follow Temporal's `"compatible"` rule. A time the spring switch skips (02:30 in Zurich on 29 March, when clocks go from 02:00 to 03:00) moves forward by the gap, to 03:30. A time the autumn switch repeats (02:30 on 25 October happens twice) takes the earlier of the two, still in summer time.

A `value` written with any offset — `Z`, `+05:30` — is shown on the zone's clock and posted back with the zone's offset. When `timeZone` is given, the trigger names the zone (`CET`, `EDT`), so a reader in another country knows whose 10:00 it is.

`zonedTimeToInstant(date, time, timeZone)` and `toISOWithOffset(instant, timeZone)` are exported, for the server or a test that needs the same conversion.

## Examples

### Following a signal

```ts
import { signal } from '@c9up/aurora'

const starts = signal('2026-03-28T10:00:00+01:00')

DateTimePicker({ timeZone: 'Europe/Zurich', value: starts, onValueChange: starts })
```

Without `value` the picker keeps the moment itself, starting from `defaultValue`. `onValueChange` receives `''` while a half is missing.

### Bounds, step and seconds

```ts
DateTimePicker({
  name: 'starts',
  min: new Date(),
  step: 15,
  granularity: 'second',
  hourCycle: 24,
})
```

`min` and `max` are instants: days outside them cannot be picked, and a time outside them sets `aria-invalid` on the trigger. `step`, `granularity` and `hourCycle` go to the time field.

### With a Form

```ts
import { form } from '@c9up/aurora'

const meeting = form({ initial: { starts: '' }, validate, submit })
const starts = meeting.field('starts')

DateTimePicker({
  name: 'starts',
  timeZone: 'Europe/Zurich',
  value: () => starts.value(),
  onValueChange: (moment) => meeting.set('starts', moment),
  onOpenChange: (open) => { if (!open) starts.markTouched() },
  invalid: () => starts.touched() && starts.error() != null,
})
```

### In another language

```ts
DateTimePicker({
  locale: 'fr-CH',
  placeholder: 'Choisir une date et une heure',
  labels: {
    dialog: 'Choisir une date et une heure',
    previousMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    time: 'Heure',
    hour: 'Heures',
    minute: 'Minutes',
    empty: 'Vide',
  },
})
```

## Before the script

The server renders a native `<input type="datetime-local">` with the same `id` and `name`, holding the value on the zone's clock (`2026-03-29T10:00`), so a form posts before the page is hydrated. What it posts is a wall-clock time **with no offset**: a server receiving `starts=2026-03-29T10:00` reads it in the zone it rendered the field for. Once mounted, the picker takes its place and keeps what was typed into it, with the offset worked out.

## API

### DateTimePicker

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | generated | On the trigger, and on the native input before the script. |
| `name` | `string` | — | The hidden input's `name`. Its value is ISO 8601 with an offset, or empty. |
| `value` | `Reactive<string \| undefined>` | — | The moment, when you hold it: a string `Date` parses, `''` for none. |
| `defaultValue` | `string` | — | The starting moment, when the picker holds it. |
| `timeZone` | `string` | the browser's | The IANA zone the day and the time are read in. |
| `locale` | `string` | the browser's | The trigger's format, the calendar's names, the time field's order. |
| `granularity` | `'minute' \| 'second'` | `'minute'` | `'second'` adds a seconds segment. |
| `hourCycle` | `12 \| 24` | the locale's | Forces a 12- or a 24-hour clock. |
| `step` | `number` | `1` | Minutes the arrows move the minute segment by. |
| `min` | `Date` | — | Earliest moment. |
| `max` | `Date` | — | Latest moment. |
| `placeholder` | `string` | `'Pick a date and time'` | The trigger's text while nothing is chosen. |
| `captionLayout` | `'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years'` | `'label'` | The calendar's title, or dropdowns, as in DatePicker. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the trigger. |
| `required` | `boolean` | `false` | `required` on the native input before the script. |
| `invalid` | `Reactive<boolean>` | `false` | Sets `aria-invalid` on the trigger. |
| `describedBy` | `Reactive<string \| undefined>` | — | Ids of the description and the error. |
| `labelledBy` | `string` | from `<label for>` | Id of the element naming the trigger. |
| `labels` | `Partial<DateTimePickerLabels>` | `{ dialog: 'Choose a date and time', time: 'Time', … }` | The popover's name, the time field's name, and DatePicker's and TimeField's labels. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |
| `onValueChange` | `(value: string) => void` | — | The moment changed: ISO 8601 with an offset, or `''`. |
| `onOpenChange` | `(open: boolean) => void` | — | The popover opened or closed. |

`DateTimePickerLabels` is `DatePickerLabels` and `TimeFieldLabels` together, plus `time: string`, the name shown above the time field.

### Helpers

`zonedTimeToInstant(date: string, time: string, timeZone: string): Date | undefined` — the instant a `YYYY-MM-DD` day and an `HH:mm[:ss]` time name in a zone. `toISOWithOffset(instant: Date, timeZone: string): string` — ISO 8601 with the zone's offset at that instant. `localTimeZone(): string` — the browser's zone.

## Accessibility

The trigger is a `<button>` with `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls` pointing at the popover while it is open. It is named by the field's label followed by the moment it shows (`aria-labelledby`), so a screen reader says "Meeting starts, 28 March 2026 at 10:00". The popover is `role="dialog"` named by `labels.dialog`, not modal: focus can leave it, and leaving it closes it. Inside, the time field is a group named by `labels.time`, with the [TimeField](/en/nebula/components/time-field#accessibility)'s spinbuttons.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> on the trigger | Opens or closes the popover. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | Moves between the month arrows, the grid and the time segments; past either end, focus leaves the popover, which closes. |
| <kbd>Escape</kbd> | Closes the popover and returns focus to the trigger. |
| In the calendar | As in the [Calendar](/en/nebula/components/calendar#accessibility); <kbd>Enter</kbd> picks the day. |
| In the time field | As in the [TimeField](/en/nebula/components/time-field#accessibility). |

The placeholder, the popover's name and every label are built-in English: `placeholder` and `labels` replace them — see [languages](/en/nebula/languages).
