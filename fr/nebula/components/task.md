# Task

Un travail que fait un agent, et ses étapes, sous une ligne qui se déplie. Écrivez le titre au présent tant qu'une étape tourne, au passé quand toutes sont faites. Plusieurs tâches se suivent.

Il repose sur [Trace](/fr/nebula/components/trace) : la tâche est un `TraceCollapsible`, chaque étape un `TraceLine`. Les noms des pièces et leurs props suivent les AI Elements de Vercel (Apache-2.0).

```sh
ream nebula:add task
```

Organisme · `organisms/Task.ts` · [Trace](/fr/nebula/components/trace)

## Utilisation

<Demo name="task" :min-height="360" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  CircleCheckIcon,
  LoaderCircleIcon,
  Message,
  MessageContent,
  Task,
  TaskContent,
  TaskItem,
  TaskTrigger,
  Trace,
} from '@c9up/nebula'

const tasks = [
  {
    title: ['Recherche des fichiers du projet', 'Fichiers du projet trouvés'],
    steps: [
      ['Recherche de generateMetadata', 'generateMetadata recherché'],
      ['Lecture de app/layout.tsx', 'app/layout.tsx lu'],
      ['Lecture de app/page.tsx', 'app/page.tsx lu'],
    ],
  },
  {
    title: ['Mise à jour des métadonnées', 'Métadonnées mises à jour'],
    steps: [
      ['Modification de app/layout.tsx', 'app/layout.tsx modifié'],
      ['Modification de app/page.tsx', 'app/page.tsx modifié'],
    ],
  },
]
// Chaque tâche s'écrit une fois par étape finie : 4 états, puis 3. Puis la réponse.
const starts = [0, 4]
const step = signal(7)
const round = signal(0)
const busy = (): boolean => step() < 7
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  round(round() + 1)
  step(0)
  timers = [900, 1800, 2700, 3600, 4500, 5400, 6300].map((at, index) => setTimeout(() => step(index + 1), at))
}

const taskRow = (index: number): TemplateResult | null => {
  const item = tasks[index]
  const start = starts[index]
  if (item === undefined || start === undefined) return null
  const done = (): number => Math.min(step() - start, item.steps.length)
  const stepStatus = (at: number): 'running' | 'error' | undefined => (at < done() ? undefined : busy() ? 'running' : 'error')
  const status = (): 'running' | 'error' | undefined => {
    const shown = item.steps.slice(0, done() + 1).map((_, at) => stepStatus(at))
    return shown.includes('error') ? 'error' : shown.includes('running') ? 'running' : undefined
  }
  // Ouvert pendant qu'elle tourne, sauf si le lecteur a choisi.
  const open = signal<boolean | undefined>(undefined)
  return Task({
    open: () => open() ?? status() === 'running',
    onOpenChange: open,
    children: () => html`
      ${TaskTrigger({
        status,
        icon: () => (status() === 'running' ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()),
        title: () => item.title[done() < item.steps.length ? 0 : 1] ?? '',
      })}
      ${TaskContent({
        children: () =>
          item.steps
            .slice(0, done() + 1)
            .map((line, at) => TaskItem({ status: stepStatus(at), children: (at < done() ? line[1] : line[0]) ?? '' })),
      })}
    `,
  })
}
const shown = starts.map((start) => memo(() => step() >= start))

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Ajoutez les métadonnées Open Graph à la page d’accueil.' }),
      }),
    }),
  })}
  ${() => {
    round()
    return Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${Trace({ children: html`${() => (shown[0]?.() ? taskRow(0) : null)}${() => (shown[1]?.() ? taskRow(1) : null)}` })}
          ${() =>
            busy()
              ? null
              : html`<p>Valeurs Open Graph par défaut ajoutées dans app/layout.tsx, et un titre, une description et une image pour la page d’accueil dans app/page.tsx.</p>`}
        `,
      }),
    })
  }}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Rejouer' }))}
</div>`
```

`Task` se construit en `() =>` : son déclencheur et son contenu y lisent l'état ouvert — voir [composition](/fr/nebula/composition).

## Exemples

### Statut

Déduisez le statut de la tâche de ses étapes.

| Étapes | `status` | Titre |
|---|---|---|
| Une étape tourne encore | `'running'` | Mise à jour des métadonnées |
| Une étape a échoué | `'error'` | Échec de la mise à jour des métadonnées |
| Toutes les étapes sont faites | aucun | Métadonnées mises à jour |

### Un fichier dans une étape

```ts
TaskItem({ icon: FileTextIcon(), children: html`${TaskItemFile({ children: 'app/page.tsx' })} lu` })
```

### Une étape qui sert de lien

Placez l'étape dans votre propre `<a>`, comme une ligne de [Trace](/fr/nebula/components/trace#une-ligne-qui-sert-de-lien) :

```ts
html`<a href="/files/app/page.tsx">${TaskItem({ children: 'app/page.tsx lu' })}</a>`
```

## API

### Task

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | État contrôlé. Vient avec `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `defaultOpen` | `boolean` | `true` | État de départ quand il n'est pas contrôlé : une tâche montre ses étapes. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la Trace. |
| `children` | `Parts` | — | Le déclencheur et le contenu, construits en `() =>`. |

### TaskTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `title` | `Reactive<string>` | — | Ce que fait ou a fait la tâche. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | `running` fait miroiter le titre, `error` le passe en rouge. |
| `icon` | `Slot` | — | Un glyphe avant le titre. |
| `children` | `Slot` | — | Remplace l'icône et le titre dans la ligne. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes du bouton. |

### TaskContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les `TaskItem`. Ils sont placés dans une Trace. |
| `class` | `Reactive<string>` | — | Sur la boîte en retrait. |

### TaskItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Ce que l'étape a fait. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | Le statut de la ligne. |
| `icon` | `Slot` | — | Un glyphe avant le texte. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la ligne. |

### TaskItemFile

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le nom du fichier. |
| `class` | `Reactive<string>` | — | Fusionné avec les classes de la pastille. |

## Accessibilité

La ligne de la tâche est un `<button>` natif avec `aria-expanded` et `aria-controls`, comme dans [Trace](/fr/nebula/components/trace). Une tâche fermée est `hidden`. Les icônes sont cachées aux lecteurs d'écran ; le temps du titre dit si la tâche tourne ou est finie.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme la tâche. |
