/** The demos of nebula's Calendar beyond one month and one day, and the pickers' months. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { Calendar, CalendarDayButton, DatePicker, DateRangePicker } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

const localeOf = (lang: Lang): string => (lang === 'fr' ? 'fr-CH' : 'en-GB')

const labelsOf = (lang: Lang) =>
  lang === 'fr'
    ? {
        previousMonth: 'Mois précédent',
        nextMonth: 'Mois suivant',
        monthDropdown: 'Choisir le mois',
        yearDropdown: 'Choisir l’année',
        weekNumber: 'Semaine',
        dialog: 'Choisir une date',
      }
    : {}

function calendarMonths(lang: Lang): TemplateResult {
  const range = signal<{ from: Date; to?: Date } | undefined>({
    from: new Date(2026, 5, 12),
    to: new Date(2026, 5, 17),
  })
  return Calendar({
    mode: 'range',
    numberOfMonths: 2,
    defaultMonth: new Date(2026, 5, 1),
    range,
    onRangeChange: (next) => range(next),
    class: 'rounded-lg border',
    locale: localeOf(lang),
    labels: labelsOf(lang),
  })
}

function calendarMultiple(lang: Lang): TemplateResult {
  const days = signal<Date[]>([new Date(2026, 5, 3), new Date(2026, 5, 9), new Date(2026, 5, 15)])
  return html`<div class="flex flex-col items-start gap-3">
    ${Calendar({
      mode: 'multiple',
      defaultMonth: new Date(2026, 5, 1),
      values: days,
      onValuesChange: (next) => days(next),
      minSelected: 1,
      maxSelected: 5,
      disabled: [{ dayOfWeek: [0, 6] }, { before: new Date(2026, 5, 2) }],
      class: 'rounded-lg border',
      locale: localeOf(lang),
      labels: labelsOf(lang),
    })}
    <p class="text-sm text-muted-foreground">
      ${() =>
        say(lang, `${days().length} of 5 days chosen.`, `${days().length} jours choisis sur 5.`)}
    </p>
  </div>`
}

function calendarDayButton(lang: Lang): TemplateResult {
  return Calendar({
    defaultMonth: new Date(2026, 5, 1),
    class: 'rounded-lg border [--cell-size:--spacing(11)]',
    locale: localeOf(lang),
    labels: labelsOf(lang),
    components: {
      DayButton: (props) => {
        const date = props.day.date
        const weekend = date.getDay() === 0 || date.getDay() === 6
        return CalendarDayButton({
          ...props,
          children: [
            date.getDate(),
            props.day.outside ? null : html`<span>${weekend ? '$220' : '$100'}</span>`,
          ],
        })
      },
    },
  })
}

function datePickerMonths(lang: Lang): TemplateResult {
  return DatePicker({
    name: 'due',
    numberOfMonths: 2,
    class: 'w-[212px]',
    placeholder: say(lang, 'Pick a date', 'Choisir une date'),
    locale: localeOf(lang),
    labels: labelsOf(lang),
  })
}

function dateRangePickerMonths(lang: Lang): TemplateResult {
  return DateRangePicker({
    name: 'stay',
    numberOfMonths: 2,
    class: 'w-[300px]',
    placeholder: say(lang, 'Pick a date range', 'Choisir une période'),
    locale: localeOf(lang),
    labels: { ...labelsOf(lang), ...(lang === 'fr' ? { dialog: 'Choisir une période' } : {}) },
  })
}

export const CALENDAR: Record<string, Demo> = {
  'calendar-months': calendarMonths,
  'calendar-multiple': calendarMultiple,
  'calendar-day-button': calendarDayButton,
  'date-picker-months': datePickerMonths,
  'date-range-picker-months': dateRangePickerMonths,
}
