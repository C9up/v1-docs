/** The demo of nebula's Sortable: the steps of a report, put in order by their handles. */

import { signal, type TemplateResult } from '@c9up/aurora'
import { moveItem, Sortable } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

interface Step {
  id: string
  name: string
}

const stepsOf = (lang: Lang): Step[] => [
  { id: 's1', name: say(lang, 'Write the outline', 'Écrire le plan') },
  { id: 's2', name: say(lang, 'Collect the figures', 'Réunir les chiffres') },
  { id: 's3', name: say(lang, 'Draw the charts', 'Dessiner les graphiques') },
  { id: 's4', name: say(lang, 'Ask for a review', 'Demander une relecture') },
]

function sortable(lang: Lang): TemplateResult {
  const steps = signal<readonly Step[]>(stepsOf(lang))
  return Sortable<Step>({
    label: say(lang, 'Steps of the report', 'Étapes du rapport'),
    items: steps,
    itemKey: (step) => step.id,
    itemLabel: (step) => step.name,
    onMove: ({ from, to }) => steps(moveItem(steps(), from, to)),
    class: 'w-full max-w-sm rounded-lg border p-1',
    labels:
      lang === 'fr'
        ? {
            handle: 'Déplacer {label}',
            keyboardHint: 'Les flèches haut et bas déplacent l’élément, Début et Fin aussi.',
            moved: '{label} : {position} sur {count}.',
          }
        : undefined,
  })
}

export const SORTABLE: Record<string, Demo> = {
  sortable,
}
