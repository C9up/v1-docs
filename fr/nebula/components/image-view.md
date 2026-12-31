# ImageView

Une image à agrandir et à déplacer, dans un cadre : un plan, un document numérisé, une photo dont les détails comptent. À l'échelle 1, l'image est entière, et elle ne devient jamais plus petite. Une image agrandie ne peut pas être tirée hors de son cadre.

Pour une image que l'on regarde seulement, une balise `<img>` suffit. Pour les pages d'un document, voir [PdfView](/fr/nebula/components/pdf-view).

```sh
ream nebula:add image-view
```

Organisme · `organisms/ImageView.ts`, `lib/zoom.ts` · [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="image-view" />

```ts
import { ImageView } from '@c9up/nebula'

ImageView({
  src: '/plans/rez.png',
  alt: 'Plan du rez-de-chaussée',
})
```

`alt` est obligatoire : il décrit l'image et nomme le cadre. Dites ce que l'image montre.

## Exemples

### La taille du cadre

Le cadre a la largeur de son conteneur et une hauteur de `h-96`. `class` change cela ; l'image tient à l'intérieur, quelles que soient ses proportions.

```ts
ImageView({
  src: '/plans/rez.png',
  alt: 'Plan du rez-de-chaussée',
  class: 'h-[70dvh]',
})
```

### Changer d'image

`src` et `alt` peuvent être des signaux. Un nouveau `src` montre la nouvelle image en entier.

```ts
import { signal } from '@c9up/aurora'

const floor = signal({ src: '/plans/0.png', alt: 'Plan du rez-de-chaussée' })

ImageView({
  src: () => floor().src,
  alt: () => floor().alt,
})
```

### Suivre l'échelle

`onScaleChange` reçoit chaque nouvelle échelle, de 1 à `maxScale`. Il est appelé aussi pendant un geste, de nombreuses fois par seconde : n'y faites rien de coûteux.

```ts
const scale = signal(1)

ImageView({
  src: '/plans/rez.png',
  alt: 'Plan du rez-de-chaussée',
  maxScale: 4,
  onScaleChange: (value) => scale(value),
})
```

### Sans boutons

`controls: false` masque les trois boutons. Les gestes et les touches fonctionnent toujours. Gardez les boutons sauf si vous offrez un autre moyen d'agrandir : tout le monde ne peut pas pincer ni double-cliquer.

```ts
ImageView({
  src: '/plans/rez.png',
  alt: 'Plan du rez-de-chaussée',
  controls: false,
})
```

### Langue

```ts
ImageView({
  src: '/plans/rez.png',
  alt: 'Plan du rez-de-chaussée',
  labels: {
    zoomIn: 'Agrandir',
    zoomOut: 'Réduire',
    reset: 'Image entière',
    hint: 'Plus et moins agrandissent et réduisent, 0 montre l’image entière, les flèches déplacent une image agrandie.',
  },
})
```

Voir [langues](/fr/nebula/languages).

## API

### ImageView

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `src` | `Reactive<string>` | — | L'adresse de l'image. Obligatoire. |
| `alt` | `Reactive<string>` | — | Ce que l'image montre ; nomme aussi le cadre. Obligatoire. |
| `maxScale` | `number` | `8` | La plus grande échelle. Jamais sous 1. |
| `controls` | `boolean` | `true` | Les boutons agrandir, réduire et image entière. |
| `labels` | `Partial<ImageViewLabels>` | anglais | Les mots que le composant écrit lui-même. |
| `onScaleChange` | `(scale: number) => void` | — | Appelé à chaque nouvelle échelle. |
| `class` | `Reactive<string>` | — | Ajoutée aux classes de la racine, qui donnent sa taille au cadre (`h-96 w-full`). |

`ImageViewLabels` et ses valeurs anglaises par défaut :

| Clé | Défaut |
|---|---|
| `zoomIn` | `Zoom in` |
| `zoomOut` | `Zoom out` |
| `reset` | `Whole image` |
| `hint` | `Plus and minus zoom, 0 shows the whole image, the arrow keys move a zoomed image.` |

## Au doigt et à la souris

| Geste | Action |
|---|---|
| Deux doigts | Agrandit autour du point situé entre eux, et déplace en même temps. |
| Un doigt, glissé à la souris | Déplace une image agrandie. |
| Double tape, double-clic | Passe à 2,5 autour de ce point (ou à `maxScale` s'il est plus petit) ; sur une image agrandie, revient à l'image entière. |
| <kbd>Ctrl</kbd> ou <kbd>Cmd</kbd> + molette, pincement du pavé tactile | Agrandit autour du pointeur. |
| Molette seule | Fait défiler la page. |

À l'échelle 1, un doigt posé sur l'image fait défiler la page comme ailleurs. Une fois l'image agrandie, ce doigt déplace l'image et ne fait plus défiler la page : sur un téléphone, laissez de la place autour d'un cadre haut.

## Accessibilité

Le cadre est un groupe qui peut recevoir le focus, nommé par `alt` et décrit par `hint`. Une fois l'échelle stabilisée, elle est annoncée en pourcentage. Un bouton arrivé à une limite est marqué `aria-disabled` et garde le focus.

| Touche, sur le cadre | Action |
|---|---|
| <kbd>+</kbd> ou <kbd>=</kbd> | Agrandit. |
| <kbd>-</kbd> ou <kbd>_</kbd> | Réduit. |
| <kbd>0</kbd> | Montre l'image entière. |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> | Sur une image agrandie, montre ce qui se trouve de ce côté. À l'échelle 1, elles font défiler la page. |
| <kbd>Maj</kbd> + flèche | Déplace quatre fois plus loin. |

## Avant le script

L'image est montrée entière, sans bouton ni cadre qui prenne le focus.
