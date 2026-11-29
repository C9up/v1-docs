# Bento

Une grille de tuiles de tailles différentes : une large, une haute, quelques petites, chacune avec un visuel en haut et un titre dessous. Les pages d'accueil s'en servent pour présenter les fonctions d'un produit. shadcn n'en fournit pas ; la forme suit le [BentoGrid de Magic UI](https://magicui.design/docs/components/bento-grid) (MIT), découpé en parties comme [Card](/fr/nebula/components/card).

`BentoGrid` fixe les colonnes, la hauteur des rangées et l'espacement. Chaque `BentoItem` dit combien de colonnes et de rangées il occupe. La grille lit sa propre largeur, pas celle de la fenêtre : sous 36rem elle n'a qu'une colonne, dès 36rem elle prend `columns`, et dès 56rem les valeurs de `wide`. Elle se comporte de la même façon dans une page, une mise en page à barre latérale ou une boîte de dialogue.

```sh
ream nebula:add bento
```

Molécule · `molecules/Bento.ts` · aucune dépendance

## Utilisation

<Demo name="bento" />

```ts
import { html } from '@c9up/aurora'
import {
  ArrowRightIcon,
  BellIcon,
  BentoGrid,
  BentoItem,
  BentoItemDescription,
  BentoItemFooter,
  BentoItemHeader,
  BentoItemIcon,
  BentoItemMedia,
  BentoItemTitle,
  buttonVariants,
  CalendarIcon,
  FileCodeIcon,
  FolderIcon,
  GlobeIcon,
  SearchIcon,
} from '@c9up/nebula'

const learnMore = () => html`<span class="${buttonVariants({ variant: 'link', size: 'sm', class: 'px-0' })}">
  En savoir plus${ArrowRightIcon({ class: 'rtl:rotate-180' })}
</span>`
// Les visuels montent un peu au survol ; BentoItemMedia estompe leur bas.
const lift = 'px-4 pt-4 transition-transform duration-300 ease-out group-hover/bento-item:-translate-y-1 motion-reduce:transition-none'

const files = html`<div class="${`grid grid-cols-3 gap-2 ${lift}`}">
  ${['q3.pdf', 'logo.svg', 'notes.md'].map(
    (name) => html`<div class="flex items-center gap-1.5 rounded-lg border bg-muted/40 px-2.5 py-2">
      ${FileCodeIcon({ class: 'size-4 shrink-0 text-muted-foreground' })}
      <span class="text-xs font-medium">${name}</span>
    </div>`,
  )}
</div>`

const notifications = html`<div class="${`flex flex-col gap-2 ${lift}`}">
  ${[
    ['Anna a partagé un fichier', '2 min'],
    ['Léo vous a mentionné', '15 min'],
    ['Mia a commenté', '1 h'],
    ['Nouvelle connexion', '3 h'],
  ].map(
    ([text, time]) => html`<div class="flex items-center gap-3 rounded-lg border bg-background px-3 py-2">
      ${BellIcon({ class: 'size-4 shrink-0 text-muted-foreground' })}
      <span class="flex-1 text-sm">${text}</span>
      <span class="shrink-0 text-xs text-muted-foreground">${time}</span>
    </div>`,
  )}
</div>`

const languages = html`<div class="${`flex flex-wrap gap-2 ${lift}`}">
  ${['English', 'Français', 'Deutsch', 'Español', '日本語'].map(
    (name) => html`<span class="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">${name}</span>`,
  )}
</div>`

const calendar = html`<div class="${`grid grid-cols-7 gap-1 text-center text-xs ${lift}`}">
  ${'LMMJVSD'
    .split('')
    .map((day) => html`<span class="text-muted-foreground">${day}</span>`)}
  ${Array.from({ length: 14 }, (_, index) => index + 1).map(
    (day) => html`<span class="${day === 11 ? 'rounded-md bg-primary py-0.5 text-primary-foreground' : 'py-0.5'}">${day}</span>`,
  )}
</div>`

const search = html`<div class="${`flex flex-col gap-1 ${lift}`}">
  <div class="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm">
    ${SearchIcon({ class: 'size-4 text-muted-foreground' })}
    <span>factures 2026</span>
  </div>
  ${['Factures T1.pdf', 'Factures T2.pdf'].map(
    (name) => html`<span class="px-3 py-1 text-sm text-muted-foreground">${name}</span>`,
  )}
</div>`

// Deux colonnes dès 36rem, trois dès 56rem, comme les [1, 2], [2, 1] de Magic UI.
const tiles = [
  {
    colSpan: 1,
    rowSpan: 1,
    wide: { colSpan: 1 },
    icon: FolderIcon(),
    title: 'Enregistrez vos fichiers',
    description: 'Enregistrés pendant que vous tapez.',
    media: files,
  },
  {
    colSpan: 1,
    rowSpan: 2,
    wide: { colSpan: 2, rowSpan: 1 },
    icon: BellIcon(),
    title: 'Notifications',
    description: 'Sachez quand un fichier est partagé.',
    media: notifications,
  },
  {
    colSpan: 1,
    rowSpan: 1,
    wide: { colSpan: 2 },
    icon: GlobeIcon(),
    title: 'Multilingue',
    description: 'Plus de 100 langues.',
    media: languages,
  },
  {
    colSpan: 1,
    rowSpan: 1,
    wide: { colSpan: 1 },
    icon: CalendarIcon(),
    title: 'Calendrier',
    description: 'Filtrez vos fichiers par date.',
    media: calendar,
  },
  {
    colSpan: 1,
    rowSpan: 1,
    wide: { colSpan: 3 },
    icon: SearchIcon(),
    title: 'Recherche plein texte',
    description: 'Cherchez dans tous vos fichiers.',
    media: search,
  },
] as const

BentoGrid({
  columns: 2,
  wide: { columns: 3 },
  rowHeight: 'md',
  children: tiles.map((tile) =>
    BentoItem({
      colSpan: tile.colSpan,
      rowSpan: tile.rowSpan,
      wide: tile.wide,
      href: '#',
      children: () => html`
        ${BentoItemMedia({ children: tile.media })}
        ${BentoItemHeader({
          children: html`
            ${BentoItemIcon({ children: tile.icon })}
            ${BentoItemTitle({ children: tile.title })}
            ${BentoItemDescription({ children: tile.description })}
          `,
        })}
        ${BentoItemFooter({ children: learnMore() })}
      `,
    }),
  ),
})
```

Cinq tuiles, en trois paliers. Sur un téléphone, elles s'empilent. Dès 36rem, elles remplissent deux colonnes, et la tuile des notifications fait deux rangées de haut. Dès 56rem, elles reprennent la disposition de Magic UI : une petite et une large, une large et une petite, puis la recherche sur les trois colonnes. À chaque palier, elles sont placées dans l'ordre où vous les écrivez. Aucune classe `order-*` ni placement dense ne les déplace : un lecteur d'écran et la touche Tab les parcourent dans l'ordre où elles apparaissent.

## Exemples

### Une tuile avec une action

Sans `href` ni `onClick`, la tuile est un simple `<div>`, et son pied peut contenir un vrai lien ou un vrai bouton, comme chez Magic UI :

```ts
import { Button } from '@c9up/nebula'

BentoItem({
  colSpan: 2,
  children: () => html`
    ${BentoItemMedia({ children: chart })}
    ${BentoItemHeader({ children: html`
      ${BentoItemTitle({ children: 'Chiffre d’affaires mensuel' })}
      ${BentoItemDescription({ children: 'En hausse de 12 % depuis mars.' })}
    ` })}
    ${BentoItemFooter({ children: Button({ variant: 'link', size: 'sm', class: 'px-0', children: 'Ouvrir le rapport', onClick: openReport }) })}
  `,
})
```

### Une tuile qui est un bouton

Avec `onClick`, toute la tuile est un `<button>`. Un bouton ne peut contenir que du contenu en ligne : les parties sont alors des `<span>` et le titre n'est pas un titre de section. Son pied contient du texte, pas un autre bouton :

```ts
BentoItem({
  onClick: () => openSettings(),
  children: () => html`
    ${BentoItemHeader({ children: html`
      ${BentoItemIcon({ children: Settings2Icon() })}
      ${BentoItemTitle({ children: 'Réglages' })}
    ` })}
  `,
})
```

### Des rangées à la taille du contenu

`rowHeight: 'auto'` donne à chaque rangée la hauteur de sa tuile la plus haute, au lieu d'une hauteur fixe. Utilisez-le pour des tuiles de texte sans visuel :

```ts
BentoGrid({ columns: 4, rowHeight: 'auto', gap: 3, children: tiles })
```

### Une disposition pour les grilles larges

`columns`, `colSpan` et `rowSpan` s'appliquent dès que la grille fait 36rem de large. `wide` les change dès 56rem ; ce qu'il omet garde sa valeur de 36rem :

```ts
BentoGrid({
  columns: 2,
  wide: { columns: 3 },
  children: html`
    ${BentoItem({ colSpan: 1, rowSpan: 2, wide: { colSpan: 2, rowSpan: 1 }, children: () => parts })}
    ${BentoItem({ colSpan: 1, wide: { colSpan: 3 }, children: () => parts })}
  `,
})
```

### Un visuel sans fondu

Le média s'estompe sur ses 2 derniers rem : un visuel plus haut que la place qu'il reçoit se dissout dans le titre au lieu d'être coupé. Pour une photo qui doit garder son bord, passez `fade: false` :

```ts
BentoItemMedia({ fade: false, children: html`<img src="/equipe.jpg" alt="" />` })
```

## API

### BentoGrid

Deux éléments : l'extérieur est le conteneur dont la grille et ses tuiles lisent la largeur, l'intérieur est la grille.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les tuiles. |
| `columns` | `Reactive<1 \| 2 \| 3 \| 4 \| 5 \| 6>` | `3` | Les colonnes dès que la grille fait 36rem de large. En dessous, une colonne. |
| `wide` | `Reactive<BentoGridWide>` | — | `{ columns? }` dès 56rem. Sans lui, `columns` s'applique aussi au-delà. |
| `rowHeight` | `Reactive<'auto' \| 'sm' \| 'md' \| 'lg'>` | `'lg'` | La hauteur de chaque rangée : `'sm'` 12rem, `'md'` 16rem, `'lg'` 22rem (celle de Magic UI), `'auto'` la tuile la plus haute. |
| `gap` | `Reactive<2 \| 3 \| 4 \| 6 \| 8>` | `4` | L'espace entre les tuiles, en pas d'espacement. |
| `class` | `Reactive<string>` | — | Sur l'élément extérieur, la boîte que la page dimensionne et place. |
| `id` | `string` | — | L'`id` de l'élément extérieur. |

### BentoItem

Une tuile : une surface de carte, une légère teinte au survol, et ses parties empilées contre son bord bas.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Les parties, dans `() =>` : elles lisent dans la tuile si elle est un lien, un bouton ou un `<div>`. |
| `colSpan` | `Reactive<1 \| 2 \| 3 \| 4 \| 5 \| 6>` | `1` | Les colonnes occupées dès que la grille fait 36rem de large. |
| `rowSpan` | `Reactive<1 \| 2 \| 3 \| 4>` | `1` | Les rangées occupées dès que la grille fait 36rem de large. |
| `wide` | `Reactive<BentoItemWide>` | — | `{ colSpan?, rowSpan? }` dès 56rem. Ce qu'il omet garde `colSpan` et `rowSpan`. |
| `href` | `string` | — | Fait de la tuile un `<a>` vers cette adresse. L'emporte sur `onClick`. |
| `onClick` | `(event: MouseEvent) => void` | — | Fait de la tuile un `<button>`. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier : une utilitaire en conflit l'emporte. |
| `id` | `string` | — | L'`id` de l'élément. |

### BentoItemMedia

Le visuel en haut de la tuile. Il prend la place que l'en-tête et le pied laissent, et ses 2 derniers rem s'estompent : ce qui dépasse se dissout au lieu d'être coupé. Une `<img>` placée directement dedans le couvre.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le visuel. |
| `label` | `string` | — | Ce que montre le visuel, pour un lecteur d'écran. Sans lui, le média est décoratif et caché aux technologies d'assistance. |
| `fade` | `Reactive<boolean>` | `true` | Estompe les 2 derniers rem vers le titre. `false` garde un bord net. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. |

### BentoItemHeader

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | `BentoItemIcon`, `BentoItemTitle` et `BentoItemDescription`, empilés. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. |

### BentoItemIcon

Une icône de 48 px dans la couleur atténuée, qui se réduit à 75 % au survol de la tuile. Cachée aux technologies d'assistance : le titre dit ce qu'est la tuile.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Une icône. Une icône sans classe `size-*` remplit la boîte. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. |

### BentoItemTitle

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le titre, dans la police des titres. |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | Le niveau de titre, lu une fois. Dans une tuile bouton, le titre est un `<span>`. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. Une tuile lien ou bouton lui en donne un par défaut, et en tire son nom. |

### BentoItemDescription

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Une phrase sous le titre, petite et atténuée. Un `<p>`, ou un `<span>` dans une tuile bouton. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. Une tuile lien ou bouton lui en donne un par défaut, et en tire sa description. |

### BentoItemFooter

Replié à une hauteur nulle tant que la tuile n'est ni survolée ni focalisée. En se dépliant, il soulève l'en-tête, comme chez Magic UI.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Une action. Dans une tuile lien ou bouton, du texte seulement : un lien ou un bouton dans un autre est invalide. |
| `class` | `Reactive<string>` | — | Sur la rangée qui contient l'action. |
| `id` | `string` | — | L'`id` du pied. |

## Accessibilité

Une tuile avec `href` est un lien, une tuile avec `onClick` un bouton : le navigateur leur donne la touche Tab, Entrée (et Espace pour le bouton), et l'anneau de focus de nova. Leur nom accessible est le titre (`aria-labelledby`) et leur description la description (`aria-describedby`) : un lecteur d'écran dit « Enregistrez vos fichiers, lien » et pas chaque mot de la tuile.

Le pied est replié, jamais caché : son action reste dans l'ordre de tabulation, et la focaliser le déplie. Un écran tactile ne peut pas survoler : le pied y est toujours déplié (`pointer-coarse`). Si vous réduisez les animations, le pied, l'icône et la teinte changent sans transition.

L'icône est décorative. Le média est décoratif sauf s'il a un `label` ; un média décoratif est caché aux lecteurs d'écran, n'y mettez donc rien de focalisable.

La grille est un `<div>` sans rôle : un lecteur d'écran ne l'annonce pas comme une liste.
