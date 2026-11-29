# Chain of Thought

Une ligne de résumé qui se déplie sur les étapes suivies par un agent. Le résumé dit ce qui s'est passé, par exemple « Recherche en 3 étapes ». Chaque étape est une ligne ; une étape qui a un détail (un journal, des résultats de recherche) se déplie pour le montrer.

Il repose sur [Trace](/fr/nebula/components/trace) : le résumé est un `TraceCollapsible`, chaque étape un `TraceLine`. Les noms des pièces et leurs props suivent les AI Elements de Vercel (Apache-2.0).

```sh
ream nebula:add chain-of-thought
```

Organisme · `organisms/ChainOfThought.ts` · [Trace](/fr/nebula/components/trace), [Badge](/fr/nebula/components/badge)

## Utilisation

<Demo name="chain-of-thought" :min-height="360" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  ArrowUpRightIcon,
  Bubble,
  BubbleContent,
  Button,
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
  CircleCheckIcon,
  CodeBlock,
  CodeBlockContent,
  GlobeIcon,
  LoaderCircleIcon,
  Message,
  MessageContent,
  Trace,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const results = [
  { title: 'Image component | nextjs.org', url: 'https://nextjs.org/docs/app/api-reference/components/image' },
  { title: 'Build cache | vercel.com', url: 'https://vercel.com/docs/deployments/troubleshoot-a-build' },
]
const files = ['next.config.ts', 'scripts/optimize-images.ts']

// 0 à 2 : cette étape tourne. 3 : la réponse est écrite.
const step = signal(3)
const busy = (): boolean => step() < 3
const phase = (at: number) => memo(() => (step() < at ? 'hidden' : step() === at ? 'running' : 'done'))
const phases = [phase(0), phase(1), phase(2)]
// Ouvert pendant les étapes, sauf si le lecteur a choisi.
const open = signal<boolean | undefined>(undefined)
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  open(undefined)
  step(0)
  timers = [900, 1800, 2700].map((at, index) => setTimeout(() => step(index + 1), at))
}

const titles = [
  ['Lecture du journal de build de dpl_8Kx2', 'Journal de build de dpl_8Kx2 lu'],
  ['Recherche sur le web : next.js image cache key', 'Recherché sur le web : next.js image cache key'],
  ['Recherche dans le code : cacheKey', 'Recherché dans le code : cacheKey'],
]
const details = [
  () =>
    CodeBlock({
      size: 'sm',
      children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: 'install    41s\ncompile    38s\nimages   3m 52s' }),
    }),
  () =>
    Trace({
      children: results.map(
        (result) => html`<a href="${result.url}" target="_blank" rel="noreferrer">${TraceLine({
          children: html`
            ${TraceIcon({ children: GlobeIcon() })}
            ${TraceTitle({ children: html`${result.title}<span class="sr-only"> (s’ouvre dans un nouvel onglet)</span>` })}
            ${TraceIcon({ children: ArrowUpRightIcon() })}
          `,
        })}</a>`,
      ),
    }),
  () =>
    ChainOfThoughtSearchResults({
      children: files.map((file) => ChainOfThoughtSearchResult({ class: 'font-mono', children: file })),
    }),
]

const stepRow = (index: number): TemplateResult | null => {
  const current = phases[index]?.()
  const title = titles[index]
  const detail = details[index]
  if (current === undefined || current === 'hidden' || title === undefined || detail === undefined) return null
  if (current === 'running') {
    return ChainOfThoughtStep({ status: 'active', icon: LoaderCircleIcon({ class: 'animate-spin' }), label: title[0] })
  }
  return ChainOfThoughtStep({ icon: CircleCheckIcon(), label: title[1], defaultOpen: index === 0, children: detail() })
}

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Pourquoi le déploiement du checkout est-il si lent ?' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        ${ChainOfThought({
          open: () => open() ?? busy(),
          onOpenChange: open,
          children: () => html`
            ${ChainOfThoughtHeader({
              status: () => (busy() ? 'running' : undefined),
              icon: () => (busy() ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()),
              children: () => (busy() ? 'Recherche en cours' : 'Recherche en 3 étapes'),
            })}
            ${ChainOfThoughtContent({ children: html`${() => stepRow(0)}${() => stepRow(1)}${() => stepRow(2)}` })}
          `,
        })}
        ${() =>
          busy()
            ? null
            : html`<p>L’optimisation des images prend près de quatre minutes, car sa clé de cache contient le hash du commit. Basez plutôt la clé sur le dossier des images.</p>`}
      `,
    }),
  })}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Rejouer' }))}
</div>`
```

`ChainOfThought` se construit en `() =>` : son en-tête et son contenu y lisent l'état ouvert — voir [composition](/fr/nebula/composition).

## Exemples

### Statuts d'une étape

Donnez à chaque étape son `status` et écrivez son libellé au temps qui va avec.

| Étape | `status` | Libellé |
|---|---|---|
| En cours | `'active'` | Recherche de … |
| À venir | `'pending'` | Rechercher … |
| Terminée | `'complete'` (par défaut) | … recherché |
| En échec | `'error'` | Échec de la recherche de … |

```ts
ChainOfThoughtStep({ status: 'error', icon: CircleAlertIcon(), label: 'Échec de la lecture du journal de build' })
```

### Résultats de recherche

Passez les résultats en enfants de l'étape : elle se déplie pour les montrer.

```ts
ChainOfThoughtStep({
  icon: GlobeIcon(),
  label: 'Recherché sur le web',
  description: '2 résultats',
  children: ChainOfThoughtSearchResults({
    children: results.map((result) => ChainOfThoughtSearchResult({ children: new URL(result.url).hostname })),
  }),
})
```

### Une image

```ts
ChainOfThoughtStep({
  label: 'Frise du build dessinée',
  children: ChainOfThoughtImage({ caption: 'Les images prennent 3 min 52 sur 4 min 51', children: html`<img src="/timeline.png" alt="Frise du build" />` }),
})
```

## API

### ChainOfThought

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | État contrôlé. Vient avec `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `defaultOpen` | `boolean` | `false` | État de départ quand il n'est pas contrôlé. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la Trace. |
| `children` | `Parts` | — | L'en-tête et le contenu, construits en `() =>`. |

### ChainOfThoughtHeader

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | `'Chain of Thought'` | Le résumé. |
| `icon` | `Slot` | étincelles | Le glyphe avant le résumé. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | `running` fait miroiter le résumé, `error` le passe en rouge. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du bouton. |

### ChainOfThoughtContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les étapes. Elles sont placées dans une Trace. |
| `class` | `Reactive<string>` | — | Sur la boîte en retrait. |

### ChainOfThoughtStep

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Slot` | — | Ce que l'étape a fait. |
| `description` | `Slot` | — | Un détail après le libellé : une durée, un nombre. |
| `icon` | `Slot` | un point | Le glyphe avant le libellé. |
| `status` | `Reactive<'complete' \| 'active' \| 'pending' \| 'error'>` | `'complete'` | Écrit dans le `data-status` de la ligne : `active` devient `running`. |
| `children` | `Slot` | — | Ce que l'étape a produit. S'il est donné, l'étape se déplie pour le montrer. |
| `defaultOpen` | `boolean` | `false` | Si une étape avec enfants démarre ouverte. |
| `class` | `Reactive<string>` | — | Sur la ligne, ou sur l'étape qui se déplie. |

### ChainOfThoughtSearchResults, ChainOfThoughtSearchResult

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les résultats, ou le texte d'un résultat. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la rangée, ou du Badge. |

Un résultat est un [Badge](/fr/nebula/components/badge) secondaire.

### ChainOfThoughtImage

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | L'image, ou un graphique. |
| `caption` | `Reactive<string \| undefined>` | — | Écrite dans un `<figcaption>`. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du `<figure>`. |

## Accessibilité

Le résumé et chaque étape qui se déplie sont des `<button>` natifs avec `aria-expanded` et `aria-controls`, comme dans [Trace](/fr/nebula/components/trace). Un panneau fermé est `hidden`. Les icônes sont cachées aux lecteurs d'écran : les libellés disent ce que chaque étape a fait, écrivez-les en entier. Dans un chat, la réponse est dans le journal du [MessageScroller](/fr/nebula/components/message-scroller), qui signale aux lecteurs d'écran qu'elle est en cours d'écriture.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme le résumé ou une étape. |
