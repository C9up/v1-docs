/** The demos of nebula's NumberField, by name. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { Field, FieldDescription, FieldGroup, FieldLabel, fieldIds, NumberField } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** A quantity, a price in CHF and a percentage, in the page's language. */
function numberField(lang: Lang): TemplateResult {
  const locale = say(lang, 'en-US', 'fr-CH')
  const quantity = fieldIds()
  const price = fieldIds()
  const discount = fieldIds()
  const total = signal<number | null>(1234.5)
  return html`<form class="w-full max-w-xs">${FieldGroup({
    children: html`
      ${Field({
        ids: quantity,
        children: () => html`
          ${FieldLabel({ children: say(lang, 'Quantity', 'Quantité') })}
          ${NumberField({
            id: quantity.control,
            name: 'quantity',
            defaultValue: 1,
            min: 1,
            max: 99,
            locale,
            describedBy: quantity.describedBy,
            incrementLabel: say(lang, 'Increase', 'Augmenter'),
            decrementLabel: say(lang, 'Decrease', 'Diminuer'),
          })}
          ${FieldDescription({ children: say(lang, 'Between 1 and 99.', 'Entre 1 et 99.') })}
        `,
      })}
      ${Field({
        ids: price,
        children: () => html`
          ${FieldLabel({ children: say(lang, 'Price', 'Prix') })}
          ${NumberField({
            id: price.control,
            name: 'price',
            value: total,
            onValueChange: (next) => total(next),
            min: 0,
            step: 0.05,
            locale,
            formatOptions: { style: 'currency', currency: 'CHF' },
            describedBy: price.describedBy,
            incrementLabel: say(lang, 'Increase', 'Augmenter'),
            decrementLabel: say(lang, 'Decrease', 'Diminuer'),
          })}
          ${FieldDescription({
            children: () => say(lang, `Posted as ${total() ?? 'nothing'}.`, `Envoyé tel quel : ${total() ?? 'rien'}.`),
          })}
        `,
      })}
      ${Field({
        ids: discount,
        children: () => html`
          ${FieldLabel({ children: say(lang, 'Discount', 'Rabais') })}
          ${NumberField({
            id: discount.control,
            name: 'discount',
            defaultValue: 0.15,
            min: 0,
            max: 1,
            locale,
            formatOptions: { style: 'percent' },
            incrementLabel: say(lang, 'Increase', 'Augmenter'),
            decrementLabel: say(lang, 'Decrease', 'Diminuer'),
          })}
        `,
      })}
    `,
  })}</form>`
}

export const NUMBER_FIELD: Record<string, Demo> = {
  'number-field': numberField,
}
