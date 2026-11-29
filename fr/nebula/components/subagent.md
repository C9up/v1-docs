# Subagent

Un travail qu'un agent confie à un sous-agent. L'exécution tient sur une ligne, par exemple « Sous-agent de recherche exécuté ». Ouvrez-la pour voir les appels d'outils du sous-agent et ce qu'il a trouvé.

Il repose sur [Trace](/fr/nebula/components/trace) : l'exécution est un `TraceCollapsible`, ses appels d'outils une Trace imbriquée. Un appel qui a une sortie se déplie pour la montrer. Les noms des pièces et leurs props suivent l'`Agent` des AI Elements de Vercel (Apache-2.0), nommé comme la page de shadcn ; un appel d'outil est une ligne avec un statut, et non un élément d'accordéon.

```sh
ream nebula:add subagent
```

Organisme · `organisms/Subagent.ts` · [Trace](/fr/nebula/components/trace), [Badge](/fr/nebula/components/badge), [Code Block](/fr/nebula/components/code-block)

## Utilisation

<Demo name="subagent" :min-height="440" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  CircleCheckIcon,
  CodeBlock,
  CodeBlockContent,
  LoaderCircleIcon,
  Message,
  MessageContent,
  Subagent,
  SubagentContent,
  SubagentHeader,
  SubagentTool,
  SubagentTools,
  Trace,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const commands = [
  { command: 'grep -rn cacheKey scripts', stdout: 'scripts/optimize-images.ts:14:  const cacheKey = process.env.COMMIT_SHA' },
  {
    command: 'sed -n 13,15p scripts/optimize-images.ts',
    stdout: 'const cacheDir = ".next/cache/images"\nconst cacheKey = process.env.COMMIT_SHA\nconst cached = await restoreCache(cacheDir, cacheKey)',
  },
  { command: 'ls public/images | wc -l', stdout: '1240' },
]

// 0 : lancé. 1 à 3 : cette commande tourne. 4 : le rapport. 5 : la réponse.
const step = signal(5)
const round = signal(0)
const busy = (): boolean => step() < 5
const running = (): boolean => step() < 4
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  round(round() + 1)
  step(0)
  timers = [600, 1600, 2600, 3600, 4000].map((at, index) => setTimeout(() => step(index + 1), at))
}
// Chaque ligne ne se redessine que quand sa propre phase change.
const phases = commands.map((_, at) => memo(() => (step() < at + 1 ? 'hidden' : step() === at + 1 ? 'running' : 'done')))
const started = memo(() => step() >= 1)

const toolRow = (index: number): TemplateResult | null => {
  const tool = commands[index]
  const current = phases[index]?.()
  if (tool === undefined || current === undefined || current === 'hidden') return null
  if (current === 'running') return SubagentTool({ status: 'running', title: `Exécution de ${tool.command}` })
  return SubagentTool({
    title: `Exécuté : ${tool.command}`,
    children: CodeBlock({ size: 'sm', children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: tool.stdout }) }),
  })
}
const name = (): string => (running() ? 'Exécution du sous-agent de recherche' : 'Sous-agent de recherche exécuté')
const icon = (): TemplateResult => (running() ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon())

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Pourquoi l’optimisation des images se relance-t-elle à chaque déploiement ?' }),
      }),
    }),
  })}
  ${() => {
    round()
    return Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${() =>
            started()
              ? Subagent({
                  defaultOpen: true,
                  children: () => html`
                    ${SubagentHeader({ name, icon, status: () => (running() ? 'running' : undefined) })}
                    ${SubagentContent({
                      class: 'flex flex-col gap-3',
                      children: html`
                        ${SubagentTools({ children: html`${() => toolRow(0)}${() => toolRow(1)}${() => toolRow(2)}` })}
                        ${() =>
                          running()
                            ? null
                            : html`<p>Le cache est indexé sur le SHA du commit : chaque déploiement le rate et optimise de nouveau les 1 240 images.</p>`}
                      `,
                    })}
                  `,
                })
              : // Rien à ouvrir encore : une simple ligne.
                Trace({
                  children: TraceLine({
                    status: 'running',
                    children: html`${TraceIcon({ children: icon })}${TraceTitle({ children: name })}`,
                  }),
                })}
          ${() =>
            busy()
              ? null
              : html`<p>L’optimisation des images se relance car son cache est indexé sur le SHA du commit, qui change à chaque déploiement. Indexez plutôt le cache sur un hash de public/images : les images inchangées seront sautées.</p>`}
        `,
      }),
    })
  }}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Rejouer' }))}
</div>`
```

`Subagent` se construit en `() =>` : son en-tête et son contenu y lisent l'état ouvert — voir [composition](/fr/nebula/composition).

## Exemples

### États

| L'exécution | `status` | Nom |
|---|---|---|
| Tourne encore, le chat diffuse | `'running'` | Exécution de … |
| Terminée | aucun | … exécuté |
| En échec, ou arrêtée en cours | `'error'` | Échec de … |

Le glyphe d'un `SubagentTool` suit son statut : un indicateur qui tourne pendant l'exécution, une alerte en cas d'échec, une coche une fois fini.

### Détails

Placez en haut la tâche confiée au sous-agent, son modèle dans l'en-tête, et sa durée après le nom :

```ts
Subagent({
  children: () => html`
    ${SubagentHeader({ name: 'Sous-agent de recherche exécuté', model: 'gpt-5-mini', children: TraceDescription({ children: '12 s' }) })}
    ${SubagentContent({
      class: 'flex flex-col gap-3',
      children: html`
        ${SubagentInstructions({ label: 'Consignes', children: 'Trouvez pourquoi l’optimisation des images se relance à chaque déploiement.' })}
        ${SubagentTools({ children: SubagentTool({ title: 'Exécuté : grep -rn cacheKey scripts' }) })}
        ${SubagentOutput({ label: 'Schéma de sortie', schema: '{ cause: string; fix: string }' })}
      `,
    })}
  `,
})
```

## API

### Subagent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | État contrôlé. Vient avec `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `defaultOpen` | `boolean` | `false` | État de départ quand il n'est pas contrôlé. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la Trace. |
| `children` | `Parts` | — | L'en-tête et le contenu, construits en `() =>`. |

### SubagentHeader

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `name` | `Reactive<string>` | — | L'exécution, au temps de son état. |
| `model` | `Reactive<string \| undefined>` | — | Affiché dans un Badge secondaire après le nom. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | `running` fait miroiter le nom, `error` le passe en rouge. |
| `icon` | `Slot` | un robot | Le glyphe avant le nom. |
| `children` | `Slot` | — | Après le nom et le modèle : un `TraceDescription`. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du bouton. |

### SubagentContent, SubagentTools

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu, ou les `SubagentTool` (dans une Trace). |
| `class` | `Reactive<string>` | — | Sur la boîte en retrait, ou sur la Trace. |

### SubagentTool

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `title` | `Slot` | — | L'appel, au temps de son état. |
| `description` | `Slot` | — | Un détail après le titre. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | Absent, l'appel est fini. |
| `icon` | `Slot` | selon le statut | Le glyphe avant le titre. |
| `children` | `Slot` | — | La sortie de l'appel. Si elle est donnée, la ligne se déplie pour la montrer. |
| `defaultOpen` | `boolean` | `false` | Si un appel avec sortie démarre ouvert. |
| `class` | `Reactive<string>` | — | Sur la ligne, ou sur l'appel qui se déplie. |

### SubagentInstructions

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | La tâche confiée au sous-agent. |
| `label` | `Slot` | `'Instructions'` | Le titre au-dessus. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du bloc. |

### SubagentOutput

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `schema` | `Reactive<string>` | — | La forme de ce que renvoie le sous-agent, dans un Code Block. |
| `label` | `Slot` | `'Output Schema'` | Le titre au-dessus. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du bloc. |

## Accessibilité

L'exécution et chaque appel avec sortie sont des `<button>` natifs avec `aria-expanded` et `aria-controls`, comme dans [Trace](/fr/nebula/components/trace). Un panneau fermé est `hidden`. Les glyphes sont cachés aux lecteurs d'écran : le nom et les titres portent l'état dans leurs mots (« Exécution de … », « … exécuté »). Dans un chat, la réponse est dans le journal du [MessageScroller](/fr/nebula/components/message-scroller), qui signale aux lecteurs d'écran qu'elle est en cours d'écriture.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme l'exécution ou un appel d'outil. |
