# Plan

Les étapes qu'un agent compte suivre, sous un titre qui se déplie. L'en-tête miroite pendant que l'agent écrit ou suit le plan ; chaque étape est une ligne avec son propre statut.

Il repose sur [Trace](/fr/nebula/components/trace) : l'en-tête est la ligne d'un `TraceCollapsible`, les étapes sont des `TraceLine`. Les noms des pièces et leurs props suivent les AI Elements de Vercel (Apache-2.0). Le `PlanTrigger` de Vercel est laissé de côté : toute la ligne d'en-tête est le bouton.

```sh
ream nebula:add plan
```

Organisme · `organisms/Plan.ts` · [Trace](/fr/nebula/components/trace)

## Utilisation

<Demo name="plan" :min-height="380" />

```ts
import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  CircleCheckIcon,
  CircleIcon,
  CircleDotIcon,
  RouteIcon,
  Message,
  MessageContent,
  Plan,
  PlanContent,
  PlanDescription,
  PlanHeader,
  PlanTitle,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const steps = ['Installer @base-ui/react', 'Remplacer les imports Radix', 'Renommer asChild en render', 'Lancer le vérificateur de types']

// L'étape en cours ; steps.length quand toutes sont faites ; un de plus une
// fois la réponse écrite.
const step = signal(steps.length + 1)
const busy = (): boolean => step() <= steps.length
const current = (): number => Math.min(step(), steps.length)
const working = (): boolean => busy() && current() < steps.length
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  step(0)
  timers = [1200, 2400, 3600, 4800, 4900].map((at, index) => setTimeout(() => step(index + 1), at))
}

const stepLine = (title: string, index: number): TemplateResult => {
  const state = (): 'done' | 'running' | 'pending' => (index < current() ? 'done' : index === current() ? 'running' : 'pending')
  return TraceLine({
    status: () => (state() === 'pending' ? 'pending' : state() === 'running' && busy() ? 'running' : undefined),
    children: html`
      ${TraceIcon({ children: () => (state() === 'done' ? CircleCheckIcon() : state() === 'running' ? CircleDotIcon() : CircleIcon()) })}
      ${TraceTitle({ children: title })}
    `,
  })
}

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Migrez les composants de dialogue vers Base UI.' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        ${Plan({
          isStreaming: working,
          defaultOpen: true,
          children: () => html`
            ${PlanHeader({
              children: html`
                ${TraceIcon({ children: RouteIcon() })}
                ${PlanTitle({ children: 'Plan : migrer vers Base UI' })}
                ${PlanDescription({ children: () => `${current()} sur ${steps.length} faites` })}
              `,
            })}
            ${PlanContent({ children: steps.map(stepLine) })}
          `,
        })}
        ${() => (busy() ? null : html`<p>Dialog et AlertDialog sont migrés. Le vérificateur de types passe.</p>`)}
      `,
    }),
  })}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Rejouer' }))}
</div>`
```

`Plan` se construit en `() =>` : son en-tête y lit l'état de diffusion — voir [composition](/fr/nebula/composition).

## Exemples

### Une action

Un bouton ne peut pas se trouver dans un autre bouton : l'en-tête place ses actions à côté de la ligne, par `action` :

```ts
PlanHeader({
  children: html`${PlanTitle({ children: 'Plan : migrer vers Base UI' })}`,
  action: PlanAction({ children: Button({ size: 'xs', onClick: build, children: 'Construire' }) }),
})
```

### Une description au-dessus des étapes

```ts
PlanContent({
  children: html`<p>Base UI remplace asChild par une prop render.</p>${steps.map(stepLine)}`,
})
```

### Un pied

`PlanFooter` est une rangée après le contenu, affichée que le plan soit ouvert ou fermé.

## API

### Plan

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `isStreaming` | `Reactive<boolean>` | `false` | L'en-tête miroite tant qu'il est vrai, et la racine porte `aria-busy`. |
| `open` | `Reactive<boolean>` | — | État contrôlé. Vient avec `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `defaultOpen` | `boolean` | `false` | État de départ quand il n'est pas contrôlé. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la Trace. |
| `children` | `Parts` | — | L'en-tête, le contenu et le pied, construits en `() =>`. |

### PlanHeader

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | La ligne : un `TraceIcon`, un `PlanTitle`, un `PlanDescription`. |
| `action` | `Slot` | — | À côté du bouton, pas dedans : un `PlanAction`. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la rangée d'en-tête. |

### PlanTitle, PlanDescription

`TraceTitle` et `TraceDescription` sous les noms du plan : `children` et `class`. Le titre est coupé à une ligne ; la description garde sa largeur.

### PlanAction, PlanFooter

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les boutons, ou le contenu du pied. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la boîte. |

### PlanContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les étapes, en général des `TraceLine`. Elles sont placées dans une Trace. |
| `class` | `Reactive<string>` | — | Sur la boîte en retrait. |

## Accessibilité

La ligne d'en-tête est un `<button>` natif avec `aria-expanded` et `aria-controls`, comme dans [Trace](/fr/nebula/components/trace). Un plan fermé est `hidden`. Les icônes sont cachées aux lecteurs d'écran : l'état d'une étape doit aussi passer par ses mots ou par la description (« 2 sur 4 faites »).

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme le plan. |
