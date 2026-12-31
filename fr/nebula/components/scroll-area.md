# ScrollArea

Un conteneur défilant dont les barres sont redessinées comme le fait Radix : une piste et un pouce qu'on peut faire glisser, un clic sur la piste pour y sauter, et un `type` qui décide quand elles s'affichent (`hover`, `scroll`, `auto`, `always`) avec un `scrollHideDelay`. Le défilement reste natif : la zone visible est une vraie boîte à débordement, si bien que la molette, le toucher avec son inertie, le clavier et les lecteurs d'écran agissent dessus, et le composant ne gère ni molette ni toucher. Seule la barre est dessinée, et la taille et la position de son pouce sont posées par script d'après les mesures de défilement.

Avant l'exécution du script — et dans un rendu serveur — la zone est une simple boîte défilante avec la fine barre native. Les barres natives ne sont masquées qu'une fois le script chargé et ses propres barres dessinées. Sur un écran tactile, les barres dessinées ne prennent jamais le toucher : faire défiler le contenu au doigt n'est pas modifié.

`ScrollBar` est la partie de shadcn : placez-en une dans un `ScrollArea` pour dessiner une barre de cette orientation. Sans elle, la zone dessine la barre de sa propre `orientation`.

Un conteneur ne défile qu'une fois borné : donnez-lui une hauteur — ou une largeur, pour un défilement horizontal.

```sh
ream nebula:add scroll-area
```

Atome · `atoms/ScrollArea.ts` · aucune dépendance

## Utilisation

<Demo name="scroll-area" />

```ts
import { html } from '@c9up/aurora'
import { ScrollArea, Separator } from '@c9up/nebula'

const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`)

ScrollArea({
  class: 'h-72 w-48 rounded-md border',
  children: html`<div class="p-4">
    <h4 class="mb-4 text-sm leading-none font-medium">Étiquettes</h4>
    ${tags.map((tag) => html`<div class="text-sm">${tag}</div>${Separator({ class: 'my-2' })}`)}
  </div>`,
})
```

## Exemples

### Une liste

```ts
import { html } from '@c9up/aurora'
import { ScrollArea, Separator } from '@c9up/nebula'

const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`)

ScrollArea({
  class: 'h-72 w-48 rounded-md border',
  children: html`<div class="p-4">
    <h4 class="mb-4 text-sm leading-none font-medium">Versions</h4>
    ${tags.map((tag) => html`<div class="text-sm">${tag}</div>${Separator({ class: 'my-2' })}`)}
  </div>`,
})
```

### Horizontal

L'exemple de shadcn : une rangée plus large que la zone, avec un `ScrollBar` horizontal parmi les enfants. La rangée doit être plus large que la zone — `w-max` — sinon il n'y a rien à faire défiler :

<Demo name="scroll-area-horizontal" />

```ts
import { ScrollArea, ScrollBar } from '@c9up/nebula'

ScrollArea({
  class: 'w-96 rounded-md border whitespace-nowrap',
  children: html`<div class="flex w-max gap-4 p-4">
    ${photos.map((photo) => html`<figure class="shrink-0">
      <img src="${photo.src}" alt="${photo.alt}" class="h-48 w-36 rounded-md object-cover">
      <figcaption class="text-muted-foreground pt-2 text-xs">${photo.author}</figcaption>
    </figure>`)}
  </div>${ScrollBar({ orientation: 'horizontal' })}`,
})
```

`orientation: 'horizontal'` sur la zone fait la même chose sans la partie : elle défile de côté, coupe à la verticale et dessine la barre horizontale.

### Quand les barres s'affichent

`type` choisit le moment, comme dans Radix. `scrollHideDelay` (en millisecondes, 600 par défaut) est le délai avant qu'une barre `hover` ou `scroll` se masque.

<Demo name="scroll-area-types" />

```ts
ScrollArea({ type: 'always', class: 'h-32', children })
ScrollArea({ type: 'scroll', scrollHideDelay: 1000, class: 'h-32', children })
```

### Deux axes

Pour un tableau plus large et plus haut que sa place :

```ts
ScrollArea({ orientation: 'both', class: 'max-h-96 rounded-md border', children: wideTable })
```

### Un contenu qui change

`children` prend un accesseur :

```ts
ScrollArea({ class: 'h-64', children: () => messages().map((message) => html`<p>${message}</p>`) })
```

### Les classes seules

Un élément qui défile déjà — un `<pre>`, le corps d'une boîte de dialogue — reçoit la même barre avec `scrollAreaClasses` :

```ts
import { cn, scrollAreaClasses } from '@c9up/nebula'

html`<pre class="${cn(scrollAreaClasses, 'max-h-96 rounded-md bg-muted p-4 text-sm')}">${source}</pre>`
```

## API

### ScrollArea

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Ce qui défile. |
| `orientation` | `Reactive<'vertical' \| 'horizontal' \| 'both'>` | `'vertical'` | L'axe qui peut défiler ; l'autre est coupé. |
| `type` | `Reactive<'hover' \| 'scroll' \| 'auto' \| 'always'>` | `'hover'` | Quand les barres s'affichent. `hover` : tant que le pointeur est sur la zone (et pendant qu'elle défile, le toucher n'ayant pas de survol). `scroll` : pendant qu'elle défile ou que le pointeur est sur la barre. `auto` : dès qu'il y a quelque chose à faire défiler. `always` : toujours. |
| `scrollHideDelay` | `Reactive<number>` | `600` | Millisecondes avant qu'une barre `hover` ou `scroll` se masque. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier, sur la racine : une utilitaire en conflit l'emporte. C'est là que va la hauteur ou la largeur qui la borne (`h-72`, `max-h-96` : la zone visible suit). |

### ScrollBar

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | L'axe que suit la barre. Une barre d'un axe que la zone coupe laisse cet axe défiler. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |

La zone dessine la barre de chaque axe qu'elle fait défiler, sauf si vous placez vous-même un `ScrollBar` de cette orientation. Un `ScrollBar` peut arriver et repartir avec le contenu, par exemple une fois un tableau chargé. La barre est `aria-hidden` : elle double ce que le défilement dit déjà.

### Les parties

La racine est `data-slot="scroll-area"` ; l'élément qui défile est `data-slot="scroll-area-viewport"` — l'élément à donner à une liste virtuelle comme défileur ; la barre est `scroll-area-scrollbar` avec `data-orientation` et `data-state` (`visible` ou `hidden`), le pouce `scroll-area-thumb`.

### Avec une liste virtuelle

La zone visible est le défileur. Donnez-la à `virtualList` par `scrollElement`, une fois montée :

```ts
const list = virtualList({
  container: () => rows,
  scrollElement: () => host.querySelector('[data-slot=scroll-area-viewport]'),
  count: () => items.length,
  size: 32,
})
```

Le pouce suit la taille totale de la liste quand elle grandit ou est mesurée.

### scrollAreaClasses

`scrollAreaClasses: string` — les classes de la fine barre native (pas les barres dessinées), avec `relative overflow-auto` et l'anneau de focus, pour un élément qui doit défiler comme une `ScrollArea` sans en être une.

## Accessibilité

Le défilement est celui du navigateur : la molette, le toucher, et les touches de défilement — flèches, <kbd>Page préc.</kbd>, <kbd>Page suiv.</kbd>, <kbd>Espace</kbd>, <kbd>Début</kbd>, <kbd>Fin</kbd> — dès que le focus est dans la zone. Le composant ne gère lui-même aucune touche et n'ajoute aucun rôle. Une fois monté, il donne `tabindex="0"` à la zone visible tant qu'il y a quelque chose à faire défiler sur un axe qui a une barre, si bien que le clavier l'atteint même quand elle ne contient que du texte ; avant l'exécution du script, cela dépend des navigateurs qui rendent d'eux-mêmes les conteneurs défilants focalisables. Les barres dessinées ne sont pas des arrêts de tabulation et sont masquées aux lecteurs d'écran. Sur un écran tactile, les barres ne prennent aucun toucher : le défilement et son inertie restent ceux du navigateur. Quand la zone elle-même a le focus, elle dessine un anneau sur `:focus-visible`, comme le viewport de shadcn.
