# DataTable

Un tableau avec tri, filtre, pagination et sélection de lignes, construit sur les parties de [Table](/fr/nebula/components/table). Il couvre les quatre fonctions pour lesquelles on se sert réellement d'un tableau de données, et rien d'autre : ni regroupement de colonnes, ni colonnes figées, ni filtres à facettes. Sans `pageSize`, il ne construit que les lignes visibles : dix mille lignes défilent aussi légèrement que vingt.

Tout se passe sur un tableau en mémoire : le tri compare des valeurs, le filtre parcourt les lignes, la pagination découpe. Cela tient des dizaines de milliers de lignes — le navigateur ne construit que celles qui sont visibles — mais chaque ligne doit être chargée, et au-delà le travail revient au serveur — alors plutôt que de se doter d'un mode à moitié serveur, le composant reste côté client. Une liste paginée par le serveur se compose à la main avec [Table](/fr/nebula/components/table) et [Pagination](/fr/nebula/components/pagination) ; voir [périmètre](/fr/nebula/scope).

`DataTable` est une fonction générique, `DataTable<Row>(props)`, pour que `cell`, `sortValue` et `filterMatch` reçoivent votre propre type de ligne plutôt qu'un enregistrement d'inconnues.

```sh
ream nebula:add data-table
```

Organisme · `organisms/DataTable.ts` · [Button](/fr/nebula/components/button), [Checkbox](/fr/nebula/components/checkbox), [DropdownMenu](/fr/nebula/components/dropdown-menu), [Input](/fr/nebula/components/input), [Pagination](/fr/nebula/components/pagination), [Table](/fr/nebula/components/table)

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

Une clé absente de `paginationLabels` garde son défaut anglais.

## API

### DataTable

`DataTable<Row>(props: DataTableProps<Row>): TemplateResult`

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `columns` | `readonly Column<Row>[]` | — | Les colonnes, dans l'ordre. Lues une fois, à la construction. |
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
| `selectionSummary` | `(selected: number, total: number) => Child` | — | Avec `selectable`, une ligne sous le tableau qui compte les lignes choisies parmi celles que garde le filtre. |
| `pagination` | `'numbered' \| 'simple'` | `'numbered'` | Les liens de page, ou un bouton Précédent et un bouton Suivant. |
| `columnsLabel` | `string` | `'Columns'` | Le bouton du menu des colonnes, affiché dès qu'une colonne est `hideable`. |
| `emptyMessage` | `Child` | `'No results.'` | Affiché sur toute la largeur quand il ne reste aucune ligne. |
| `class` | `string` | — | Fusionnée dans les classes de la racine. |

### Column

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

## Accessibilité

Un en-tête triable contient un bouton qui trie, et porte `aria-sort` — `none`, `ascending` ou `descending` : le chevron dit quelle colonne est triée à qui peut le voir, l'attribut le dit à tous les autres. Une colonne `sortable: false` n'en a pas. Les cases à cocher sont nommées par `selectAllLabel` et `selectRowLabel`, une ligne sélectionnée est marquée `data-state="selected"`, et le filtre est un `<input type="search">` nommé par `filterLabel`.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Atteint le champ de filtre, le menu des colonnes, les boutons de tri, les cases à cocher et les boutons Précédent / Suivant. Sans `pageSize`, il parcourt les lignes au-delà de celles construites : le navigateur fait défiler la ligne qui a le focus, et les suivantes se construisent. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Trie selon l'en-tête qui a le focus. |
| <kbd>Espace</kbd> | Coche ou décoche la case qui a le focus. |

Sans `pageSize`, le `<table>` porte `aria-rowcount`, le nombre de lignes du tableau entier avec son en-tête, et chaque ligne son `aria-rowindex` : un lecteur d'écran annonce « ligne 4 000 sur 10 001 » alors qu'une vingtaine de lignes existent. Une ligne qui sort loin de la vue est retirée de la page, avec le focus si elle l'avait.

Les liens de la pagination numérotée n'ont pas de `href`, ce qui les sort de l'ordre de tabulation ; `pagination: 'simple'` pagine avec deux boutons que le clavier atteint. Un tableau paginé côté serveur se compose avec [Table](/fr/nebula/components/table) et [Pagination](/fr/nebula/components/pagination), avec un `href` sur chaque lien de page.

Le texte d'attente et le nom du filtre, les noms des cases, le message vide et les mots de la pagination sont en anglais par défaut ; les props ci-dessus les remplacent — voir [langues](/fr/nebula/languages).
