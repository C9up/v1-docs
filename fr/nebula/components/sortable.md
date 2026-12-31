# Sortable

Une liste à ordonner par ses poignées, au doigt, à la souris ou aux flèches du clavier : les étapes d'une tâche, les champs d'un formulaire, des favoris. Pour des cartes qui passent d'une colonne à l'autre, voir [Kanban](/fr/nebula/components/kanban).

La liste est contrôlée. Un déplacement appelle `onMove` avec les deux rangs, et la liste ne déplace jamais rien elle-même : c'est l'appelant qui met à jour `items`, tout de suite ou quand le serveur a accepté. Un déplacement que le serveur refuse n'a rien à défaire, puisque rien n'a bougé.

```sh
ream nebula:add sortable
```

Organisme · `organisms/Sortable.ts`

## Utilisation

<Demo name="sortable" />

```ts
import { signal } from '@c9up/aurora'
import { moveItem, Sortable } from '@c9up/nebula'

const steps = signal<readonly { id: string; name: string }[]>([
  { id: 's1', name: 'Écrire le plan' },
  { id: 's2', name: 'Réunir les chiffres' },
  { id: 's3', name: 'Demander une relecture' },
])

Sortable({
  label: 'Étapes',
  items: steps,
  itemKey: (step) => step.id,
  itemLabel: (step) => step.name,
  onMove: ({ from, to }) => steps(moveItem(steps(), from, to)),
})
```

`onMove` reçoit l'élément (`item`), le rang qu'il quitte (`from`) et celui qu'il prend (`to`), comptés à partir de 0. `moveItem(list, from, to)` rend la liste dans son nouvel ordre, sans modifier celle qu'on lui donne.

## Exemples

### Ce qu'une ligne montre

`renderItem` dessine ce qui suit la poignée. Il reçoit l'élément sous forme de signal : lu dans une fonction, il tient la ligne à jour quand l'élément change.

```ts
import { html } from '@c9up/aurora'

Sortable({
  label: 'Étapes',
  items: steps,
  itemKey: (step) => step.id,
  itemLabel: (step) => step.name,
  renderItem: (step) => html`<a href="${() => `/etapes/${step().id}`}">${() => step().name}</a>`,
  itemClass: 'border-b py-1',
  onMove,
})
```

Seule la poignée se saisit : une ligne peut donc contenir des liens, des champs et des boutons.

### Enregistrer l'ordre sur un serveur

```ts
Sortable({
  label: 'Étapes',
  items: steps,
  itemKey: (step) => step.id,
  itemLabel: (step) => step.name,
  onMove: async ({ from, to }) => {
    const next = moveItem(steps(), from, to)
    if (await saveOrder(next.map((step) => step.id))) steps(next)
  },
})
```

La ligne reste à sa place tant que `items` ne change pas. Le nouveau rang est annoncé, et le focus revient sur la poignée, quand la liste montre le déplacement, jusqu'à cinq secondes après la demande.

### Langue

```ts
Sortable({
  label: 'Étapes',
  items: steps,
  itemKey: (step) => step.id,
  itemLabel: (step) => step.name,
  onMove,
  labels: {
    handle: 'Déplacer {label}',
    keyboardHint: 'Les flèches haut et bas déplacent l’élément, Début et Fin aussi.',
    moved: '{label} : {position} sur {count}.',
  },
})
```

Les mots que la liste écrit elle-même viennent de `labels` ; `{label}`, `{position}` et `{count}` y sont remplacés — voir [langues](/fr/nebula/languages).

## API

### Sortable

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | — | Le nom accessible de la liste. Obligatoire. |
| `items` | `Reactive<readonly T[]>` | — | Les éléments, dans leur ordre. Obligatoire. |
| `itemKey` | `(item: T) => string` | — | Reconnaît un élément d'un déplacement à l'autre. Obligatoire. |
| `itemLabel` | `(item: T) => string` | — | Nomme un élément : lu avec sa poignée, et annoncé quand il bouge. Obligatoire. |
| `onMove` | `(change: SortableChange<T>) => void` | — | Un élément a été posé ailleurs. Obligatoire. |
| `renderItem` | `(item: ReadSignal<T>) => Child` | son nom | Ce qu'une ligne montre après sa poignée. |
| `disabled` | `Reactive<boolean>` | `false` | Laisse l'ordre tel qu'il est. |
| `labels` | `Partial<SortableLabels>` | anglais | Les mots que la liste écrit elle-même. |
| `class` | `Reactive<string>` | — | Ajoutée aux classes de la racine. |
| `itemClass` | `string` | — | Les classes de chaque ligne. |

`SortableChange<T>` vaut `{ item, from, to }`.

`SortableLabels` et ses valeurs anglaises par défaut :

| Clé | Défaut | Repères |
|---|---|---|
| `handle` | `Move {label}` | `{label}` |
| `keyboardHint` | `Arrow up and arrow down move the item, Home and End too.` | — |
| `moved` | `{label}: {position} of {count}.` | `{label}`, `{position}`, `{count}` |

## Au doigt

Une poignée répond au doigt tout de suite, sans appui long. Partout ailleurs sur une ligne, le doigt fait défiler la page comme d'habitude. Une copie de la ligne suit le doigt, un trait marque où elle se poserait, et près d'un bord la liste, ou la page, défile. Au-delà d'un bout de la liste, la ligne se pose à ce bout.

## Accessibilité

La liste est un `role="list"` nommé par `label`. Chaque poignée est un bouton qui porte le nom de son élément, décrit par l'aide au clavier. Une zone annoncée donne le nouveau rang une fois l'élément déplacé, quel que soit le moyen ; un déplacement refusé ne dit rien.

| Touche | Action |
|---|---|
| <kbd>↑</kbd> / <kbd>↓</kbd> | Monte / descend l'élément d'un rang. |
| <kbd>Début</kbd> / <kbd>Fin</kbd> | L'envoie au début / à la fin de la liste. |
| <kbd>Échap</kbd> | Pendant un glissé, remet la ligne à sa place. |

Chaque appui est un déplacement complet : il n'y a pas de mode à ouvrir ni à quitter, et la touche opposée l'annule. Le focus reste sur la poignée de l'élément déplacé.
