# VirtualGrid

Une grille de cartes ou d'images de n'importe quelle longueur, une galerie ou un catalogue, avec autant de colonnes que la largeur en contient. shadcn n'a pas d'équivalent : c'est un composant propre à nebula.

`VirtualGrid` range les éléments en rangées, et ses rangées sont une [liste virtuelle](/fr/nebula/virtualization) : la démo ci-dessous contient 100 000 photos et construit quelques dizaines de cases. Redimensionnez la fenêtre : les colonnes suivent, et la photo du haut reste en vue.

```sh
ream nebula:add virtual-grid
```

Organisme · `organisms/VirtualGrid.ts` · `primitives/virtualList.ts`, `primitives/direction.ts`

## Utilisation

<Demo name="virtual-grid" :min-height="480" />

```ts
import { html } from '@c9up/aurora'
import { VirtualGrid } from '@c9up/nebula'

html`${VirtualGrid<Photo>({
  items: photos,
  minItemWidth: 180,
  label: 'Photos',
  onActivate: (photo) => ouvrir(photo),
  render: (photo) => html`<img src="${photo.url}" alt="${photo.alt}" class="aspect-square w-full rounded-lg object-cover" />`,
})}`
```

## Les colonnes

`minItemWidth` est la largeur minimale d'une case : la grille en met autant que la largeur en contient, écarts compris, et partage le reste entre elles. Un `ResizeObserver` refait le compte quand la largeur de la grille change, et l'élément qui était en haut de la vue y reste. Une grille sans largeur (dans un onglet caché) garde ses colonnes.

L'écart est la variable CSS `--grid-gap`, `--spacing(4)` par défaut, posée sur la racine : `class: '[--grid-gap:--spacing(2)]'` le réduit. La hauteur est aussi celle de la racine, `h-[32rem]` par défaut.

Une dernière rangée incomplète garde à ses cases la largeur des autres : des parts vides la complètent.

## Les rangées

Une rangée a la hauteur de sa plus haute case, mesurée une fois construite : des cases de hauteurs différentes conviennent. `rowHeight` est l'estimation des rangées pas encore construites, écart compris : plus elle est juste, plus la barre de défilement est stable. Donnez un nouveau tableau à `items` (ou un signal) pour changer la liste : les cases dont l'`itemKey` reste gardent leur DOM. La case active suit son élément par `itemKey` quand les éléments se déplacent ; quand son élément disparaît (ou sans `itemKey`), elle garde sa place parmi les éléments restants, si bien qu'`aria-activedescendant` nomme toujours une case qui existe. Une grille vidée oublie sa case active, et repart de zéro une fois remplie.

## Ce qu'elle ne fait pas

Chaque rangée est une ligne de cases : pas de disposition en maçonnerie, aux colonnes de hauteurs inégales, et pas de case sur deux colonnes. Les éléments sont tous en mémoire : un catalogue chargé page par page depuis un serveur n'est pas couvert. La sélection de plusieurs cases est laissée à l'appelant, par `onActivate`.

## API

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | Les éléments, dans l'ordre de lecture. |
| `render` | `(item: T, index: number) => Slot` | — | Le contenu d'une case. |
| `itemKey` | `(item: T, index: number) => string \| number` | l'index | Une clé stable par élément : sa case garde son DOM quand l'élément se déplace. |
| `minItemWidth` | `number` | `200` | La largeur minimale d'une case, en pixels : elle fixe le nombre de colonnes. |
| `rowHeight` | `number` | `240` | La hauteur d'une rangée avant sa mesure, écart compris, en pixels. |
| `initialColumns` | `number` | `3` | Les colonnes supposées tant que la largeur n'est pas lue : sur le serveur, et sur le client jusqu'au montage. |
| `initialViewport` | `number` | `512` | La hauteur supposée avant sa mesure : elle fixe les rangées rendues par le serveur. |
| `overscan` | `number` | `2` | Les rangées construites au-delà de chaque bord de la vue. |
| `label` | `string` | `"Grid"` | Le nom accessible de la grille. |
| `onActivate` | `(item: T, index: number) => void` | — | Entrée, Espace ou un clic sur une case. |
| `emptyMessage` | `Child` | `"Nothing to show."` | Affiché quand il n'y a aucun élément. |
| `class` | `string` | — | Sur la racine. Sa hauteur est celle de la grille ; `--grid-gap` est l'écart entre les cases. |

## Accessibilité

La grille suit le pattern grid de WAI-ARIA. Elle prend le focus elle-même (`tabindex="0"`) et nomme la case active avec `aria-activedescendant` : une case qui sort de la vue et disparaît n'emporte pas le focus.

| Touche | Va à |
|---|---|
| Flèches gauche et droite | La case précédente et suivante de la rangée (inversées dans une page de droite à gauche). |
| Flèches haut et bas | La case au-dessus et au-dessous ; d'une rangée pleine vers une dernière rangée incomplète, sa dernière case. |
| Début, Fin | La première et la dernière case de la rangée. |
| Ctrl+Début, Ctrl+Fin | Le premier et le dernier élément. |
| Page préc., Page suiv. | Un écran de rangées plus haut ou plus bas, même colonne. |
| Entrée, Espace | Active la case (`onActivate`). |

`aria-rowcount` et `aria-colcount` donnent la taille de toute la grille, et chaque rangée et chaque case porte son `aria-rowindex` et son `aria-colindex` : un lecteur d'écran annonce « rangée 4 012 sur 25 000 » pour une rangée dont les voisines ne sont pas construites. Les parts vides d'une dernière rangée incomplète sont `aria-hidden`. La case active n'a son anneau que quand la grille a le focus clavier.

Donnez à la grille un `label` qui dit ce qu'elle contient, et à chaque image son `alt` : la case est lue par son contenu.

## Rendu serveur

Le serveur rend les premières rangées qui remplissent `initialViewport`, en `initialColumns` colonnes, dans le flux, chaque case une part de sa rangée. Il n'envoie aucun attribut `style` : une Content-Security-Policy sans `'unsafe-inline'` l'accepte. Une fois le script exécuté, les colonnes suivent la vraie largeur.
