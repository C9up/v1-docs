# Tree

Un arbre de données, de toute taille : des dossiers, des catégories, un organigramme. shadcn n'a pas d'équivalent : c'est un composant propre à nebula.

[FileTree](/fr/nebula/components/file-tree) est un arbre de parties que la page écrit, pour quelques dizaines d'entrées. `Tree` prend des données : des racines, et une fonction qui donne les enfants d'un nœud, en tableau ou en promesse. Il ne construit que les lignes visibles : les branches ouvertes sont aplaties en une seule liste, et cette liste est une [liste virtuelle](/fr/nebula/virtualization). La démo ci-dessous contient 100 050 nœuds ouverts et construit une quarantaine de lignes.

```sh
ream nebula:add tree
```

Organisme · `organisms/Tree.ts` · `primitives/virtualList.ts`, `primitives/controllable.ts`, `primitives/direction.ts`

## Utilisation

<Demo name="tree" :min-height="400" />

```ts
import { html, signal } from '@c9up/aurora'
import { FolderIcon, FileIcon, Tree } from '@c9up/nebula'

interface Entry {
  path: string
  name: string
  folder: boolean
  children?: Entry[]
}

const roots: Entry[] = await fetch('/api/files').then((r) => r.json())
const selected = signal<ReadonlySet<string>>(new Set())

html`${Tree<Entry>({
  items: roots,
  itemId: (entry) => entry.path,
  childrenOf: (entry) => entry.children,
  textValue: (entry) => entry.name,
  render: (entry) =>
    html`${() => (entry().folder ? FolderIcon({}) : FileIcon({}))}<span>${() => entry().name}</span>`,
  selected,
  onSelectedChange: selected,
  label: 'Fichiers',
})}`
```

## Les données attendues

`items` sont les racines, de la forme que vous voulez. Trois fonctions les lisent :

- `itemId(item)` rend un id stable et unique. Les branches ouvertes et la sélection sont des ensembles de ces ids.
- `childrenOf(item)` rend les enfants du nœud : un tableau, une promesse de tableau, ou `null` (ou `undefined`) pour une feuille.
- `textValue(item)` rend le texte du nœud, utilisé par la recherche au clavier, et affiché quand il n'y a pas de `render`.

L'arbre n'appelle `childrenOf` que pour un nœud qu'il construit. Un accesseur pour `items` doit rendre le même tableau tant que les données ne changent pas. Un nœud qui change est un nouvel objet, comme `each` l'attend : une ligne se redessine quand son nœud est un autre objet, si bien qu'un nœud modifié sur place garde son ancien affichage.

## Des enfants qui se chargent

Quand `childrenOf` rend une promesse, l'arbre la demande une fois par nœud et garde le résultat. Pendant l'attente, la ligne porte `aria-busy="true"`, un indicateur tournant remplace le chevron, et un lecteur d'écran entend « loading » après le nom. Si la promesse échoue, la ligne montre une icône d'alerte, dit « could not load », et une région de statut annonce l'échec. Rouvrir la branche relance la demande. Ces textes se traduisent par `labels`.

Sans `isBranch`, l'arbre appelle `childrenOf` pour chaque nœud qu'il construit, pour savoir s'il a des enfants : avec des promesses, chaque dossier se chargerait en défilant. Donnez `isBranch(item)` et rien ne se charge avant qu'une branche soit ouverte :

```ts
Tree<Entry>({
  items: roots,
  itemId: (entry) => entry.path,
  isBranch: (entry) => entry.folder,
  childrenOf: (entry) => fetch(`/api/files?in=${entry.path}`).then((r) => r.json()),
  textValue: (entry) => entry.name,
  labels: {
    loading: 'chargement',
    error: 'échec du chargement',
    loadFailed: (text) => `Impossible de charger ${text}.`,
  },
})
```

## Branches ouvertes et sélection

Ce sont deux ensembles d'ids, contrôlés ou non. `expanded` et `onExpandedChange` suivent les branches ouvertes, `defaultExpanded` en ouvre sans les contrôler. `selected` et `onSelectedChange` suivent la sélection, `defaultSelected` fixe la première.

`selectionMode` vaut `"single"` par défaut : un clic ou <kbd>Entrée</kbd> choisit une ligne. `"multiple"` permet à un clic ou à <kbd>Espace</kbd> d'ajouter une ligne ou de la retirer. `"none"` désactive la sélection ; <kbd>Entrée</kbd> ouvre ou ferme alors une branche. `onAction` reçoit l'élément d'une ligne cliquée ou activée avec <kbd>Entrée</kbd>, dans tous les modes.

## Ce qu'il ne fait pas

Pas de glisser-déposer : déplacer des nœuds d'une branche à l'autre (un `onMove`) n'est pas fourni. Les lignes ont une seule hauteur, `rowHeight`. Une case à cocher par ligne, avec un parent à moitié coché quand certains de ses enfants le sont, reste à l'application : `render` peut en dessiner une à partir de la sélection.

## API

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | Les racines. |
| `itemId` | `(item: T) => string` | — | Un id stable et unique par nœud. |
| `childrenOf` | `(item: T) => readonly T[] \| PromiseLike<readonly T[]> \| null \| undefined` | — | Les enfants d'un nœud, ou une promesse de ceux-ci. |
| `isBranch` | `(item: T) => boolean` | — | Si un nœud est une branche, sans charger ses enfants. |
| `textValue` | `(item: T) => string` | l'id | Le texte d'un nœud, pour la recherche au clavier et la ligne par défaut. |
| `render` | `(item: () => T, node: () => TreeNode<T>) => Child` | le texte | Le contenu d'une ligne après le chevron. `node()` donne son `level`, son `expanded` et son `status`. |
| `expanded` | `Reactive<ReadonlySet<string> \| undefined>` | — | Les ids des branches ouvertes. Contrôlé. |
| `defaultExpanded` | `ReadonlySet<string>` | vide | Les branches ouvertes au départ. |
| `onExpandedChange` | `(expanded: ReadonlySet<string>) => void` | — | Une branche s'est ouverte ou fermée. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Combien de lignes on peut choisir. |
| `selected` | `Reactive<ReadonlySet<string> \| undefined>` | — | Les ids choisis. Contrôlé. |
| `defaultSelected` | `ReadonlySet<string>` | vide | Les lignes choisies au départ. |
| `onSelectedChange` | `(selected: ReadonlySet<string>) => void` | — | La sélection a changé. |
| `onAction` | `(item: T) => void` | — | Une ligne a été cliquée, ou <kbd>Entrée</kbd> a été pressée dessus. |
| `rowHeight` | `number` | `32` | Hauteur d'une ligne, en pixels. |
| `initialViewport` | `number` | `320` | La hauteur supposée de l'arbre avant sa mesure : elle fixe les lignes rendues par le serveur. |
| `label` | `string` | `"Tree"` | Le nom accessible de l'arbre. |
| `labels` | `{ loading?, error?, loadFailed?(text) }` | anglais | Ce qu'entend un lecteur d'écran pendant un chargement, après un échec, et l'échec annoncé. |
| `emptyMessage` | `Child` | `"Nothing to show."` | Affiché quand il n'y a aucune racine. |
| `class` | `string` | — | Sur la racine. Sa hauteur est celle de l'arbre : `h-80` par défaut. |

`flattenTree(roots, options)` est exportée aussi : la fonction pure qui liste les lignes atteignables, avec leur niveau, leur position et leur parent.

## Accessibilité

L'arbre suit le [motif tree](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) de WAI-ARIA. C'est un `tree`, nommé par `label`, avec `aria-multiselectable` en mode multiple ; chaque ligne est un `treeitem` avec `aria-selected`, et une branche porte `aria-expanded`. Les lignes sont sœurs dans le DOM, pas des groupes imbriqués, donc chacune porte `aria-level`, `aria-setsize` et `aria-posinset` : un lecteur d'écran annonce « niveau 2, 12 sur 999 » alors qu'une quarantaine de lignes existent. Le focus reste sur l'arbre, et `aria-activedescendant` nomme la ligne active.

| Touche | Action |
|---|---|
| <kbd>Flèche bas</kbd> / <kbd>Flèche haut</kbd> | Déplace la ligne active. |
| <kbd>Flèche droite</kbd> | Ouvre une branche fermée ; sur une branche ouverte, va à son premier enfant. |
| <kbd>Flèche gauche</kbd> | Ferme une branche ouverte ; ailleurs, remonte au parent. |
| <kbd>Début</kbd> / <kbd>Fin</kbd> | Va à la première ou à la dernière ligne. |
| <kbd>Page suiv.</kbd> / <kbd>Page préc.</kbd> | Avance d'un écran. |
| <kbd>*</kbd> | Ouvre toutes les sœurs de la ligne active. |
| <kbd>Entrée</kbd> | Choisit la ligne et appelle `onAction`. |
| <kbd>Espace</kbd> | Choisit la ligne ; en mode multiple, l'ajoute ou la retire. |
| Une lettre | Va à la ligne suivante dont le texte commence par elle. |

Dans une page de droite à gauche, <kbd>Flèche droite</kbd> et <kbd>Flèche gauche</kbd> s'inversent, et le chevron pointe dans l'autre sens. Fermer une branche au-dessus de la ligne active ramène la ligne active sur elle.

## Rendu serveur

Le serveur rend la première fenêtre, dimensionnée par `initialViewport`, sans attribut `style` : une Content-Security-Policy sans `'unsafe-inline'` l'accepte. Tant que le script ne s'est pas exécuté, les lignes sont dans le flux l'une sous l'autre, en retrait selon leur niveau : la page se lit déjà comme un plan.
