/** The demo of nebula's TimeField, by registry name. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { Field, FieldDescription, FieldLabel, fieldIds, TimeField, type TimeFieldLabels } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** The segments' names in French; English is nebula's default. */
function segmentLabels(lang: Lang): Partial<TimeFieldLabels> {
  return lang === 'fr'
    ? { hour: 'Heures', minute: 'Minutes', second: 'Secondes', dayPeriod: 'Matin ou après-midi', empty: 'Vide' }
    : {}
}

function timeField(lang: Lang): TemplateResult {
  const opens = fieldIds()
  const alarm = fieldIds()
  const time = signal('09:30')
  return html`<div class="flex w-full max-w-xs flex-col gap-6">
    ${Field({
      ids: opens,
      children: () => html`
        ${FieldLabel({ children: say(lang, 'Opens at', 'Ouverture') })}
        ${TimeField({
          id: opens.control,
          name: 'opens',
          describedBy: opens.describedBy,
          locale: lang === 'fr' ? 'fr-CH' : 'en-US',
          min: '08:00',
          max: '12:00',
          step: 15,
          value: time,
          onValueChange: (value) => time(value),
          labels: segmentLabels(lang),
        })}
        ${FieldDescription({
          children: () =>
            time() === ''
              ? say(lang, 'Between 8:00 and 12:00.', 'Entre 8 h et 12 h.')
              : say(lang, `Posts opens=${time()}.`, `Envoie opens=${time()}.`),
        })}
      `,
    })}
    ${Field({
      ids: alarm,
      children: () => html`
        ${FieldLabel({ children: say(lang, 'Alarm, to the second', 'Alarme, à la seconde') })}
        ${TimeField({
          id: alarm.control,
          name: 'alarm',
          describedBy: alarm.describedBy,
          locale: lang === 'fr' ? 'fr-CH' : 'en-US',
          hourCycle: 12,
          granularity: 'second',
          defaultValue: '06:45:00',
          labels: segmentLabels(lang),
        })}
      `,
    })}
  </div>`
}

export const TIME_FIELD: Record<string, Demo> = {
  'time-field': timeField,
}
