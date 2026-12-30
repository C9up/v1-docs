# Kanban

Des colonnes de cartes qui passent de l'une à l'autre : un tableau de tâches, un pipeline, une file d'attente. Les cartes se déplacent à la souris, au clavier, et par un menu des colonnes où elles peuvent aller ; chaque pas est annoncé.

Le tableau est une donnée. Une carte désigne sa colonne, et l'ordre de `cards` est l'ordre à l'intérieur de chaque colonne. Une carte dont la colonne n'est pas dans `columns` n'est pas dessinée.

Le tableau est contrôlé. Un dépôt appelle `onMove` avec l'endroit où la carte a été posée, et le tableau ne la déplace jamais lui-même : c'est l'appelant qui met à jour `cards`, tout de suite ou quand le serveur a accepté. Un déplacement que le serveur refuse n'a rien à défaire, puisque rien n'a bougé.

```sh
ream nebula:add kanban
```

Organisme · `organisms/Kanban.ts`

## Utilisation

<Demo name="kanban" />

```ts
import { signal } from '@c9up/aurora'
import { Kanban, type KanbanCard, type KanbanChange, type KanbanColumn } from '@c9up/nebula'

const columns: KanbanColumn[] = [
  { key: 'todo', label: 'À faire' },
  { key: 'doing', label: 'En cours', tone: 'primary' },
  { key: 'done', label: 'Terminé', tone: 'success' },
]

const cards = signal<readonly KanbanCard[]>([
  { key: 'c1', column: 'todo', title: 'E-mails d’accueil', detail: 'Trois brouillons' },
  { key: 'c2', column: 'doing', title: 'Migration du blog' },
])

const moveCard = (list: readonly KanbanCard[], change: KanbanChange): KanbanCard[] => {
  const rest = list.filter((card) => card.key !== change.card.key)
  const found = change.before === null ? -1 : rest.findIndex((card) => card.key === change.before)
  const at = found === -1 ? rest.length : found
  return [...rest.slice(0, at), { ...change.card, column: change.column }, ...rest.slice(at)]
}

Kanban({
  label: 'Tâches du site',
  columns,
  cards,
  onMove: (change) => cards(moveCard(cards(), change)),
})
```

`onMove` reçoit un `KanbanChange` : la `card`, la `column` où elle atterrit, `before` (la clé de la carte devant laquelle elle se pose, `null` en fin de colonne) et `index` (son rang dans cette colonne, à partir de 0). Sans `onMove`, aucune carte ne bouge.

## Exemples

### Une colonne qui refuse des cartes

```ts
Kanban({
  label: 'Mise en ligne',
  columns,
  cards,
  canMove: (card, column) => column.key !== 'done' || card.detail !== undefined,
  onMove,
})
```

`canMove` est interrogé pour chaque autre colonne d'une carte. Une colonne qui la refuse n'a pas d'entrée dans le menu, le clavier la saute, et un glisser vers elle remet la carte en place. Une carte reste toujours dans sa propre colonne.

### Une colonne triée

Quand l'ordre à l'intérieur d'une colonne n'appartient pas au lecteur (il suit une date, une priorité, un nom), `reorder: false` ne laisse choisir que la colonne. Toute la colonne s'allume, aucune place n'y est promise, et `onMove` reçoit `before: null`.

```ts
Kanban({ label: 'File du support', columns, cards, reorder: false, onMove })
```

### Des commandes sur une carte et dans une colonne

`renderCard` remplace le titre et le détail d'une carte. Une carte est un bouton quand on peut la choisir ou la déplacer : mettez les commandes dans `renderActions`, qui se place dans le coin de la carte, à côté de son menu. `renderColumnActions` met des commandes à la fin de l'en-tête d'une colonne, par exemple un bouton qui y ajoute une carte.

```ts
Kanban({
  label: 'Sprint',
  columns,
  cards,
  onMove,
  onActivate: (card) => ouvrirCarte(card.key),
  renderColumnActions: (column) =>
    Button({ variant: 'outline', size: 'sm', onClick: () => ajouterCarte(column().key), children: '+' }),
})
```

Les commandes placées dans une carte appartiennent à l'appelant : les touches tapées dedans ne déplacent pas la carte.

### Compteurs, tons, tailles

Le `tone` d'une colonne est une pastille colorée avant son libellé, et `count` est le nombre à côté, pour une colonne qui porte plus de cartes que celles données. `columnClass` règle les classes de chaque colonne, sa largeur d'abord. `listClass` règle la hauteur de chaque liste de cartes : par défaut `max-h-[40rem]`, et la liste défile seule ; `listClass: ''` laisse les colonnes prendre toute leur hauteur dans une page qui défile déjà.

`moveMenu: false` retire le menu de chaque carte, pour une application qui propose la même chose dans un menu à elle, par `renderActions`.

### Langue

```ts
Kanban({
  label: 'Tâches du site',
  columns,
  cards,
  onMove,
  labels: {
    keyboardHint: 'Les flèches vont de carte en carte. Entrée ouvre une carte, Espace la prend.',
    grabbed: '{title} pris. Les flèches le déplacent, Entrée le pose, Échap le remet.',
    moved: '{title} : {column}, {position} sur {count}.',
    movedColumn: '{title} : {column}.',
    dropped: '{title} déplacé vers {column}.',
    cancelled: '{title} remis en place.',
    empty: 'Aucune carte',
    move: 'Déplacer {title}',
    moveTo: 'Déplacer vers',
  },
})
```

Les mots que le tableau écrit lui-même viennent de `labels` ; `{title}`, `{column}`, `{position}` et `{count}` y sont remplacés — voir [langues](/fr/nebula/languages). Les noms des colonnes et des cartes sont le texte de l'appelant : écrivez-les dans la langue de la page.

## API

### Kanban

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — | Le nom accessible du tableau. Obligatoire. |
| `columns` | `Reactive<readonly KanbanColumn[]>` | — | Les colonnes, de gauche à droite. Obligatoire. |
| `cards` | `Reactive<readonly KanbanCard[]>` | — | Les cartes. Leur ordre est leur ordre dans chaque colonne. Obligatoire. |
| `reorder` | `boolean` | `true` | `false` quand l'ordre à l'intérieur d'une colonne n'appartient pas au lecteur : seule la colonne se choisit. |
| `moveMenu` | `boolean` | `true` | Le menu qui déplace une carte sans la glisser. |
| `labels` | `Partial<KanbanLabels>` | en anglais | Les mots que le tableau écrit lui-même. |
| `class` | `Reactive<string>` | — | Fusionné aux classes de la racine. |
| `columnClass` | `string` | — | Classes de chaque colonne, sa largeur d'abord. |
| `listClass` | `string` | `'max-h-[40rem]'` | Classes de chaque liste de cartes : sa hauteur. `''` laisse les colonnes prendre toute leur hauteur dans une page qui défile déjà. |
| `canMove` | `(card: KanbanCard, column: KanbanColumn) => boolean` | toute colonne | Si une carte peut aller dans une autre colonne. |
| `onMove` | `(change: KanbanChange) => void` | — | Une carte déposée ailleurs. Sans lui, aucune carte ne bouge. |
| `onActivate` | `(card: KanbanCard) => void` | — | Une carte choisie : cliquée, ou Entrée dessus. |
| `renderCard` | `(card: ReadSignal<KanbanCard>) => Child` | titre et détail | Le contenu d'une carte, à la place de son titre et de son détail. |
| `renderActions` | `(card: ReadSignal<KanbanCard>) => Child` | — | Commandes dans le coin d'une carte, à côté de son menu. |
| `renderColumnActions` | `(column: ReadSignal<KanbanColumn>) => Child` | — | Commandes à la fin de l'en-tête d'une colonne. |

`KanbanColumn` vaut `{ key, label, tone?, count? }`. `KanbanCard` vaut `{ key, column, title, detail?, movable? }`, avec `movable: false` pour une carte qui reste à sa place. `KanbanPlace` vaut `{ column, before }`. `KanbanChange` est un `KanbanPlace` avec `card` et `index`. `KanbanTone` vaut `'default' | 'primary' | 'success' | 'warning' | 'danger' | 'muted'` : un sens chacun, l'application y range ses propres états.

`KanbanLabels` et ses valeurs par défaut en anglais :

| Clé | Défaut | Remplacements |
|---|---|---|
| `keyboardHint` | `Arrow keys go from card to card. Enter opens one, Space picks it up.` | — |
| `grabbed` | `{title} picked up. Arrow keys move it, Enter drops it, Escape puts it back.` | `{title}` |
| `moved` | `{title}: {column}, {position} of {count}.` | `{title}`, `{column}`, `{position}`, `{count}` |
| `movedColumn` | `{title}: {column}.` | `{title}`, `{column}` (avec `reorder: false`) |
| `dropped` | `{title} moved to {column}.` | `{title}`, `{column}` |
| `cancelled` | `{title} put back.` | `{title}` |
| `empty` | `No cards` | — |
| `move` | `Move {title}` | `{title}` |
| `moveTo` | `Move to` | — |

## Comportement au toucher

Un tableau est surtout fait de cartes : une carte ne doit pas arrêter un doigt qui défile. Sur un écran tactile, un doigt posé sur une carte pendant un quart de seconde (250 ms) la prend, avec une courte vibration quand l'appareil en a une. Un doigt qui bouge de plus de 8 pixels avant cela défile, comme partout dans la page, et la carte n'est pas prise.

Une fois tenue, une copie de la carte suit le doigt et une ligne marque l'endroit où elle atterrirait. Près d'un bord de la colonne, du tableau ou de la page, ce qui est tenu fait défiler cette partie. Lever le doigt dépose la carte à l'endroit de la ligne. Si la carte atterrirait hors du tableau, ou dans une colonne qui la refuse, la lever la remet en place.

Le menu d'une carte marche sur tous les appareils sans la tenir : c'est le moyen de la déplacer quand on ne veut pas de doigt sur le tableau.

## Accessibilité

Le tableau est un `role="group"` nommé par `label`. Chaque colonne est un `role="group"` nommé par son en-tête, et chaque liste de cartes un `role="list"`. Une carte qu'on peut choisir ou déplacer est un `role="button"` nommé par son titre et son détail, et décrit par l'indication clavier. Le tableau n'a qu'un arrêt de tabulation : la carte où était le clavier, sinon la première. <kbd>Tab</kbd> quitte le tableau. Une zone live annonce chaque prise, pas, dépôt et annulation.

| Touche | Action |
|---|---|
| <kbd>↑</kbd> / <kbd>↓</kbd> | Carte précédente / suivante de la colonne. |
| <kbd>←</kbd> / <kbd>→</kbd> | La carte de même rang dans la colonne précédente / suivante qui en a, ou sa dernière. |
| <kbd>Début</kbd> / <kbd>Fin</kbd> | Première / dernière carte de la colonne. |
| <kbd>Entrée</kbd> | Choisit la carte (`onActivate`). |
| <kbd>Espace</kbd> | Prend une carte déplaçable ; choisit les autres. |

Pendant qu'une carte est prise :

| Touche | Action |
|---|---|
| <kbd>↑</kbd> / <kbd>↓</kbd> | Une place plus haut / plus bas dans sa colonne. Rien avec `reorder: false`. |
| <kbd>←</kbd> / <kbd>→</kbd> | Le même rang dans la colonne précédente / suivante qui l'accepte. Dans une page écrite de droite à gauche, les flèches sont inversées. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | La pose : `onMove`, ou rien quand elle est revenue à sa place. |
| <kbd>Échap</kbd> / <kbd>Tab</kbd> | La remet en place. |

Le focus suit la carte dans sa nouvelle colonne, même quand le serveur décide d'abord. Une carte avec un menu l'ouvre par <kbd>Entrée</kbd> ou <kbd>Espace</kbd> sur son bouton, et les touches du menu s'y appliquent.

À la souris, un appui qui bouge de 4 pixels prend la carte, le relâchement la dépose, et <kbd>Échap</kbd> pendant le glisser la remet en place. Un glisser qui finit sur la carte n'est pas un clic.
