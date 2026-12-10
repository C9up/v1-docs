# CommitGraph

Un historique de commits dessiné en graphe : une ligne par commit, avec à gauche les voies de ses branches et de ses merges, puis les branches et les tags qui pointent sur lui, puis vos colonnes. shadcn n'a pas d'équivalent : c'est un composant propre à nebula, porté depuis la vue d'historique de Workstream.

Il ne sait rien de git et ne charge rien. L'application lui donne des lignes de la forme qu'elle veut et lui dit où se trouvent l'id et les parents de chacune. Choisir une branche, chercher, charger la page suivante et afficher le détail d'un commit restent à l'application, qui lui passe le résultat.

C'est une [liste virtuelle](/fr/nebula/virtualization) : 50 000 commits construisent une trentaine de lignes, et la démo ci-dessous en contient 50 000.

```sh
ream nebula:add commit-graph
```

Organisme · `organisms/CommitGraph.ts` · [RefBadge](/fr/nebula/components/ref-badge), [CommitGraphCell](/fr/nebula/components/commit-graph-cell), `lib/commitLayout.ts`, `primitives/virtualList.ts`

## Utilisation

<Demo name="commit-graph" :min-height="440" />

```ts
import { html, signal } from '@c9up/aurora'
import { CommitGraph, type CommitRef, Input } from '@c9up/nebula'

interface Commit {
  hash: string
  parents: string[]
  summary: string
  author: string
  refs: CommitRef[]
}

// Depuis votre API, du plus récent au plus ancien : `git log --format='%H %P …'`.
const commits: Commit[] = await fetch('/api/commits?branch=main').then((r) => r.json())

const query = signal('')
const selected = signal<string | undefined>(undefined)

html`
  ${Input({ type: 'search', label: 'Chercher dans les commits', onInput: (value) => query(value) })}
  ${CommitGraph<Commit>({
    rows: commits,
    commit: (row) => ({ id: row.hash, parents: row.parents }),
    refs: (row) => row.refs,
    columns: [
      { key: 'summary', header: 'Message' },
      { key: 'author', header: 'Auteur', class: 'w-28 text-muted-foreground' },
      { key: 'hash', header: 'Hash', class: 'w-16 font-mono text-xs', cell: (row) => row.hash.slice(0, 7) },
    ],
    selected,
    onSelect: (row) => selected(row.hash),
    filter: query,
    filterMatch: (row, text) => row.summary.toLowerCase().includes(text),
    footer: html`${commits.length} commits`,
    label: 'Historique',
    mergeLabel: 'fusion',
    headLabel: 'actuelle',
    emptyMessage: 'Aucun commit ne correspond.',
  })}
`
```

## Les données attendues

`rows` sont vos lignes, de n'importe quelle forme. Deux fonctions les lisent :

- `commit(row)` renvoie `{ id, parents }` : l'id du commit et ceux de ses parents, le premier parent en tête. Un merge a deux parents ou plus ; un commit racine n'en a aucun.
- `refs(row)` renvoie ce qui pointe sur le commit : `{ kind, name, head? }`, où `kind` vaut `'branch'`, `'remote'` ou `'tag'`, et `head` marque la branche extraite. Chacune est dessinée en [RefBadge](/fr/nebula/components/ref-badge).

Les lignes arrivent du plus récent au plus ancien, chaque commit avant ses parents, comme `git log` les liste. Un parent absent de `rows`, parce que la page suivante n'est pas encore chargée, garde sa voie ouverte jusqu'en bas de la liste.

Les voies sont calculées une seule fois pour tout l'historique, en un passage, par `layoutCommits` de `lib/commitLayout.ts`. Une voie ne se décale jamais vers la gauche quand sa voisine se libère : une branche garde sa colonne de haut en bas. Un accesseur passé à `rows` doit renvoyer le même tableau tant que les données ne changent pas : un nouveau tableau relance le calcul de tout l'historique.

## Colonnes

`columns` sont celles de [DataTable](/fr/nebula/components/data-table) : le même type `Column<Row>`, si bien qu'une seule définition sert aux deux. Une colonne affiche la propriété de la ligne nommée par sa `key`, ou ce que renvoie sa `cell`. La première colonne prend la largeur restante ; donnez une largeur aux autres dans `class` (`'w-28'`). L'ordre est celui de l'historique : `sortable` et `hideable` ne sont pas lus.

Les titres des colonnes se placent au-dessus de la liste. Quand tous les titres sont vides, il n'y a pas de ligne d'en-tête.

## Sélection et clavier

`selected` contient l'id du commit choisi, `onSelect` reçoit la ligne cliquée ou choisie avec <kbd>Entrée</kbd>. Les flèches déplacent une ligne active sans la sélectionner : parcourir 50 000 commits ne charge pas 50 000 détails.

## Filtre

`filter` est le texte du champ de recherche de l'application, et `filterMatch(row, text)` dit quelles lignes il garde. Le texte arrive sans espaces autour et en minuscules. Tant qu'il n'est pas vide, le graphe est masqué : un trait entre deux lignes qui ne sont plus voisines relierait des commits qui ne sont pas parent et enfant.

Pour chercher sur le serveur plutôt que dans les lignes chargées, omettez `filter` et passez les lignes que le serveur a renvoyées.

## Ce qui reste à l'application

Le composant dessine ce qu'on lui donne. Le reste appartient à la page :

- la branche affichée, et la requête qui charge ses commits ;
- le champ de recherche, et une recherche sur le serveur si tout l'historique n'est pas chargé ;
- la page suivante : un bouton dans `footer` qui ajoute des lignes à `rows` ;
- le détail d'un commit, ouvert depuis `onSelect`.

## Dans une DataTable

[CommitGraphCell](/fr/nebula/components/commit-graph-cell) dessine les voies d'une ligne et s'utilise seul : donnez une colonne de graphe à une [DataTable](/fr/nebula/components/data-table) quand vous avez besoin de sa sélection ou de sa pagination plutôt que d'une longue liste. Sa page montre comment.

## Couleurs des voies

Les voies prennent leurs couleurs dans `--commit-lane-0` à `--commit-lane-6`, définies dans `theme.css`, et reprennent la première après la septième voie. Ce sont des tons moyens, lisibles sur fond clair comme sur fond sombre. Surchargez-les comme toute variable du thème :

```css
:root {
  --commit-lane-0: oklch(0.6 0.2 260);
  --commit-lane-1: oklch(0.65 0.18 145);
}
```

Les couleurs sont des attributs SVG `stroke` et `fill`, pas des styles en ligne : une Content-Security-Policy sans `'unsafe-inline'` ne les bloque pas.

## API

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `rows` | `Reactive<readonly Row[]>` | — | Les commits, du plus récent au plus ancien, chacun avant ses parents. |
| `commit` | `(row: Row) => { id: string; parents: readonly string[] }` | — | L'id et les parents d'une ligne, le premier parent en tête. |
| `refs` | `(row: Row) => readonly CommitRef[]` | — | Les branches, branches distantes et tags qui pointent sur une ligne. |
| `columns` | `readonly Column<Row>[]` | — | Les cellules après le graphe et les refs. |
| `selected` | `Reactive<string \| undefined>` | — | L'id du commit choisi. |
| `onSelect` | `(row: Row) => void` | — | Une ligne a été cliquée, ou <kbd>Entrée</kbd> pressée sur la ligne active. |
| `filter` | `Reactive<string>` | — | Le texte recherché. Le graphe est masqué tant qu'il n'est pas vide. |
| `filterMatch` | `(row: Row, query: string) => boolean` | — | Si une ligne correspond au texte, sans espaces autour et en minuscules. |
| `footer` | `Child` | — | Sous la liste : un compte, un bouton « charger la suite ». |
| `rowHeight` | `number` | `28` | Hauteur d'une ligne, en pixels. |
| `laneWidth` | `number` | `12` | Largeur d'une voie, en pixels. |
| `initialViewport` | `number` | `360` | La hauteur de liste supposée avant d'être mesurée : elle fixe les lignes que rend le serveur. |
| `label` | `string` | `"Commits"` | Le nom accessible de la liste. |
| `mergeLabel` | `string` | `"merge"` | Ce qu'entend un lecteur d'écran sur un commit à plusieurs parents. |
| `headLabel` | `string` | `"current"` | Ce qu'entend un lecteur d'écran après le nom de la branche extraite. |
| `emptyMessage` | `Child` | `"No commits."` | Affiché quand il n'y a aucune ligne, ou qu'aucune ne correspond au filtre. |
| `class` | `string` | — | Sur la racine. Sa hauteur est celle de la liste : `h-96` par défaut. |

## Accessibilité

La liste est une `listbox` nommée par `label`, et chaque commit une `option` avec `aria-selected`. Le focus reste sur la liste, et `aria-activedescendant` désigne la ligne active. Chaque ligne porte `aria-setsize` et `aria-posinset` : un lecteur d'écran annonce « 12 sur 50 000 » alors qu'une trentaine de lignes existent.

Le graphe est `aria-hidden` : un dessin de voies ne dit rien d'utile à l'oreille. Un merge le dit en mots, dans un « merge, » visuellement caché avant les refs, et la branche extraite ajoute « (current) » après son nom ; `mergeLabel` et `headLabel` les traduisent. Les titres de colonnes sont masqués aussi : une listbox n'a pas d'en-têtes de colonnes, et une ligne se lit d'un trait, avec une espace entre ses parties.

| Touche | Action |
|---|---|
| <kbd>Flèche bas</kbd> / <kbd>Flèche haut</kbd> | Déplace la ligne active. |
| <kbd>Début</kbd> / <kbd>Fin</kbd> | Va au premier ou au dernier commit, en le montant. |
| <kbd>Page suivante</kbd> / <kbd>Page précédente</kbd> | Avance ou recule d'un écran. |
| <kbd>Entrée</kbd> | Sélectionne la ligne active. |

## Rendu serveur

Le serveur rend la première fenêtre, dimensionnée par `initialViewport`, et le client l'hydrate sur place, sans saut. Tant que le script n'a pas tourné, les lignes s'empilent dans le flux, l'une sous l'autre : la page se lit déjà comme une liste.
