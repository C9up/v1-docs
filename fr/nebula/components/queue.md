# Queue

La liste de tâches d'un agent, en sections qui se déplient : ce qui reste à faire, et ce qui est fait. La tâche en cours miroite pendant que l'agent travaille.

Il repose sur [Trace](/fr/nebula/components/trace) : une section est un `TraceCollapsible`, une tâche un `TraceLine`. Les tâches restent une liste (`<ul>`, `<li>`) : un lecteur d'écran dit combien il y en a. Les noms des pièces et leurs props suivent les AI Elements de Vercel (Apache-2.0). La liste de Vercel défile d'elle-même ; celle de nebula non — placez-la dans une [ScrollArea](/fr/nebula/components/scroll-area) s'il le faut.

```sh
ream nebula:add queue
```

Organisme · `organisms/Queue.ts` · [Trace](/fr/nebula/components/trace), [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="queue" :min-height="380" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  ListChecksIcon,
  Bubble,
  BubbleContent,
  Button,
  CircleCheckIcon,
  CircleIcon,
  CircleDotIcon,
  ListTodoIcon,
  Message,
  MessageContent,
  Queue,
  QueueItem,
  QueueItemContent,
  QueueItemIndicator,
  QueueList,
  QueueSection,
  QueueSectionContent,
  QueueSectionLabel,
  QueueSectionTrigger,
} from '@c9up/nebula'

const todos = [
  'Ajouter une variante sombre aux jetons du thème',
  'Lire le thème depuis un cookie',
  'Ajouter un interrupteur à la page des réglages',
  'Vérifier le contraste des graphiques',
]
type Todo = { content: string; index: number }

// La tâche en cours ; todos.length quand toutes sont faites ; un de plus une
// fois la réponse écrite.
const step = signal(todos.length + 1)
const round = signal(0)
const busy = (): boolean => step() <= todos.length
const current = (): number => Math.min(step(), todos.length)
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  round(round() + 1)
  step(0)
  timers = [1400, 2800, 4200, 5600, 5700].map((at, index) => setTimeout(() => step(index + 1), at))
}

const all = todos.map((content, index) => ({ content, index }))
const pending = memo(() => all.filter((todo) => todo.index >= current()))
const completed = memo(() => all.filter((todo) => todo.index < current()))
const hasPending = memo(() => pending().length > 0)
const hasCompleted = memo(() => completed().length > 0)

const item = (todo: Todo): TemplateResult => {
  const inProgress = todo.index === current()
  const done = todo.index < current()
  return QueueItem({
    status: () => (inProgress && busy() ? 'running' : undefined),
    children: html`
      ${QueueItemIndicator({ children: done ? CircleCheckIcon() : inProgress ? CircleDotIcon() : CircleIcon() })}
      ${QueueItemContent({ children: todo.content })}
    `,
  })
}
const section = (list: () => Todo[], label: string, icon: () => TemplateResult) =>
  QueueSection({
    children: () => html`
      ${QueueSectionTrigger({ children: QueueSectionLabel({ count: () => list().length, label, icon: icon() }) })}
      ${QueueSectionContent({ children: QueueList({ children: () => list().map(item) }) })}
    `,
  })

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Ajoutez le mode sombre à la page des réglages.' }),
      }),
    }),
  })}
  ${() => {
    round()
    return Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${Queue({
            children: html`
              ${() => (hasPending() ? section(pending, 'à faire', ListTodoIcon) : null)}
              ${() => (hasCompleted() ? section(completed, 'terminées', ListChecksIcon) : null)}
            `,
          })}
          ${() => (busy() ? null : html`<p>Le mode sombre est en place. L’interrupteur se trouve dans Réglages, Apparence.</p>`)}
        `,
      }),
    })
  }}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Rejouer' }))}
</div>`
```

`QueueSection` se construit en `() =>` : son déclencheur et son contenu y lisent l'état ouvert — voir [composition](/fr/nebula/composition).

## Exemples

### Statuts d'une tâche

| Tâche | Section | Indicateur | Statut du `QueueItem` |
|---|---|---|---|
| À faire | À faire | `CircleIcon` (par défaut) | aucun |
| En cours | À faire | un glyphe de votre choix | `'running'` pendant que l'agent travaille |
| Terminée | Terminées | `QueueItemIndicator({ completed: true })` dessine une coche | aucun |

### Actions et pièces jointes

Les actions s'affichent quand la tâche est survolée ou contient le focus, et toujours sur un écran tactile. Donnez-leur un `label` : ce sont des boutons d'icône.

```ts
QueueItem({
  children: html`
    ${QueueItemIndicator()}
    ${QueueItemContent({ children: 'Vérifier le contraste des graphiques' })}
    ${QueueItemDescription({ children: 'Page des graphiques' })}
    ${QueueItemActions({ children: QueueItemAction({ label: 'Supprimer', onClick: remove, children: XIcon() }) })}
  `,
  attachment: QueueItemAttachment({
    children: html`${QueueItemImage({ src: '/charts.png' })}${QueueItemFile({ children: 'contraste.md' })}`,
  }),
})
```

## API

### Queue

Un `Trace` au `data-slot` `queue` : `children` (les `QueueSection`) et `class`.

### QueueSection

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | État contrôlé. Vient avec `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `defaultOpen` | `boolean` | `true` | État de départ quand il n'est pas contrôlé. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la section. |
| `children` | `Parts` | — | Le déclencheur et le contenu, construits en `() =>`. |

### QueueSectionTrigger, QueueSectionContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Un `QueueSectionLabel`, ou une `QueueList`. |
| `class` | `Reactive<string>` | — | Sur le bouton, ou sur la boîte en retrait. |

### QueueSectionLabel

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | — | Le nom de la section. |
| `count` | `Reactive<number \| undefined>` | — | Écrit avant le libellé : « 2 à faire ». |
| `icon` | `Slot` | — | Un glyphe avant le texte. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la ligne. |

### QueueList

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les `QueueItem`, dans un `<ul>`. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la liste. |

### QueueItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | La ligne : un indicateur, le contenu, une description, des actions. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | Le statut de la ligne. |
| `attachment` | `Slot` | — | Sous la ligne : un `QueueItemAttachment`. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du `<li>`. |

### QueueItemIndicator

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `completed` | `Reactive<boolean>` | `false` | Une coche si vrai, un cercle vide sinon. |
| `children` | `Slot` | — | Un autre glyphe. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la boîte d'icône. |

### QueueItemContent, QueueItemDescription

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | La tâche, ou un détail après elle. |
| `completed` | `Reactive<boolean>` | `false` | Barre le texte. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du titre ou de la description. |

### QueueItemActions, QueueItemAttachment, QueueItemFile

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les boutons, les éléments joints, ou un nom de fichier. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la boîte. |

### QueueItemAction

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | — | Le nom du bouton, lu par un lecteur d'écran. |
| `children` | `Slot` | — | Le glyphe. |
| `onClick` | `(event: MouseEvent) => void` | — | Appelé au clic. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le bouton. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du bouton. |

### QueueItemImage

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `src` | `Reactive<string>` | — | L'image. |
| `alt` | `Reactive<string>` | `''` | Vide par défaut : le texte de la tâche dit ce qu'elle est. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la vignette. |

## Accessibilité

La ligne de chaque section est un `<button>` natif avec `aria-expanded` et `aria-controls`. Les tâches sont un `<ul>` de `<li>` : un lecteur d'écran annonce la liste et sa longueur. Les glyphes sont cachés aux lecteurs d'écran : l'état d'une tâche vient de sa section. Une action est un bouton d'icône nommé par son `label` ; elle n'est jamais visible seulement au survol, puisqu'elle s'affiche aussi au focus et sur écran tactile.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme une section, ou lance une action. |
| <kbd>Tab</kbd> | Passe à la section ou à l'action suivante. |
