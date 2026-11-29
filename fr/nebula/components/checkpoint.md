# Checkpoint

Un point de la conversation où vous pouvez revenir. C'est un [Marker](/fr/nebula/components/marker) après un tour, avec un bouton Restaurer. Restaurer garde ce tour et retire tous les messages qui le suivent.

Les parties et leurs props suivent les AI Elements de Vercel (licence Apache 2.0).

```sh
ream nebula:add checkpoint
```

Organisme · `organisms/Checkpoint.ts` · [Marker](/fr/nebula/components/marker) · [Button](/fr/nebula/components/button) · [Tooltip](/fr/nebula/components/tooltip)

## Utilisation

<Demo name="checkpoint" :min-height="320" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  Checkpoint,
  CheckpointTrigger,
  Message,
  MessageContent,
} from '@c9up/nebula'

const turns: { mine: boolean; text: string; checkpoint?: string }[] = [
  { mine: true, text: 'Renommez le composant button en action.' },
  { mine: false, text: 'Button est renommé en Action dans components/ui/button.tsx.', checkpoint: 'Button renommé' },
  { mine: true, text: 'Mettez la documentation à jour.' },
  { mine: false, text: 'La page Button parle maintenant d’Action.' },
]
// Le nombre de tours affichés : restaurer garde les tours jusqu'au point de reprise.
const count = signal(turns.length)
const busy = signal(false)
const shown = turns.map((_, index) => memo(() => count() > index))
let timer: ReturnType<typeof setTimeout> | undefined

const next = (): void => {
  const sent = count()
  if (sent >= turns.length) return
  count(sent + 1)
  busy(true)
  timer = setTimeout(() => {
    count(sent + 2)
    busy(false)
  }, 600)
}

const asked = (text: string): TemplateResult =>
  Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({ align: 'end', variant: 'muted', composed: true, children: BubbleContent({ children: text }) }),
    }),
  })

const turn = (index: number): TemplateResult | null => {
  const entry = turns[index]
  if (entry === undefined) return null
  if (entry.mine) return asked(entry.text)
  const mark = entry.checkpoint
  return html`
    ${Message({ children: MessageContent({ children: html`<p>${entry.text}</p>` }) })}
    ${
      mark === undefined
        ? null
        : Checkpoint({
            children: html`${mark}${() =>
              index < count() - 1
                ? CheckpointTrigger({
                    label: `Revenir à ${mark}`,
                    onClick: () => {
                      clearTimeout(timer)
                      busy(false)
                      count(index + 1)
                    },
                    children: 'Restaurer',
                  })
                : null}`,
          })
    }
  `
}

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${turns.map((_, index) => html`${() => (shown[index]?.() ? turn(index) : null)}`)}
  ${() =>
    busy() || count() >= turns.length
      ? null
      : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: next, children: 'Continuer' })}
</div>`
```

La restauration vous revient : gardez les messages jusqu'à ce tour et retirez le reste. Le bouton ne s'affiche que sur un point de reprise suivi d'autres tours.

## Exemples

### Une icône et une infobulle

```ts
Checkpoint({
  children: html`
    ${CheckpointIcon({})}
    Button renommé
    ${CheckpointTrigger({ tooltip: 'Ramène la conversation à ce point', onClick: restore, children: 'Restaurer' })}
  `,
})
```

`CheckpointIcon` est un marque-page par défaut. L'infobulle se place sous le bouton, alignée sur son début.

## API

### Checkpoint

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le libellé, un `CheckpointIcon` avant et un `CheckpointTrigger` après. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du marqueur. |

### CheckpointIcon

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Child` | un marque-page | Le glyphe. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la boîte. |

### CheckpointTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le texte du bouton, par exemple « Restaurer ». |
| `variant` | `Reactive<ButtonVariants['variant']>` | `"outline"` | Comme [Button](/fr/nebula/components/button). |
| `size` | `Reactive<ButtonVariants['size']>` | `"xs"` | Comme [Button](/fr/nebula/components/button). |
| `tooltip` | `Child` | — | Une infobulle sous le bouton. |
| `label` | `Reactive<string \| undefined>` | — | `aria-label`. Nommez le point de reprise : « Revenir à Button renommé ». |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le bouton. |
| `onClick` | `(event: MouseEvent) => void` | — | Restaure la conversation. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

## Accessibilité

Le point de reprise est un marqueur avec du texte : il porte `role="status"`, comme l'explique [Marker](/fr/nebula/components/marker). Plusieurs points de reprise ont tous un bouton « Restaurer » : donnez à chacun un `label` qui nomme son point, pour qu'un lecteur d'écran les distingue. L'icône est masquée aux lecteurs d'écran.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Restaure la conversation (le clic du bouton natif). |
