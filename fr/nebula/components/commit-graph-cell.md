# CommitGraphCell

Le graphe d'une ligne d'un historique de commits : les voies qui la traversent, celles qui descendent vers le commit, celles qui le quittent vers ses parents, et le rond du commit. Un merge est dessiné par un rond creux. shadcn n'a pas d'équivalent : il accompagne [CommitGraph](/fr/nebula/components/commit-graph), et s'utilise seul pour qu'une [DataTable](/fr/nebula/components/data-table) dessine le graphe dans une colonne.

```sh
ream nebula:add commit-graph-cell
```

Molécule · `molecules/CommitGraphCell.ts` · `lib/commitLayout.ts`

## Utilisation

<Demo name="commit-graph-cell" :min-height="380" />

```ts
import { CommitGraphCell, DataTable, laneCount, layoutCommits } from '@c9up/nebula'

interface Commit {
  id: string
  parents: string[]
  summary: string
}

const commits: Commit[] = await fetch('/api/commits').then((r) => r.json())

// Calculé une fois, sur toute la liste : les voies d'une ligne dépendent des lignes au-dessus.
const layout = layoutCommits(commits)
const lanes = Math.max(...layout.map(laneCount))
const rowOf = new Map(commits.map((commit, index) => [commit.id, layout[index]]))

DataTable<Commit>({
  rows: commits,
  rowKey: (commit) => commit.id,
  columns: [
    {
      key: 'graph',
      header: '',
      // Pas de marge verticale : les voies passent d'une ligne à la suivante.
      class: 'w-0 py-0',
      sortable: false,
      cell: (commit) =>
        CommitGraphCell({ row: rowOf.get(commit.id)!, parents: commit.parents, lanes, rowHeight: 36 }),
    },
    { key: 'summary', header: 'Message', sortable: false },
  ],
})
```

Les lignes doivent garder l'ordre de l'historique : un tri ou un filtre mettrait côte à côte des commits qui ne sont pas parent et enfant, et les traits les relieraient. La pagination garde l'ordre, et fonctionne.

`layoutCommits(commits)` ne lit que `id` et `parents` et renvoie un `CommitRow` par commit : sa voie (`lane`), et les commits qu'attend chaque voie au-dessus (`before`) et en dessous (`after`). Il est pur et tient en un passage : 50 000 commits se calculent en quelques millisecondes.

Passez le même `lanes` à chaque ligne pour qu'elles aient toutes la même largeur, et un `rowHeight` égal à la hauteur d'une ligne du tableau, pour que les voies se rejoignent.

## API

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `row` | `Reactive<CommitRow>` | — | Les voies de la ligne, issues de `layoutCommits`. |
| `parents` | `Reactive<readonly string[]>` | — | Les parents du commit, le premier en tête. Deux ou plus dessinent un merge. |
| `lanes` | `Reactive<number>` | ce dont la ligne a besoin | Le nombre de voies de large à dessiner. |
| `rowHeight` | `number` | `28` | Hauteur de la ligne, en pixels. |
| `laneWidth` | `number` | `12` | Largeur d'une voie, en pixels. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du svg. |

Les couleurs sont les variables `--commit-lane-0` … `--commit-lane-6`, par voie : voir [CommitGraph](/fr/nebula/components/commit-graph#couleurs-des-voies).

## Accessibilité

Le svg est `aria-hidden` : un dessin de voies ne dit rien d'utile à l'oreille. Dites dans la ligne ce qui compte, un merge par exemple : [CommitGraph](/fr/nebula/components/commit-graph) y ajoute un « merge » visuellement caché.
