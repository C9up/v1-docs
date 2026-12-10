/** The demo of nebula's Rating, by registry name. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { Field, FieldDescription, FieldLabel, fieldIds, Rating } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function rating(lang: Lang): TemplateResult {
  const ids = fieldIds()
  const score = signal(3.5)
  const number = (value: number): string => value.toLocaleString(lang === 'fr' ? 'fr-CH' : 'en')
  const stars = (value: number, max: number): string =>
    say(
      lang,
      `${number(value)} ${value === 1 ? 'star' : 'stars'} out of ${max}`,
      `${number(value)} ${value < 2 ? 'étoile' : 'étoiles'} sur ${max}`,
    )
  return html`<div class="flex w-full max-w-sm flex-col gap-6">
    ${Field({
      ids,
      children: () => html`
        ${FieldLabel({ children: say(lang, 'Your rating', 'Votre note') })}
        ${Rating({
          name: 'rating',
          id: ids.control,
          labelledBy: ids.label,
          describedBy: ids.describedBy,
          allowHalf: true,
          clearable: true,
          value: score,
          onValueChange: (value) => score(value),
          itemLabel: stars,
        })}
        ${FieldDescription({
          children: () =>
            score() === 0
              ? say(lang, 'No rating yet.', 'Pas encore de note.')
              : say(
                  lang,
                  `${stars(score(), 5)}. Click it again to clear it.`,
                  `${stars(score(), 5)}. Recliquez pour l’effacer.`,
                ),
        })}
      `,
    })}
    <div class="flex items-center gap-2 text-sm">
      ${Rating({
        value: 4.5,
        readOnly: true,
        size: 'sm',
        valueLabel: (value, max) => say(lang, `Rated ${number(value)} out of ${max}`, `Note ${number(value)} sur ${max}`),
      })}
      <span class="text-muted-foreground">${say(lang, '4.5 · 128 reviews', '4,5 · 128 avis')}</span>
    </div>
  </div>`
}

export const RATING: Record<string, Demo> = {
  rating,
}
