/** The demo of nebula's DateTimePicker, by registry name. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  DateTimePicker,
  type DateTimePickerLabels,
  Field,
  FieldDescription,
  FieldLabel,
  fieldIds,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** The popup's words in French; English is nebula's default. */
function pickerLabels(lang: Lang): Partial<DateTimePickerLabels> {
  return lang === 'fr'
    ? {
        dialog: 'Choisir une date et une heure',
        previousMonth: 'Mois précédent',
        nextMonth: 'Mois suivant',
        time: 'Heure',
        hour: 'Heures',
        minute: 'Minutes',
        dayPeriod: 'Matin ou après-midi',
        empty: 'Vide',
      }
    : {}
}

function dateTimePicker(lang: Lang): TemplateResult {
  const ids = fieldIds()
  const starts = signal('2026-03-28T10:00:00+01:00')
  return html`<div class="flex w-full max-w-sm flex-col gap-6">
    ${Field({
      ids,
      children: () => html`
        ${FieldLabel({ children: say(lang, 'Meeting starts', 'Début de la réunion') })}
        ${DateTimePicker({
          id: ids.control,
          name: 'starts',
          describedBy: ids.describedBy,
          timeZone: 'Europe/Zurich',
          locale: lang === 'fr' ? 'fr-CH' : 'en-GB',
          step: 15,
          value: starts,
          onValueChange: (value) => starts(value),
          placeholder: say(lang, 'Pick a date and time', 'Choisissez une date et une heure'),
          labels: pickerLabels(lang),
        })}
        ${FieldDescription({
          children: () =>
            starts() === ''
              ? say(lang, 'Zurich time.', 'Heure de Zurich.')
              : say(
                  lang,
                  `Zurich time. Posts ${starts()} — move it to 29 March and the offset follows summer time.`,
                  `Heure de Zurich. Envoie ${starts()} — passez au 29 mars et le décalage suit l’heure d’été.`,
                ),
        })}
      `,
    })}
  </div>`
}

export const DATE_TIME_PICKER: Record<string, Demo> = {
  'date-time-picker': dateTimePicker,
}
