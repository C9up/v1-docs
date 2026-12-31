# Calendar

A month grid for picking one day or a span of days. It stands on `Date` and `Intl` alone: month lengths and leap years come from `Date`, month and weekday names from `Intl.DateTimeFormat` in the `locale` you give it, so a French page shows French names with no translation table to maintain.

Every date it hands back is local midnight. A cell means "this day", not "this instant", and mixing the two is how a date picker ends up off by one west of UTC: `new Date("2026-03-14")` parses as UTC midnight, which is already the 13th in New York. Build dates with `new Date(2026, 2, 14)`, or pass them through `startOfDay`.

The grid shows the weeks the month touches, four to six. `fixedWeeks` keeps six, so the height never changes between months — useful in a popover that should not jump as you page through.

```sh
ream nebula:add calendar
```

Organism · `organisms/Calendar.ts` · [Button](/en/nebula/components/button)

## Usage

<Demo name="calendar" />

```ts
import { signal } from '@c9up/aurora'
import { Calendar } from '@c9up/nebula'

const date = signal<Date | undefined>(new Date())

Calendar({
  value: date,
  onValueChange: date,
  class: 'rounded-lg border',
  captionLayout: 'dropdown',
})
```

In single mode the calendar draws the `value` it is given and reports a click through `onValueChange`. Without a `value`, or while it reads `undefined`, the calendar keeps the clicked day itself. Clicking the selected day again keeps it selected: `onValueChange` always hands back a `Date`.

`captionLayout: 'dropdown'` replaces the month title with a month and a year dropdown. Each one is a native `<select>`, laid invisibly over its label.

## Examples

### A range

`mode: 'range'` picks a span in two clicks, and the calendar holds the span itself:

```ts
Calendar({
  mode: 'range',
  onRangeChange: (range) => {
    if (range.to !== undefined) book(range.from, range.to)
  },
})
```

`onRangeChange` fires on both clicks — after the first, `to` is absent. While only one end is fixed, the band follows the pointer, so the user sees the span before closing it. A second click *before* the first one starts the span again rather than turning it inside out: someone who clicks the 3rd after the 10th almost always meant to start over. Clicking the same day twice makes a one-day span, and a click after a complete span starts a new one.

### Holding the span yourself

```ts
import { signal } from '@c9up/aurora'
import { type DateRange } from '@c9up/nebula'

const stay = signal<DateRange | undefined>(undefined)

Calendar({ mode: 'range', range: stay, onRangeChange: stay })
```

`DateRange` is `{ from, to? }`: the half-open state is part of the type, because it is what the preview draws against. A `range` that reads `undefined` hands the drawing back to the calendar's own span.

### Several months

```ts
Calendar({ mode: 'range', numberOfMonths: 2, range: stay, onRangeChange: stay })
```

<Demo name="calendar-months" />

`numberOfMonths` draws that many months side by side on a wide screen and stacked on a narrow one, under one pair of arrows that pages them all together. Each month is its own `role="grid"` named by its own title, and the keyboard crosses from one month to the next: <kbd>→</kbd> on the last day of November lands on 1 December in the next grid, and the view pages only when the cursor leaves the months on screen. A day that a neighbouring month on screen already shows is not drawn twice, so every date is one button. With `captionLayout` dropdowns, each month has its own; `min` and `max` stop the arrows at the last month shown.

### Several days

```ts
Calendar({
  mode: 'multiple',
  values: days,
  onValuesChange: days,
  minSelected: 1,
  maxSelected: 5,
})
```

<Demo name="calendar-multiple" />

A click picks a day or drops it, and `onValuesChange` receives the whole list, in click order. `values` and `defaultValues` hold it the way `value` and `defaultValue` hold a day. react-day-picker names the limits on the count `min` and `max`; here those two already bound the dates, as they do on [DatePicker](/en/nebula/components/date-picker), so the counts are `minSelected` and `maxSelected`. At `maxSelected` the days not picked are disabled, and the keyboard moves between the picked ones; at `minSelected` a picked day stays.

### A day of your own

```ts
import { Calendar, CalendarDayButton } from '@c9up/nebula'

Calendar({
  components: {
    DayButton: (props) =>
      CalendarDayButton({
        ...props,
        children: [props.day.date.getDate(), props.day.outside ? null : html`<span>$100</span>`],
      }),
  },
})
```

<Demo name="calendar-day-button" />

`components.DayButton` replaces the button in every cell, as in react-day-picker and shadcn; the "price under the day" example is the code above, with weekends at a different price. It receives `day` (`{ date, displayMonth, outside }`), `modifiers` (`selected`, `today`, `outside`, `disabled`, `focused`, `range_start`, `range_middle`, `range_end`), the event handlers, `tabIndex`, `ariaLabel` and `locale`. The modifiers are read live: read them inside a template accessor, and they follow the selection. `CalendarDayButton` is the default button; pass it the props whole, with your own `children`, and the focus ring, range band and keyboard keep working. A button of your own that does not go through `CalendarDayButton` has to carry `tabIndex` as its `tabindex`, call `onFocus`, `onBlur` and `onClick`, honour `disabled`, and set a `data-cursor` attribute while `tabIndex` reads `0`: the calendar finds the day to focus by it, and the arrows move nothing without it. Text under the number is dimmed and small through `[&>span]` on the button.

### Ruling days out

```ts
import { addMonths, isSameDay } from '@c9up/nebula'

Calendar({
  value: day,
  onValueChange: day,
  min: new Date(),
  max: addMonths(new Date(), 3),
  disabled: (date) =>
    date.getDay() === 0 || date.getDay() === 6 || holidays.some((holiday) => isSameDay(holiday, date)),
})
```

`disabled` also takes react-day-picker's matchers, alone or in a list: a `Date`, a list of dates, a span `{ from, to }` (ends included, in either order), `{ before }`, `{ after }`, `{ after, before }` (strictly between), `{ dayOfWeek: [0, 6] }` and a function:

```ts
Calendar({
  disabled: [{ dayOfWeek: [0, 6] }, new Date(2026, 11, 25), { from: new Date(2026, 6, 1), to: new Date(2026, 6, 14) }, isHoliday],
})
```

`matchesDate(date, matcher)` is the same test, exported by `organisms/Calendar.ts`.

`min` and `max` compare days, not instants — `new Date()` at 3 pm still allows today. A ruled-out day is dimmed and can be neither clicked nor chosen from the keyboard.

### Where it opens

The first month shown is the one holding `defaultValue`, then `defaultRange.from`, then `defaultMonth`, then today. `value` is not consulted, so a calendar driven by `value` alone opens on the current month; give it `defaultMonth` when the value lies elsewhere:

```ts
Calendar({ value: day, onValueChange: day, defaultMonth: new Date(2026, 11, 1) })
```

### Month and year dropdowns

```ts
Calendar({ value: day, onValueChange: day, captionLayout: 'dropdown-years', min: new Date(2020, 0, 1) })
```

`'dropdown'` shows both dropdowns, `'dropdown-months'` only the month one, `'dropdown-years'` only the year one; the other part stays plain text. The years run from `min` to `max`. Without `min` they start a hundred years back, without `max` they end this year. The arrows stop at the same months.

### Language and the first day of the week

```ts
Calendar({
  value: day,
  onValueChange: day,
  locale: 'fr-CH',
  labels: {
    previousMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    monthDropdown: 'Choisir le mois',
    yearDropdown: 'Choisir l’année',
  },
})
```

`locale` names the months and weekdays and picks the first day of the week, read from `Intl.Locale` where the engine exposes it and Monday otherwise — on the server with no `locale` too. `weekStartsOn` overrides it: `0` is Sunday, `1` Monday.

```ts
Calendar({ value: day, onValueChange: day, weekStartsOn: 0 })
```

### The react-day-picker props shadcn's examples use

| react-day-picker | nebula |
|---|---|
| `showOutsideDays` | `showOutsideDays`, default `true`; `false` leaves the outside cells empty. With several months, a day the next month shows is left empty either way. |
| `captionLayout` | Same values: `'label'`, `'dropdown'`, `'dropdown-months'`, `'dropdown-years'`. |
| `weekStartsOn` | Same, `0` to `6`; the default is the locale's first day. |
| `showWeekNumber` | `showWeekNumber`: a column of ISO week numbers, each counted on the row's Thursday. react-day-picker numbers by the locale; nebula always uses ISO weeks. |
| `fixedWeeks` | Same, default `false`. |
| `numberOfMonths` | Same. `pagedNavigation` and `reverseMonths` are not supported; the arrows move one month. |
| `timeZone` | Not supported, on purpose: every date is local midnight, and a time zone would put the same click on two different days. For a time zone, use [DateTimePicker](/en/nebula/components/date-time-picker). |
| `components.DayButton` | Same, with `CalendarDayButton`. The other `components` (`Root`, `Chevron`, `Day`…) are not replaceable. |

## API

### Calendar

| Prop | Type | Default | Description |
|---|---|---|---|
| `mode` | `'single' \| 'range' \| 'multiple'` | `'single'` | One day, a span in two clicks, or any number of days. Read once, at setup. |
| `value` | `Reactive<Date \| undefined>` | — | The selected day, in `'single'` mode. |
| `defaultValue` | `Date` | — | The day selected at first when `value` reads `undefined`; also places the first month and the keyboard cursor. |
| `values` | `Reactive<readonly Date[] \| undefined>` | — | The selected days, in `'multiple'` mode, in click order. |
| `defaultValues` | `readonly Date[]` | — | The days selected at first when `values` reads `undefined`. |
| `minSelected` | `number` | — | In `'multiple'` mode, the fewest days: a picked day cannot be dropped below it. |
| `maxSelected` | `number` | — | In `'multiple'` mode, the most days: at it, the other days are disabled. |
| `range` | `Reactive<DateRange \| undefined>` | — | The selected span, in `'range'` mode. |
| `defaultRange` | `DateRange` | — | The span the calendar starts with when it holds the span itself. |
| `defaultMonth` | `Date` | the current month | The month shown first, and the day the keyboard cursor starts on, when there is no `defaultValue` or `defaultRange` — those two take precedence. |
| `min` | `Date` | — | Days before this one are ruled out. |
| `max` | `Date` | — | Days after this one are ruled out. |
| `disabled` | `DateMatcher \| readonly DateMatcher[]` | — | Rules out days — a date, a list, a span, `before`, `after`, `dayOfWeek` or a function. |
| `numberOfMonths` | `number` | `1` | Months side by side, stacked on a small screen, under one navigation. |
| `showOutsideDays` | `boolean` | `true` | Draw the neighbouring months' days at the grid's edges. |
| `showWeekNumber` | `boolean` | `false` | A column of ISO week numbers. |
| `components` | `{ DayButton?: (props: CalendarDayButtonProps) => Child }` | — | Replaces the button in every day's cell. |
| `weekStartsOn` | `number` | the locale's first day, Monday where it cannot be read | `0` Sunday … `6` Saturday. |
| `captionLayout` | `'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years'` | `'label'` | The month title, or dropdowns to jump to a month, a year, or both. |
| `fixedWeeks` | `boolean` | `false` | Always six weeks, so the height never changes. |
| `locale` | `string` | the browser's | Month and weekday names, the full date each day announces, the first day of the week. |
| `labels` | `Partial<CalendarLabels>` | `{ previousMonth: 'Previous month', nextMonth: 'Next month', monthDropdown: 'Choose the Month', yearDropdown: 'Choose the Year' }` | The accessible names of the month arrows and the dropdowns. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |
| `onValueChange` | `(date: Date) => void` | — | A day was chosen, in `'single'` mode. Local midnight. |
| `onValuesChange` | `(dates: Date[]) => void` | — | A click in `'multiple'` mode, with the list after it. |
| `onRangeChange` | `(range: DateRange) => void` | — | A click in `'range'` mode — on both clicks, `to` absent after the first. |

`DateRange` is `{ readonly from: Date; readonly to?: Date }`. `CalendarLabels` is `{ previousMonth: string; nextMonth: string; monthDropdown: string; yearDropdown: string; weekNumber?: string }`, where `weekNumber` (default `'Week'`) names the week-number column.

### CalendarDayButton

`CalendarDayButton(props: CalendarDayButtonProps)` is the default day button. `CalendarDayButtonProps` is `{ day: CalendarDay; modifiers: DayModifiers; locale?; class?: Reactive<string>; children?: Slot; ariaLabel?; tabIndex?: Reactive<number>; disabled?: Reactive<boolean>; onClick?; onFocus?; onBlur?; onPointerEnter? }`, with `CalendarDay` `{ date; displayMonth; outside }`. `children` defaults to the day of the month.

### Date helpers

The date maths the calendar uses, exported for code that has to agree with it:

| Function | Returns |
|---|---|
| `startOfDay(date: Date): Date` | Local midnight of that day — the form every calendar date takes. |
| `isSameDay(a: Date, b: Date): boolean` | Whether two dates fall on the same day, whatever their time. |
| `addDays(date: Date, days: number): Date` | Through the `Date` constructor, so the 32nd of March is the 1st of April and a daylight-saving day still counts as one. |
| `addMonths(date: Date, months: number): Date` | Clamped to the target month: 31 January plus one month is 28 February, not 3 March. |
| `monthGrid(month: Date, weekStartsOn: number, fixedWeeks = true): Date[]` | The days of the weeks covering `month`: 42 with `fixedWeeks`, else only the weeks the month touches. |

The span rules live in the same file as pure functions — `nextRange(current, date)`, the span after a click, and `rangePosition(date, range, end)`, where a day sits in a span (a `RangePosition`: `'single' | 'start' | 'end' | 'middle' | 'none'`). `organisms/Calendar.ts` exports them; the package does not.

## Accessibility

With several months, each month is its own grid, labelled by its own heading. The days form a `role="grid"` labelled by the month heading, and that heading is `aria-live="polite"`, so paging announces the new month. Weekday headers are `role="columnheader"`, written in two letters and named by the full weekday. Each day is a `role="gridcell"` holding a `<button>` named by its full date in `locale` ("Saturday, 14 March 2026"), with `aria-selected` on the chosen days and `aria-current="date"` on today; a ruled-out day is a disabled button. The month arrows and the dropdowns carry their `labels`.

One day is in the tab order, so <kbd>Tab</kbd> leaves the grid instead of walking through thirty-one buttons. It is the keyboard cursor while the cursor's month is on screen and its day can be chosen, and otherwise the first day on screen that can; a month with no such day has no day in the tab order. The cursor starts where the first month does: on `defaultValue`, `defaultRange.from` or `defaultMonth`, else today; a `value` alone does not move it. Arrowing across a month boundary pages the grid, and focus follows the cursor. The month arrows and the dropdowns page the view without moving the cursor.

| Key | Action |
|---|---|
| <kbd>←</kbd> / <kbd>→</kbd> | Previous / next day. |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Same weekday, previous / next week. |
| <kbd>Page Up</kbd> / <kbd>Page Down</kbd> | Same day, previous / next month, clamped to the month's length. |
| <kbd>Home</kbd> / <kbd>End</kbd> | First / last day of the week. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Chooses the focused day. |

A disabled day cannot take the focus, so the keys pass over it, as in react-day-picker. The arrows go on in the same direction, by day or by week, through a whole disabled month if need be. <kbd>Home</kbd> and <kbd>End</kbd> stop on the enabled day nearest the end of the week. <kbd>Page Up</kbd> and <kbd>Page Down</kbd> take the nearest enabled day of the month they reach, or of a later one when the whole month is disabled (up to twelve months). Where there is nothing to reach, past `min` or `max` for instance, the focus stays where it is.

In range mode the keyboard gets no preview: the span appears on <kbd>Enter</kbd>, since a band following the cursor would announce a selection that has not happened.

The month and weekday names follow `locale`; the names of the arrows and the dropdowns do not, and `labels` replaces them — see [languages](/en/nebula/languages).
