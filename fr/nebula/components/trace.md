# Trace

Les étapes qu'un agent a suivies pour répondre : une ligne par étape, avec une icône, un titre et un détail facultatif. Une étape peut se déplier pour montrer ce qu'elle a produit : la sortie d'une commande, le raisonnement, les sources lues.

Une ligne a un statut. `running` fait miroiter le titre, `error` passe la ligne en rouge, `pending` l'atténue. Sans statut, l'étape est terminée.

Une étape qui se déplie est un [Collapsible](/fr/nebula/components/collapsible). Son panneau glisse à l'ouverture et à la fermeture : il mesure sa hauteur à chaque bascule et reste affiché jusqu'à la fin de l'animation de fermeture. Une étape ouverte au premier rendu s'affiche d'un coup, sans animation.

```sh
ream nebula:add trace
```

Molécule · `molecules/Trace.ts` · [Collapsible](/fr/nebula/components/collapsible)

## Utilisation

<Demo name="trace" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  ArrowUpRightIcon,
  Bubble,
  BubbleContent,
  Button,
  CircleAlertIcon,
  CircleCheckIcon,
  CodeBlock,
  CodeBlockContent,
  GlobeIcon,
  LoaderCircleIcon,
  Message,
  MessageContent,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const reasoning =
  'La CI installe avec un lockfile figé : l’installation s’arrête quand package.json et pnpm-lock.yaml ne concordent pas. Je dois voir ce qu’a changé le dernier commit, puis reproduire l’installation.'
const tools = [
  { command: 'pnpm --version', output: '10.18.0' },
  {
    command: 'git diff --stat HEAD~1 -- package.json pnpm-lock.yaml',
    output: ' package.json | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)',
  },
  {
    command: 'pnpm install --frozen-lockfile',
    error: 'ERR_PNPM_OUTDATED_LOCKFILE  Cannot install with "frozen-lockfile" because pnpm-lock.yaml is not up to date with package.json',
  },
]
const sources = [
  { url: 'https://pnpm.io/cli/install#--frozen-lockfile', title: 'pnpm install | pnpm.io' },
  { url: 'https://pnpm.io/continuous-integration', title: 'Continuous Integration | pnpm.io' },
]

// Où en est la réponse : 0 réflexion, 1 à 3 chaque commande lancée,
// 4 lecture des sources, 5 écrite.
const step = signal(5)
const busy = (): boolean => step() < 5
// Chaque ligne ne se redessine que quand sa propre phase change.
const phase = (at: number) => memo(() => (step() < at ? 'hidden' : step() === at ? 'running' : 'done'))
const thinking = phase(0)
const toolPhases = tools.map((_, index) => phase(index + 1))
const sourcesPhase = phase(4)
// Le raisonnement est ouvert pendant qu'il tourne, puis se ferme, sauf si le lecteur a choisi.
const thoughtOpen = signal<boolean | undefined>(undefined)
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  thoughtOpen(undefined)
  step(0)
  timers = [1800, 2500, 3400, 4600, 5600].map((at, index) => setTimeout(() => step(index + 1), at))
}

const thinkingRow = (): TemplateResult =>
  TraceCollapsible({
    open: () => thoughtOpen() ?? thinking() === 'running',
    onOpenChange: thoughtOpen,
    children: () => html`
      ${TraceCollapsibleTrigger({
        children: TraceLine({
          status: () => (thinking() === 'running' ? 'running' : undefined),
          children: html`
            ${TraceIcon({ children: () => (thinking() === 'running' ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()) })}
            ${TraceTitle({ children: () => (thinking() === 'running' ? 'Réflexion' : 'Réflexion : 5 s') })}
          `,
        }),
      })}
      ${TraceCollapsibleContent({ class: 'whitespace-pre-wrap', children: reasoning })}
    `,
  })

const toolRow = (index: number): TemplateResult | null => {
  const tool = tools[index]
  const current = toolPhases[index]?.()
  if (tool === undefined || current === undefined || current === 'hidden') return null
  if (current === 'running') {
    return TraceLine({
      status: 'running',
      children: html`
        ${TraceIcon({ children: LoaderCircleIcon({ class: 'animate-spin' }) })}
        ${TraceTitle({ children: `Exécution de ${tool.command}` })}
      `,
    })
  }
  const failed = tool.error !== undefined
  return TraceCollapsible({
    defaultOpen: index === 1,
    children: () => html`
      ${TraceCollapsibleTrigger({
        children: TraceLine({
          status: failed ? 'error' : undefined,
          children: html`
            ${TraceIcon({ children: failed ? CircleAlertIcon() : CircleCheckIcon() })}
            ${TraceTitle({ children: `${failed ? 'Échec de' : 'Exécuté'} ${tool.command}` })}
          `,
        }),
      })}
      ${TraceCollapsibleContent({
        children: CodeBlock({
          size: 'sm',
          variant: failed ? 'destructive' : 'default',
          children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: tool.error ?? tool.output }),
        }),
      })}
    `,
  })
}

const sourcesRow = (): TemplateResult | null => {
  const current = sourcesPhase()
  if (current === 'hidden') return null
  const running = current === 'running'
  return TraceCollapsible({
    children: () => html`
      ${TraceCollapsibleTrigger({
        children: TraceLine({
          status: running ? 'running' : undefined,
          children: html`
            ${TraceIcon({ children: running ? LoaderCircleIcon({ class: 'animate-spin' }) : GlobeIcon() })}
            ${TraceTitle({ children: running ? `Consulte ${sources.length} sources` : `${sources.length} sources consultées` })}
          `,
        }),
      })}
      ${TraceCollapsibleContent({
        children: Trace({
          children: sources.map(
            (source) => html`<a href="${source.url}" target="_blank" rel="noreferrer">${TraceLine({
              children: html`
                ${TraceIcon({ children: GlobeIcon() })}
                ${TraceTitle({ children: html`${source.title}<span class="sr-only"> (s’ouvre dans un nouvel onglet)</span>` })}
                ${TraceIcon({ children: ArrowUpRightIcon() })}
              `,
            })}</a>`,
          ),
        }),
      })}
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
        children: BubbleContent({ children: 'Pourquoi pnpm install échoue-t-il en CI ?' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        ${Trace({
          children: html`
            ${thinkingRow()}
            ${() => toolRow(0)}
            ${() => toolRow(1)}
            ${() => toolRow(2)}
            ${sourcesRow}
          `,
        })}
        ${() =>
          busy()
            ? null
            : html`<p>Le dernier commit a changé une version dans package.json sans mettre à jour pnpm-lock.yaml : l’installation figée échoue donc. Lancez pnpm install en local et committez le lockfile.</p>`}
      `,
    }),
  })}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Rejouer' }))}
</div>`
```

Les pièces dépliables vont dans `() =>` : elles lisent l'état ouvert dans le contexte de `TraceCollapsible` — voir [composition](/fr/nebula/composition).

## Exemples

### Une ligne

```ts
Trace({
  children: TraceLine({
    children: html`
      ${TraceIcon({ children: CircleCheckIcon() })}
      ${TraceTitle({ children: 'Exécuté pnpm --version' })}
      ${TraceDescription({ children: '2 s' })}
    `,
  }),
})
```

`TraceTitle` est coupé à une ligne. `TraceDescription` garde sa largeur et utilise des chiffres tabulaires : les durées s'alignent.

### Une ligne qui sert de lien

Placez la ligne dans votre propre `<a>` ou `<button>`. L'enveloppe reçoit l'anneau de focus, le curseur devient une main, et la ligne s'éclaircit au survol :

```ts
Trace({
  children: html`<a href="https://pnpm.io/continuous-integration">${TraceLine({
    children: html`
      ${TraceIcon({ children: GlobeIcon() })}
      ${TraceTitle({ children: 'Continuous Integration | pnpm.io' })}
    `,
  })}</a>`,
})
```

### Une étape qui se déplie

```ts
TraceCollapsible({
  children: () => html`
    ${TraceCollapsibleTrigger({
      children: TraceLine({
        status: 'error',
        children: html`
          ${TraceIcon({ children: CircleAlertIcon() })}
          ${TraceTitle({ children: 'Échec de pnpm install' })}
        `,
      }),
    })}
    ${TraceCollapsibleContent({ children: 'ERR_PNPM_OUTDATED_LOCKFILE' })}
  `,
})
```

Le déclencheur ajoute un chevron après son contenu ; il tourne d'un quart quand l'étape est ouverte. Une ligne au statut `error` passe tout le déclencheur en rouge.

### Contrôlé

Un `open` contrôlé vient avec son `onOpenChange` : sans lui, le déclencheur ne pourrait pas fermer l'étape. Un signal est les deux :

```ts
const open = signal(true)

TraceCollapsible({
  open,
  onOpenChange: open,
  children: () => html`…`,
})
```

## API

### Trace

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les lignes et les étapes qui se déplient. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la colonne. |
| `busy` | `Reactive<boolean>` | — | Pose `aria-busy` tant que des étapes arrivent. |
| `id` | `string` | — | L'`id` de l'élément. |
| `dataSlot` | `string` | `'trace'` | Le `data-slot`. Un composant construit sur Trace le renomme : `chain-of-thought`, `plan`… |

### TraceLine

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | Écrit dans `data-status`. `running` fait miroiter le titre, `error` passe la ligne en rouge, `pending` l'atténue. |
| `children` | `Slot` | — | Un `TraceIcon`, un `TraceTitle`, un `TraceDescription` facultatif. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la ligne. |

### TraceIcon, TraceTitle, TraceDescription

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le glyphe, le titre ou le détail. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la pièce. |

`TraceIcon` est `aria-hidden` : le titre dit ce qu'est l'étape. Une icône placée après le titre s'en rapproche un peu.

### TraceCollapsible

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | État contrôlé. Demande `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `defaultOpen` | `boolean` | `false` | État de départ quand il n'est pas contrôlé. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le déclencheur. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la racine. |
| `dataSlot` | `string` | `'trace-collapsible'` | Le `data-slot`. |
| `children` | `Parts` | — | Le déclencheur et le contenu, construits en `() =>`. |

### TraceCollapsibleTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | En général un `TraceLine`. Le chevron le suit. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du bouton. |

### TraceCollapsibleContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Ce que l'étape a produit. |
| `class` | `Reactive<string>` | — | Sur la boîte intérieure, qui porte le filet gauche et le retrait. |

## Accessibilité

Le déclencheur est un `<button>` natif avec `aria-expanded` et `aria-controls`, comme dans [Collapsible](/fr/nebula/components/collapsible). Une étape fermée est `hidden` : hors de l'ordre de tabulation et de l'arbre d'accessibilité. Les icônes sont cachées aux lecteurs d'écran ; donnez à un lien qui ouvre un nouvel onglet une mention visuellement cachée, comme le fait l'exemple.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme l'étape (le clic du bouton natif). |
