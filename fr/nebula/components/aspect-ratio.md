# AspectRatio

Une boîte qui garde son rapport largeur/hauteur quand sa largeur change : une photo dans une grille, un cadre vidéo, une carte. Aucun JavaScript ne la mesure : la hauteur vient d'un SVG vide dont le `viewBox` porte le rapport, et un SVG en pleine largeur est exactement aussi haut que son viewBox le dit. Le rapport est un nombre quelconque, il ne peut donc pas être une classe utilitaire, et ce n'est pas non plus un attribut `style` : une Content-Security-Policy sans `'unsafe-inline'` les bloque, et un style posé par script n'arrive qu'à l'hydratation. Un `viewBox` est dans le balisage du serveur et aucune politique n'y touche : la boîte a sa hauteur dès le premier affichage.

L'enveloppe est `relative w-full` : sa largeur vient de son conteneur, sa hauteur du rapport. Le contenu est posé dans une boîte en `absolute inset-0` par-dessus, et c'est cette boîte que `class` habille, comme dans Radix : un fond ou un arrondi couvre exactement la boîte du rapport, et `flex items-center justify-center` centre le contenu. Le contenu la remplit avec `size-full`, ou se positionne lui aussi en `absolute inset-0`. Pour dimensionner l'ensemble, dimensionnez son conteneur.

```sh
ream nebula:add aspect-ratio
```

Atome · `atoms/AspectRatio.ts` · aucune dépendance

## Utilisation

<Demo name="aspect-ratio" />

```ts
import { html } from '@c9up/aurora'
import { AspectRatio } from '@c9up/nebula'

html`<div class="w-full max-w-sm">
  ${AspectRatio({
    ratio: 16 / 9,
    class: 'rounded-lg bg-muted',
    children: html`<img
      src="/photo.webp"
      alt="Photo"
      class="size-full rounded-lg object-cover grayscale dark:brightness-20"
    >`,
  })}
</div>`
```

## Exemples

### Des carrés en grille

`ratio` vaut `1` par défaut. Avec `object-cover`, des photos de toutes formes s'alignent en une grille de carrés :

```ts
html`<div class="grid grid-cols-3 gap-2">
  ${photos.map((photo) => AspectRatio({
    class: 'bg-muted overflow-hidden rounded-md',
    children: html`<img src="${photo.src}" alt="${photo.alt}" class="h-full w-full object-cover">`,
  }))}
</div>`
```

### Un cadre intégré

Une `<iframe>` a sa propre taille intrinsèque ; positionnée en `absolute inset-0`, elle remplit la boîte à la place :

```ts
AspectRatio({
  ratio: 16 / 9,
  class: 'bg-muted rounded-lg',
  children: html`<iframe src="/embed/tour" title="Visite du produit" class="absolute inset-0 h-full w-full rounded-lg"></iframe>`,
})
```

### Suivre un choix

`ratio` prend un accesseur : un aperçu peut basculer entre portrait et paysage.

```ts
import { signal } from '@c9up/aurora'

const portrait = signal(false)

AspectRatio({
  ratio: () => (portrait() ? 3 / 4 : 4 / 3),
  class: 'bg-muted rounded-lg',
  children: preview,
})
```

## API

### AspectRatio

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Ce que contient la boîte. |
| `ratio` | `Reactive<number>` | `1` | La largeur divisée par la hauteur : `16 / 9` pour du panoramique, `1` pour un carré. Une valeur qui n'est pas un nombre fini positif compte pour `1`. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier dans les classes de la boîte du contenu (`data-slot="aspect-ratio"`) : une utilitaire en conflit l'emporte. |

## Accessibilité

La boîte n'a pas de rôle et ne dit rien : c'est son contenu qui porte le sens. Une `<img>` à l'intérieur a besoin de son `alt`, une `<iframe>` de son `title`.
