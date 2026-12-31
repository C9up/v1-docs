# DataTable

Un tableau avec tri, filtre, pagination et sélection de lignes, construit sur les parties de [Table](/fr/nebula/components/table). Il couvre le tri, le filtre, la pagination et la sélection, et ce que les exemples de shadcn tirent en plus de TanStack Table : les [en-têtes de colonnes groupées](#en-tetes-groupes), les [colonnes épinglées](#colonnes-epinglees), les [filtres à facettes](#filtres-a-facettes) et un [mode serveur](#mode-serveur). Sans `pageSize`, il ne construit que les lignes visibles : dix mille lignes défilent aussi légèrement que vingt.

Par défaut, tout se passe sur un tableau en mémoire : le tri compare des valeurs, le filtre parcourt les lignes, la pagination découpe. Cela tient des dizaines de milliers de lignes — le navigateur ne construit que celles qui sont visibles — mais chaque ligne doit être chargée. Au-delà, le travail revient au serveur : `manualSorting`, `manualFiltering` et `manualPagination` vous confient chaque étape, le tableau annonce l'état à charger, et vous lui donnez les lignes et leur `rowCount`. Voir le [mode serveur](#mode-serveur).

`DataTable` est une fonction générique, `DataTable<Row>(props)`, pour que `cell`, `sortValue` et `filterMatch` reçoivent votre propre type de ligne plutôt qu'un enregistrement d'inconnues.

```sh
ream nebula:add data-table
```

Organisme · `organisms/DataTable.ts` · [Button](/fr/nebula/components/button), [Badge](/fr/nebula/components/badge), [Checkbox](/fr/nebula/components/checkbox), [DropdownMenu](/fr/nebula/components/dropdown-menu), [Input](/fr/nebula/components/input), [Pagination](/fr/nebula/components/pagination), [Popover](/fr/nebula/components/popover), [Table](/fr/nebula/components/table)

## Utilisation

<Demo name="data-table" />

```ts
import { html } from '@c9up/aurora'
import {
  buttonVariants, type Column, DataTable, DropdownMenu, DropdownMenuContent, DropdownMenuGroup,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, MoreHorizontalIcon,
} from '@c9up/nebula'

interface Payment {
  id: string
  amount: number
  status: 'pending' | 'processing' | 'success' | 'failed'
  email: string
}

const payments: Payment[] = [
  { id: 'm5gr84i9', amount: 316, status: 'success', email: 'ken99@example.com' },
  { id: '3u1reuv4', amount: 242, status: 'success', email: 'Abe45@example.com' },
  { id: 'derv1ws0', amount: 837, status: 'processing', email: 'Monserrat44@example.com' },
  { id: '5kma53ae', amount: 874, status: 'success', email: 'Silas22@example.com' },
  { id: 'bhqecj4p', amount: 721, status: 'failed', email: 'carmella@example.com' },
]

const money = new Intl.NumberFormat('fr-CH', { style: 'currency', currency: 'USD' })

const actions = (payment: Payment) =>
  DropdownMenu({
    children: () => html`${DropdownMenuTrigger({
      class: buttonVariants({ variant: 'ghost', size: 'icon-xs' }),
      children: html`<span class="sr-only">Ouvrir le menu</span>${MoreHorizontalIcon()}`,
    })}${DropdownMenuContent({
      align: 'end',
      class: 'w-40',
      children: () => html`
        ${DropdownMenuGroup({
          children: html`
            ${DropdownMenuLabel({ children: 'Actions' })}
            ${DropdownMenuItem({ onSelect: () => navigator.clipboard.writeText(payment.id), children: 'Copier l’ID du paiement' })}
          `,
        })}
        ${DropdownMenuGroup({
          children: html`
            ${DropdownMenuItem({ children: 'Voir le client' })}
            ${DropdownMenuItem({ children: 'Voir le paiement' })}
          `,
        })}
      `,
    })}`,
  })

const columns: Column<Payment>[] = [
  {
    key: 'status',
    header: 'Statut',
    menuLabel: 'statut',
    sortable: false,
    hideable: true,
    cell: (payment) => html`<div class="capitalize">${payment.status}</div>`,
  },
  {
    key: 'email',
    header: 'Email',
    menuLabel: 'e-mail',
    hideable: true,
    cell: (payment) => html`<div class="lowercase">${payment.email}</div>`,
  },
  {
    key: 'amount',
    header: html`<div class="text-right">Montant</div>`,
    menuLabel: 'montant',
    sortable: false,
    hideable: true,
    cell: (payment) => html`<div class="text-right font-medium">${money.format(payment.amount)}</div>`,
  },
  { key: 'actions', header: '', sortable: false, cell: actions },
]

DataTable<Payment>({
  class: 'w-full',
  columns,
  rows: payments,
  rowKey: (payment) => payment.id,
  selectable: true,
  selectAllLabel: 'Tout sélectionner',
  selectRowLabel: () => 'Sélectionner la ligne',
  pageSize: 10,
  pagination: 'simple',
  selectionSummary: (selected, total) => `${selected} sur ${total} ligne(s) sélectionnée(s).`,
  filterPlaceholder: 'Filtrer les e-mails...',
  filterMatch: (payment, query) => payment.email.toLowerCase().includes(query),
  columnsLabel: 'Colonnes',
  emptyMessage: 'Aucun résultat.',
  paginationLabels: { previous: 'Précédent', next: 'Suivant' },
})
```

Une colonne sans `cell` affiche la propriété de la ligne nommée par sa `key`. Toute colonne se trie sauf si elle dit le contraire : son en-tête est un bouton discret, et un clic dessus trie en ordre croissant, le suivant en décroissant, le suivant encore en croissant, et un clic sur une autre colonne la trie à son tour en croissant.

## Exemples

### Colonnes

```ts
import { Badge, Button, type Column } from '@c9up/nebula'

const joined = new Intl.DateTimeFormat('fr', { dateStyle: 'medium' })

const columns: readonly Column<Member>[] = [
  { key: 'name', header: 'Nom' },
  { key: 'role', header: 'Rôle', cell: (member) => Badge({ variant: 'secondary', children: member.role }) },
  {
    key: 'joined',
    header: 'Arrivée',
    cell: (member) => joined.format(member.joined),
    sortValue: (member) => member.joined.getTime(),
  },
  { key: 'actions', header: '', sortable: false, class: 'w-10', cell: (member) => Button({ variant: 'ghost', size: 'sm', children: 'Modifier', onClick: () => edit(member) }) },
]
```

Le tri lit la propriété de la ligne, pas ce que rend `cell`. Les nombres se comparent comme des nombres — 9 avant 100 — et le reste comme du texte, par `localeCompare` ; une `Date` se trierait selon sa forme texte, alors `sortValue` transmet son horodatage. Une colonne dont la `key` n'est pas du tout une propriété (`actions`) est `sortable: false`. Le tri travaille sur une copie : votre tableau n'est jamais réordonné.

### Filtre et pages

```ts
DataTable<Member>({
  columns,
  rows: members,
  rowKey: (member) => member.email,
  pageSize: 20,
  filterPlaceholder: 'Filtrer par nom ou e-mail…',
  filterMatch: (member, query) =>
    member.name.toLowerCase().includes(query) || member.email.toLowerCase().includes(query),
})
```

Le champ de filtre apparaît quand `filterMatch` est fourni — c'est lui qui dit ce que le champ cherche. La requête lui arrive sans espaces autour et en minuscules, et une requête vide montre toutes les lignes. Taper ramène à la première page. `pageSize` ajoute la pagination sous le tableau ; sans lui, toutes les lignes sont là, dans une boîte qui défile — voir [beaucoup de lignes](#beaucoup-de-lignes). Quand le filtre laisse moins de pages que celle où vous étiez, le tableau montre la dernière page plutôt qu'une page vide.

### Beaucoup de lignes

<Demo name="data-table-virtual" :min-height="460" />

```ts
DataTable<Payment>({
  columns,
  rows: payments, // 10 000
  rowKey: (payment) => payment.id,
  selectable: true,
  filterMatch: (payment, query) => payment.email.includes(query),
  scrollClass: 'max-h-80',
})
```

Sans `pageSize`, le tableau défile dans sa propre boîte, `max-h-96` sauf si `scrollClass` en décide autrement, sous un en-tête qui reste en place. Seules les lignes visibles sont construites, plus cinq de chaque côté ; deux lignes vides, au-dessus et en dessous, gardent la hauteur des autres, si bien que la barre de défilement a la longueur du tableau entier. Les lignes restent de vraies lignes de tableau : les colonnes s'alignent comme dans tout tableau, et le tri, le filtre et la sélection portent sur toutes les lignes, construites ou non.

Chaque ligne est mesurée une fois construite : une ligne dont le texte passe à la ligne prend sa hauteur, et `rowHeight` n'est que l'estimation des lignes pas encore vues (`37`, une ligne de texte). Les colonnes prennent leur largeur sur les lignes visibles : donnez une largeur à une colonne dont le contenu varie (`class: 'w-32'`), sinon elle s'élargit et se resserre pendant le défilement.

`virtual: false` construit toutes les lignes, dans un tableau qui grandit avec elles. C'est le choix pour un tableau court que la recherche du navigateur doit parcourir en entier : <kbd>Ctrl</kbd>+<kbd>F</kbd> ne trouve que les lignes construites.

### Sélectionner des lignes

```ts
import { html, signal } from '@c9up/aurora'

const chosen = signal<readonly string[]>([])

html`
  ${DataTable<Member>({
    columns,
    rows: members,
    rowKey: (member) => member.email,
    pageSize: 20,
    selectable: true,
    onSelectionChange: chosen,
  })}
  ${Button({
    variant: 'destructive',
    disabled: () => chosen().length === 0,
    children: () => `Retirer ${chosen().length}`,
    onClick: () => remove(chosen()),
  })}
`
```

`selectable` ajoute une colonne de cases à cocher. La sélection est une liste de `rowKey`, conservée d'une page à l'autre, au tri et au filtre. La case d'en-tête n'agit que sur **la page visible** — sans `pageSize`, sur toutes les lignes que garde le filtre — sélectionner des lignes que l'utilisateur ne voit pas, et qu'il a peut-être écartées exprès par le filtre, est la façon dont une action groupée supprime plus que prévu. Elle prend l'état mixte quand une partie de la page est sélectionnée. Le tableau garde la sélection lui-même et la signale par `onSelectionChange` ; une clé reste sélectionnée quand sa ligne quitte `rows`.

### Des lignes qui changent

```ts
const rows = signal<readonly Member[]>([])

setInterval(async () => rows(await fetchMembers()), 10_000)

DataTable<Member>({
  columns,
  rows,
  rowKey: (member) => member.email,
  pageSize: 20,
  autoResetPage: false,
  emptyMessage: 'Aucun membre pour le moment.',
})
```

`rows` prend un accesseur. De nouvelles lignes gardent le tri et le filtre ; par défaut, elles ramènent aussi le tableau à la première page, puisque la page avait été choisie dans des données disparues. `autoResetPage: false` garde la page pour des lignes rafraîchies sur place, comme cette liste interrogée à intervalles. Un accesseur doit rendre le même tableau tant que les données ne changent pas — un tableau neuf à chaque lecture compte à chaque fois comme de nouvelles données.

Les lignes sont gardées par `rowKey`, avec le [`each`](/fr/guides/frontend/aurora/signals#listes-—-each) d'aurora. Une ligne dont la clé est toujours là garde son élément, et avec lui un menu ouvert, le focus ou le survol qu'il contient ; elle se déplace quand le tri ou la page change sa place. Ses cellules sont redessinées quand son élément est un autre objet ; une relecture qui rend les mêmes objets ne redessine rien.

### En-têtes groupés

<Demo name="data-table-groups" />

```ts
DataTable<Task>({
  columns: [
    { key: 'id', header: 'ID' },
    { key: 'title', header: 'Titre', group: 'Tâche' },
    { key: 'owner', header: 'Responsable', group: 'Tâche' },
    { key: 'status', header: 'Statut', group: ['Avancement', 'État'] },
    { key: 'priority', header: 'Priorité', group: ['Avancement', 'État'] },
    { key: 'estimate', header: 'Heures', group: 'Avancement' },
  ],
  rows: tasks,
  rowKey: (task) => task.id,
})
```

`group` est l'en-tête au-dessus d'une colonne, ou les en-têtes au-dessus d'elle, du plus extérieur au plus intérieur. L'en-tête a alors une ligne par niveau ; les colonnes voisines qui ont le même groupe partagent une cellule qui les couvre (`colspan`, `scope="colgroup"`), et l'en-tête propre d'une colonne descend jusqu'à la dernière ligne (`rowspan`). Une colonne sans groupe tient seule dans la première ligne et couvre tout l'en-tête, comme la colonne des cases à cocher. Seules les voisines fusionnent : deux colonnes du même groupe que quelque chose sépare ont chacune leur cellule, et une colonne masquée ou épinglée quitte ou rejoint la suite de son groupe. Un groupe dont les colonnes ne sont pas toutes épinglées du même côté est coupé à la frontière des colonnes épinglées, une cellule au-dessus de chaque partie, chacune avec le nom du groupe : la partie qui couvre les colonnes épinglées reste avec elles.

### Colonnes épinglées

<Demo name="data-table-pinning" :min-height="420" />

```ts
DataTable<Task>({
  columns: [
    { key: 'id', header: 'ID', pin: 'left', pinnable: true },
    { key: 'title', header: 'Titre', pinnable: true },
    { key: 'estimate', header: 'Heures', pin: 'right', pinnable: true },
  ],
  rows: tasks,
  rowKey: (task) => task.id,
})
```

`pin: 'left' | 'right'` épingle une colonne au départ, et `pinnable` met un petit menu dans son en-tête — Épingler à gauche, Épingler à droite, Désépingler — pour que l'utilisateur choisisse. Les colonnes épinglées passent à leur bord, comme dans TanStack Table (celles de gauche d'abord, dans l'ordre où elles ont été épinglées), et restent en place quand le tableau défile sur le côté, dans l'en-tête comme dans les lignes, en gardant l'en-tête collant en hauteur ; la colonne des cases à cocher colle aussi, avant celles de gauche, dès qu'une colonne l'est. Après un choix dans le menu, le focus revient au bouton de menu de la même colonne, à sa nouvelle place.

Les décalages sont les largeurs des colonnes épinglées avant elle : le tableau les mesure par script et les donne aux cellules sous forme de propriétés CSS personnalisées, jamais comme un attribut `style` dans le HTML que le serveur envoie. Avant l'exécution du script, les colonnes épinglées sont des cellules ordinaires et la boîte défile nativement. Jusqu'à huit colonnes par bord collent. Les cellules épinglées sont opaques (`bg-background`) : elles cachent ce qui défile dessous.

Pilotez l'épinglage avec `columnPinning` (`{ left: string[], right: string[] }`, par clé de colonne) et `onColumnPinningChange`.

### Filtres à facettes

<Demo name="data-table-facets" :min-height="420" />

```ts
DataTable<Task>({
  columns: [
    { key: 'title', header: 'Titre' },
    {
      key: 'status',
      header: 'Statut',
      facet: { options: [{ value: 'todo', label: 'À faire' }, { value: 'done', label: 'Terminé' }] },
    },
    { key: 'priority', header: 'Priorité', facet: true },
  ],
  rows: tasks,
  rowKey: (task) => task.id,
  pageSize: 10,
})
```

Une colonne avec `facet` reçoit un bouton dans la barre d'outils, comme l'exemple « tasks » de shadcn : un bouton en pointillés qui ouvre la liste des valeurs de la colonne avec le nombre de lignes de chacune, plusieurs choix à la fois, et montre ce qui est choisi en pastilles (un décompte au-delà de deux). Dans une colonne, les valeurs sont des alternatives (`todo` ou `done`) ; entre colonnes, et avec la zone de filtre, elles se combinent (et). Les nombres suivent les autres filtres : ce que chaque valeur montrerait compte tenu de tout le reste, et le choix d'une colonne ne modifie pas ses propres nombres. Une valeur qu'aucune ligne n'a reste dans la liste avec un nombre `0`. Quand les lignes ne sont qu'une page de l'ensemble (`manualFiltering` ou `manualPagination`), une facette sans `counts` n'affiche aucun nombre.

`facet: true` liste les valeurs distinctes de la propriété nommée par la `key` de la colonne, triées. Donnez un objet pour choisir : `title` (le nom du bouton, par défaut le `menuLabel` de la colonne, son en-tête s'il est du texte, sinon sa `key`), `value` (`(row) => string | string[]`, pour une ligne à plusieurs étiquettes), `options` (`{ value, label }`, dans l'ordre affiché, valeurs sans ligne comprises) et `counts` (voir le [mode serveur](#mode-serveur)). La liste est un popover, pas un menu, qui se fermerait à chaque choix. Un bouton Reset s'affiche tant qu'un filtre est actif, et Clear filters vide une colonne.

### Mode serveur

<Demo name="data-table-server" :min-height="460" />

```ts
const rows = signal<readonly Task[]>([])
const count = signal(0)
const loading = signal(false)
const page = signal(1)

DataTable<Task>({
  columns,
  rows,
  rowKey: (task) => task.id,
  pageSize: 20,
  manualSorting: true,
  manualFiltering: true,
  manualPagination: true,
  rowCount: count,
  loading,
  page,
  filterPlaceholder: 'Filtrer les tâches…',
  onStateChange: async ({ sorting, filters, page: next, pageSize }) => {
    loading(true)
    const result = await fetchTasks({ sorting, filters, page: next, pageSize })
    rows(result.rows)
    count(result.total)
    page(next)
    loading(false)
  },
})
```

Les trois props `manual*` sont celles de TanStack : chacune vous confie une étape. Le tableau reste propriétaire de l'état et l'annonce — `onStateChange` reçoit `{ sorting, filters, page, pageSize }` après chaque changement de l'utilisateur, et `onSortingChange`, `onFiltersChange` et `onPageChange` en reçoivent chacun un morceau. C'est là qu'on charge les lignes. Un nouveau filtre revient à la page 1.

- `manualSorting` : les lignes arrivent triées ; le tableau dessine le tri (le chevron, `aria-sort`) sans l'appliquer.
- `manualFiltering` : les lignes arrivent filtrées. La zone de filtre s'affiche quand `filterPlaceholder` est donné (il n'y a pas de `filterMatch` pour le dire) ; les facettes listent leurs `options` et, les lignes n'étant qu'une page, prennent leurs nombres dans `facet.counts` — un `Record<string, number>`, ou un accesseur qui en rend un — que calcule le serveur ; sans lui, aucun nombre ne s'affiche.
- `manualPagination` : les lignes sont la page courante, elles ne sont pas redécoupées. `pageSize` et `rowCount` donnent le nombre de pages ; la page est conservée quand les lignes changent, puisqu'elles changent à chaque page. Sans `rowCount`, le tableau n'a qu'une page.
- `loading` pose `aria-busy="true"` sur le `<table>` et l'atténue. Gardez les anciennes lignes en place jusqu'à l'arrivée des nouvelles, pour que le tableau ne clignote pas vide.

Pour tenir l'état vous-même, contrôlez-le : `sorting` (`{ key, direction } | null`), `filters` (`{ query, facets }`) et `page` (à partir de 1) prennent une valeur ou un accesseur, avec `defaultSorting` et `defaultFilters` pour le départ. La valeur contrôlée est celle qui s'affiche ; le tableau appelle et attend que vous la changiez. Le mode serveur et le défilement virtuel vont ensemble (sans `pageSize`, les lignes données sont celles qui défilent), de même que la sélection — conservée par `rowKey` d'une page à l'autre — et `rowCount`, que le résumé de sélection prend pour total.

### Dans une autre langue

```ts
DataTable<Member>({
  columns,
  rows: members,
  rowKey: (member) => member.email,
  pageSize: 20,
  selectable: true,
  filterPlaceholder: 'Filtrer…',
  filterMatch: (member, query) => member.name.toLowerCase().includes(query),
  selectAllLabel: 'Tout sélectionner sur cette page',
  selectRowLabel: (member) => `Sélectionner ${member.name}`,
  emptyMessage: 'Aucun résultat.',
  paginationLabels: {
    navigation: 'pagination',
    previous: 'Précédent',
    previousPage: 'Page précédente',
    next: 'Suivant',
    nextPage: 'Page suivante',
    morePages: 'Autres pages',
  },
})
```

Une clé absente de `paginationLabels` garde son défaut anglais. Les mots que le tableau ajoute — le menu d'épinglage, les boutons de facettes — sont dans `labels` : `pinLeft`, `pinRight`, `unpin`, `columnMenu` (le nom du bouton d'épinglage, avant celui de la colonne), `clearFilters`, `reset` et `selected` (`(count) => string`, la pastille au-delà de deux choix).

## API

### DataTable

`DataTable<Row>(props: DataTableProps<Row>): TemplateResult`

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `columns` | `readonly DataTableColumn<Row>[]` | — | Les colonnes, dans l'ordre. Lues une fois, à la construction. |
| `rows` | `Reactive<readonly Row[]>` | — | Les lignes, ou un accesseur pour des lignes qui changent. |
| `rowKey` | `(row: Row) => string` | — | Une identité stable par ligne — ce que contient la sélection, et ce qui garde l'élément d'une ligne d'un changement à l'autre. |
| `pageSize` | `number` | — | Lignes par page. Omise : toutes les lignes, dans une boîte qui défile, sans pagination. |
| `virtual` | `boolean` | `true` | Sans `pageSize`, ne construire que les lignes visibles. `false` construit toutes les lignes. Ignorée avec `pageSize`. |
| `scrollClass` | `string` | `'max-h-96'` | Les classes de la boîte qui défile, en mode virtuel : sa hauteur. |
| `rowHeight` | `number` | `37` | La hauteur d'une ligne avant sa mesure, en pixels, en mode virtuel. |
| `initialViewport` | `number` | `384` | La hauteur de la boîte supposée avant sa mesure, en pixels : elle fixe les lignes que rend le serveur. |
| `autoResetPage` | `boolean` | `true` | Revenir à la première page quand `rows` change. |
| `filterPlaceholder` | `string` | `'Filter…'` | Le texte d'attente du champ de filtre. |
| `filterLabel` | `string` | `filterPlaceholder`, sinon `'Filter…'` | Le nom accessible du champ de filtre. |
| `filterMatch` | `(row: Row, query: string) => boolean` | — | Affiche le champ de filtre ; dit si une ligne correspond à la requête, sans espaces autour et en minuscules. |
| `selectable` | `boolean` | `false` | Ajoute la colonne de cases à cocher. |
| `selectAllLabel` | `string` | `'Select all rows on this page'` | Le nom accessible de la case d'en-tête. |
| `selectRowLabel` | `(row: Row) => string` | `` `Select row ${key}` `` | Le nom accessible de la case d'une ligne. |
| `paginationLabels` | `Partial<PaginationLabels>` | les défauts de [Pagination](/fr/nebula/components/pagination#paginationlabels) | Les mots de la pagination. |
| `onSelectionChange` | `(keys: readonly string[]) => void` | — | Les clés sélectionnées, après chaque changement. |
| `selectionSummary` | `(selected: number, total: number) => Child` | — | Avec `selectable`, une ligne sous le tableau qui compte les lignes choisies parmi celles que garde le filtre ; avec `manualPagination`, toutes les clés choisies, celles des autres pages comprises, même si les filtres actuels écartent leurs lignes. |
| `pagination` | `'numbered' \| 'simple'` | `'numbered'` | Les liens de page, ou un bouton Précédent et un bouton Suivant. |
| `columnsLabel` | `string` | `'Columns'` | Le bouton du menu des colonnes, affiché dès qu'une colonne est `hideable`. |
| `emptyMessage` | `Child` | `'No results.'` | Affiché sur toute la largeur quand il ne reste aucune ligne. |
| `labels` | `Partial<DataTableLabels>` | anglais | Les mots que le tableau ajoute : `pinLeft`, `pinRight`, `unpin`, `columnMenu`, `clearFilters`, `reset`, `selected`. |
| `manualSorting` | `boolean` | `false` | Les lignes arrivent triées : annoncer le tri, ne pas l'appliquer. |
| `manualFiltering` | `boolean` | `false` | Les lignes arrivent filtrées : annoncer les filtres, ne pas les appliquer. Affiche la zone de filtre avec `filterPlaceholder`. |
| `manualPagination` | `boolean` | `false` | Les lignes sont la page courante : annoncer la page, ne pas découper. Demande `pageSize` et `rowCount`. |
| `rowCount` | `Reactive<number>` | — | Les lignes que le serveur détient pour les filtres actuels : le nombre de pages, `aria-rowcount` et le total du résumé de sélection. |
| `loading` | `Reactive<boolean>` | `false` | Pose `aria-busy` sur le tableau et l'atténue. |
| `sorting` | `Reactive<DataTableSort \| null>` | — | Le tri, contrôlé : `{ key, direction: 'asc' \| 'desc' }`, ou `null`. |
| `defaultSorting` | `DataTableSort \| null` | `null` | Le tri au départ, quand il n'est pas contrôlé. |
| `onSortingChange` | `(sorting: DataTableSort \| null) => void` | — | Après un changement de tri par l'utilisateur. |
| `filters` | `Reactive<DataTableFilters>` | — | Les filtres, contrôlés : `{ query: string, facets: Record<string, string[]> }`. |
| `defaultFilters` | `DataTableFilters` | aucun | Les filtres au départ, quand ils ne sont pas contrôlés. |
| `onFiltersChange` | `(filters: DataTableFilters) => void` | — | Après un changement de la zone de filtre ou d'une facette. |
| `page` | `Reactive<number>` | — | La page, à partir de 1, contrôlée. |
| `onPageChange` | `(page: number) => void` | — | Après un changement de page. |
| `columnPinning` | `Reactive<DataTableColumnPinning>` | — | Les colonnes épinglées, contrôlées : `{ left, right }`, par clé. |
| `onColumnPinningChange` | `(pinning: DataTableColumnPinning) => void` | — | Après qu'on épingle ou désépingle une colonne. |
| `onStateChange` | `(state: DataTableState) => void` | — | Après un changement de tri, de filtres ou de page : `{ sorting, filters, page, pageSize }`. C'est là qu'on charge les lignes en mode serveur. |
| `class` | `string` | — | Fusionnée dans les classes de la racine. |

### Column

`DataTableColumn<Row>` étend `Column<Row>` avec les quatre derniers champs. Un simple `Column<Row>` est accepté tel quel.

| Champ | Type | Défaut | Description |
|---|---|---|---|
| `key` | `string` | — | Identifie la colonne ; c'est aussi la propriété lue sans `cell` ni `sortValue`. |
| `header` | `Child` | — | Le contenu de l'en-tête. |
| `cell` | `(row: Row) => Child` | la propriété nommée par `key` | Rend la cellule. Chaînes, nombres et booléens s'affichent tels quels, `null` et `undefined` en cellule vide, le reste par `String()`. |
| `sortable` | `boolean` | triable sauf `false` | `false` retire la colonne du tri. |
| `sortValue` | `(row: Row) => string \| number` | la propriété nommée par `key` | Ce qu'on compare pour trier. |
| `hideable` | `boolean` | `false` | Range la colonne dans le menu des colonnes, où vous pouvez la masquer. |
| `menuLabel` | `string` | `key` | Le nom de la colonne dans le menu des colonnes. |
| `class` | `string` | — | Classes de l'en-tête et des cellules de la colonne. |
| `group` | `string \| readonly string[]` | — | L'en-tête au-dessus de la colonne, ou les en-têtes du plus extérieur au plus intérieur. Voir les [en-têtes groupés](#en-tetes-groupes). |
| `pin` | `'left' \| 'right'` | — | Épinglée à un bord au départ. |
| `pinnable` | `boolean` | `false` | Met dans l'en-tête un menu qui épingle la colonne à gauche ou à droite, ou la désépingle. |
| `facet` | `true \| DataTableFacet<Row>` | — | Un filtre à facettes sur les valeurs de la colonne : `{ title?, value?, options?, counts? }`. Voir les [filtres à facettes](#filtres-a-facettes). |

## Accessibilité

Un en-tête triable contient un bouton qui trie, et porte `aria-sort` — `none`, `ascending` ou `descending` : le chevron dit quelle colonne est triée à qui peut le voir, l'attribut le dit à tous les autres. Une colonne `sortable: false` n'en a pas. Les cases à cocher sont nommées par `selectAllLabel` et `selectRowLabel`, une ligne sélectionnée est marquée `data-state="selected"`, et le filtre est un `<input type="search">` nommé par `filterLabel`.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Atteint le champ de filtre, le menu des colonnes, les boutons de tri, les cases à cocher et les boutons Précédent / Suivant. Sans `pageSize`, il parcourt les lignes au-delà de celles construites : le navigateur fait défiler la ligne qui a le focus, et les suivantes se construisent. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Trie selon l'en-tête qui a le focus. |
| <kbd>Espace</kbd> | Coche ou décoche la case qui a le focus. |

Sans `pageSize`, le `<table>` porte `aria-rowcount`, le nombre de lignes du tableau entier avec son en-tête (toutes ses lignes, quand l'en-tête est groupé), et chaque ligne son `aria-rowindex` : un lecteur d'écran annonce « ligne 4 000 sur 10 001 » alors qu'une vingtaine de lignes existent. Une ligne qui sort loin de la vue est retirée de la page, avec le focus si elle l'avait.

Un en-tête de groupe est un `<th scope="colgroup">` avec son `colspan` : un lecteur d'écran lit une colonne avec les groupes au-dessus d'elle. Le bouton du menu d'épinglage est nommé par `labels.columnMenu` et le nom de la colonne ; les listes de facettes sont des groupes nommés par le titre de la colonne, chaque valeur une case à cocher suivie de son nombre. L'épinglage garde l'ordre des cellules dans le DOM égal à l'ordre à l'écran : la lecture et Tab le suivent. Pendant `loading`, le `<table>` est `aria-busy`.

Les liens de la pagination numérotée n'ont pas de `href`, ce qui les sort de l'ordre de tabulation ; `pagination: 'simple'` pagine avec deux boutons que le clavier atteint. Un tableau paginé côté serveur qui veut de vrais liens se compose avec [Table](/fr/nebula/components/table) et [Pagination](/fr/nebula/components/pagination), avec un `href` sur chaque lien de page.

Le texte d'attente et le nom du filtre, les noms des cases, le message vide et les mots de la pagination sont en anglais par défaut ; les props ci-dessus les remplacent — voir [langues](/fr/nebula/languages).
