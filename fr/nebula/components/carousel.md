# Carousel

Une bande de diapositives qui défile horizontalement, construite sur le scroll-snap CSS et `scrollBy` plutôt que sur un script qui anime une transformation. Le défilement natif apporte l'inertie tactile, les gestes du pavé tactile, le rebond propre à la plateforme et le défilement au clavier — tout ce qu'un carrousel à base de transformation doit reconstruire, et réussit d'habitude en partie seulement. Le défilement doux du navigateur se charge de l'animation.

La racine est une `region` qui s'annonce comme un carrousel, et chaque diapositive un `group` nommé « 3 of 7 » : sans cela, un utilisateur de lecteur d'écran n'a aucun moyen de savoir ce qui est hors champ, puisque la bande qui déborde du bord ne lui dit rien. Quand la diapositive courante change, une région live polie dit « Slide 2 of 5 ».

```sh
ream nebula:add carousel
```

Organisme · `organisms/Carousel.ts` · [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="carousel" />

```ts
import { html } from '@c9up/aurora'
import {
  Card, CardContent, Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious,
} from '@c9up/nebula'

Carousel({
  class: 'w-full max-w-[12rem] sm:max-w-xs',
    label: 'Carrousel',
    roleDescription: 'carrousel',
  children: () => html`
    ${CarouselContent({
      children: Array.from({ length: 5 }, (_unused, index) =>
        CarouselItem({
          roleDescription: 'diapositive',
          label: (position, count) => `${position} sur ${count}`,
          children: html`<div class="p-1">${Card({
            children: CardContent({
              class: 'flex aspect-square items-center justify-center p-6',
              children: html`<span class="text-4xl font-semibold">${index + 1}</span>`,
            }),
          })}</div>`,
        }),
      ),
    })}
    ${CarouselPrevious({ label: 'Diapositive précédente' })}
    ${CarouselNext({ label: 'Diapositive suivante' })}
  `,
})
```

Les `children` de `Carousel` sont typés `Parts` : le `() =>` est ce qui permet aux diapositives et aux flèches de le trouver — voir [composition](/fr/nebula/composition). Les flèches se placent hors de la bande, à trois rem de chaque côté : laissez-leur de la place autour du carrousel.

## Exemples

### Des diapositives à partir de données

Chaque diapositive prend sa position au moment où elle est construite, et le total est lu quand les libellés sont écrits : une liste parcourue une fois est numérotée de « 1 of 5 » à « 5 of 5 ».

```ts
import { html } from '@c9up/aurora'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, Image } from '@c9up/nebula'

Carousel({
  label: 'Galerie',
  class: 'mx-12',
  children: () => html`
    ${CarouselContent({
      children: photos.map((photo) =>
        CarouselItem({ children: Image({ src: photo.src, alt: photo.alt, layout: 'full-width' }) }),
      ),
    })}
    ${CarouselPrevious()}
    ${CarouselNext()}
  `,
})
```

Construisez les diapositives comme une valeur, comme ici. Les positions sont seulement distribuées, jamais reprises : des diapositives reconstruites par un accesseur prendraient de nouvelles positions après les anciennes, et leurs libellés ne correspondraient plus.

### Plusieurs diapositives par vue

Une diapositive fait toute la largeur de la bande. Donnez-lui une base plus petite pour en montrer plusieurs. Chaque diapositive porte sa propre marge (`pl-4`), la fraction n'a donc pas besoin de correction :

```ts
CarouselItem({ class: 'md:basis-1/2 lg:basis-1/3', children: 'Un' })
```

Suivant et Précédent font défiler d'une diapositive : avec trois par vue, chaque appui fait entrer une nouvelle diapositive, et le scroll-snap pose la bande sur le bord d'une diapositive.

### Vertical

```ts
Carousel({
  orientation: 'vertical',
  class: 'my-12',
  children: () => html`
    ${CarouselContent({ class: 'h-72', children: html`${CarouselItem({ children: 'Un' })}${CarouselItem({ children: 'Deux' })}` })}
    ${CarouselPrevious()}
    ${CarouselNext()}
  `,
})
```

La bande devient une colonne plafonnée à `max-h-96`, les flèches passent au-dessus et au-dessous en pointant vers le haut et le bas, et les touches fléchées deviennent <kbd>↑</kbd> et <kbd>↓</kbd>. `orientation` est lue une fois.

### Lire la diapositive courante

`setApi` vous donne l'API du carrousel une fois, quand il est monté et mesuré. Ses `selectedIndex` et `count` sont des signaux : un compteur tient en un accesseur.

<Demo name="carousel-api" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Card, CardContent, Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious,
} from '@c9up/nebula'

const api = signal<CarouselApi | undefined>(undefined)

html`<div class="mx-auto max-w-[10rem] sm:max-w-xs">
  ${Carousel({
    setApi: api,
    label: 'Carrousel',
    roleDescription: 'carrousel',
    announcement: (position, count) => `Diapositive ${position} sur ${count}`,
    class: 'w-full max-w-xs',
    children: () => html`
      ${CarouselContent({
        children: Array.from({ length: 5 }, (_unused, index) =>
          CarouselItem({
            roleDescription: 'diapositive',
            label: (position, count) => `${position} sur ${count}`,
            children: Card({
              class: 'm-px',
              children: CardContent({
                class: 'flex aspect-square items-center justify-center p-6',
                children: html`<span class="text-4xl font-semibold">${index + 1}</span>`,
              }),
            }),
          }),
        ),
      })}
      ${CarouselPrevious({ label: 'Diapositive précédente' })}
      ${CarouselNext({ label: 'Diapositive suivante' })}
    `,
  })}
  <div class="py-2 text-center text-sm text-muted-foreground">${() => {
    const carousel = api()
    return carousel === undefined ? '' : `Diapositive ${carousel.selectedIndex() + 1} sur ${carousel.count()}`
  }}</div>
</div>`
```

Un signal sert aussi de setter : `setApi: api` range directement l'API. Une partie à vous placée dans le carrousel (des points, un compteur dans une diapositive) appelle `useCarousel()` pendant sa mise en place et reçoit la même API. Pour exécuter du code à chaque changement, appelez `api.onSelect((index) => …)` ; l'appel renvoie de quoi retirer l'écouteur.

La diapositive sélectionnée est celle qui commence la vue. Les flèches et `scrollNext()` la déplacent tout de suite ; un glisser, une molette ou un balayage la déplacent quand la bande s'arrête. Avec plusieurs diapositives par vue, les dernières ne commencent jamais la vue : `selectedIndex` s'arrête avant `count - 1`.

### Options

`opts` reprend les options d'embla qu'une bande défilante peut honorer. Elle est lue une fois.

| Option | Effet |
|---|---|
| `loop` | La dernière diapositive enchaîne sur la première, et inversement, sans retour visible. |
| `align` | Où se place la diapositive sélectionnée dans la vue : `'start'` (défaut), `'center'` ou `'end'`. Elle règle `snap-start`, `snap-center` ou `snap-end` sur les diapositives. |
| `slidesToScroll` | Combien de diapositives une flèche fait avancer : un nombre, ou `'auto'` pour autant qu'il en tient dans la vue. |
| `startIndex` | Le cran affiché au départ, sans animation. |
| `dragFree` | Pas d'accroche : la bande s'arrête où le geste finit, et la sélection suit. |

Un cran est un endroit où la bande s'arrête. Il y en a un toutes les `slidesToScroll` diapositives et, sans `loop`, ceux qui dépasseraient la fin de la bande sont fondus dans le dernier atteignable, comme embla les élague : cinq diapositives dans une vue de trois ont trois crans, et `selectedIndex` monte jusqu'à 2 (`snapCount` vaut 3, `count` vaut 5).

### Boucle

<Demo name="carousel-loop" />

```ts
Carousel({ opts: { loop: true }, children: () => html`…` })
```

Une fois le script lancé, la bande est entourée d'une copie des diapositives de chaque côté. Ces copies sont `aria-hidden` et `inert` : un lecteur d'écran ne les rencontre jamais. Une flèche au-delà de la dernière diapositive défile dans la copie de la première ; quand le défilement s'arrête, la bande saute d'un tour vers la vraie diapositive, ce qui a exactement le même aspect : la bande ne revient jamais en arrière sur toute sa longueur. Sans script, c'est la bande à accroche simple, sans copies, avec les deux flèches à ses bords.

Limites : les copies sont prises une fois, au montage du carrousel, une diapositive ajoutée plus tard n'est donc pas bouclée, et une copie est un instantané de sa diapositive : un écouteur ou un texte réactif dans une diapositive ne tourne pas dans la copie.

### Lecture automatique

<Demo name="carousel-autoplay" />

```ts
import { Carousel, CarouselContent, CarouselNext, CarouselPlayPause, CarouselPrevious } from '@c9up/nebula'

Carousel({
  opts: { loop: true },
  autoplay: { delay: 2500 },
  children: () => html`
    ${CarouselContent({ children: slides })}
    ${CarouselPrevious()}
    ${CarouselNext()}
    ${CarouselPlayPause()}
  `,
})
```

La bande avance d'un pas toutes les `delay` millisecondes (4000 par défaut), de la fin vers la première diapositive, ou en faisant le tour de la boucle. Elle se retient, puis reprend, tant que le pointeur est sur le carrousel (`pauseOnHover`) ou que le focus y est (`pauseOnFocus`). Un appui sur la bande ou une touche fléchée l'arrête pour de bon (`stopOnInteraction`), jusqu'à ce que `CarouselPlayPause` ou `api.play()` la relance. Sous `prefers-reduced-motion: reduce`, elle ne démarre jamais, et s'arrête si la préférence s'active. Elle attend tant que la page est cachée.

Ajoutez toujours un `CarouselPlayPause` : un contenu qui bouge tout seul doit pouvoir être arrêté (WCAG 2.2.2). Son nom dit ce que fait l'appui (« Pause autoplay », puis « Start autoplay »).

### L'exemple d'API de shadcn

L'exemple `carousel-api` de shadcn fonctionne tel quel, avec les noms de méthodes d'embla :

<Demo name="carousel-embla-api" />

```ts
Carousel({
  setApi: (api) => {
    count(api.scrollSnapList().length)
    current(api.selectedScrollSnap() + 1)
    api.on('select', () => current(api.selectedScrollSnap() + 1))
  },
  children: () => html`…`,
})
```

`setApi` est appelé une fois le carrousel monté et mesuré : `scrollSnapList()` contient donc déjà les crans.

## API

### Carousel

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Un `CarouselContent`, puis les flèches. |
| `label` | `string` | `'Carousel'` | Le nom accessible de la région. |
| `roleDescription` | `string` | `'carousel'` | Comment un lecteur d'écran appelle la région. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | L'axe de défilement, et les touches fléchées qui le font avancer. |
| `opts` | `CarouselOptions` | — | Les options d'embla, lues une fois : `loop`, `align` (`'start' \| 'center' \| 'end'`), `slidesToScroll` (un nombre ou `'auto'`), `startIndex`, `dragFree`. |
| `autoplay` | `boolean \| number \| CarouselAutoplayOptions` | — | Défile tout seul : `true`, un délai en millisecondes, ou `{ delay, pauseOnHover, pauseOnFocus, stopOnInteraction, playOnInit, stopOnLastSnap }` (par défaut `4000`, `true`, `true`, `true`, `true`, `false`). Ne démarre jamais sous `prefers-reduced-motion`. |
| `setApi` | `(api: CarouselApi) => void` | — | Reçoit l'API du carrousel une fois, quand il est prêt (monté et mesuré). |
| `announcement` | `(position: number, count: number) => string` | `` `Slide ${position} of ${count}` `` | Ce que dit la région live quand la diapositive sélectionnée change. `position` compte à partir de 1. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la région. |

### CarouselApi, useCarousel

Ce que reçoit `setApi`, et ce que `useCarousel()` renvoie à une partie placée dans un `Carousel` (appelée hors d'un carrousel, elle lève une erreur).

| Membre | Type | Description |
|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | L'axe du carrousel. |
| `selectedIndex` | `ReadSignal<number>` | La diapositive qui commence la vue, à partir de 0. |
| `count` | `ReadSignal<number>` | Le nombre de diapositives de la bande. |
| `canScrollPrev`, `canScrollNext` | `ReadSignal<boolean>` | Si la bande peut défiler en arrière ou en avant. Les flèches les lisent. |
| `scrollTo(index)` | `(index: number) => void` | Fait défiler pour que la diapositive `index` commence la vue. Un index hors limites est ramené dans les bornes. |
| `scrollPrev()`, `scrollNext()` | `() => void` | Une diapositive en arrière ou en avant, comme les flèches. |
| `onSelect(listener)` | `(listener: (index: number) => void) => () => void` | Appelle `listener` à chaque changement de diapositive sélectionnée. Renvoie de quoi le retirer. |
| `snapCount` | `ReadSignal<number>` | Le nombre de crans de la bande. `slidesToScroll` et la fin de la bande les déterminent : il peut être inférieur à `count`. |
| `isPlaying` | `ReadSignal<boolean>` | Si le défilement automatique est actif. Un survol ou le focus le retient sans l'éteindre. |
| `selectedScrollSnap()` | `() => number` | Le nom d'embla pour le cran sélectionné, à partir de 0. |
| `scrollSnapList()` | `() => number[]` | La place de chaque cran le long de la bande, de 0 à 1. Sa `length` est le nombre de crans. |
| `on(event, listener)`, `off(event, listener)` | `(event: 'select' \| 'settle', listener: (api: CarouselApi) => void) => CarouselApi` | Les écouteurs d'embla : `select` quand le cran sélectionné change, `settle` quand la bande s'arrête. |
| `scrollTo(index, jump?)` | `(index: number, jump?: boolean) => void` | `jump` saute l'animation. |
| `play()`, `stop()` | `() => void` | Démarre ou arrête le défilement automatique (sans effet sans la prop `autoplay`). |

### CarouselContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les `CarouselItem`. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du conteneur défilant. |

### CarouselItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu de la diapositive. |
| `roleDescription` | `string` | `'slide'` | Comment un lecteur d'écran appelle une diapositive. |
| `label` | `(position: number, count: number) => string` | `` `${position} of ${count}` `` | Le nom de la diapositive d'après sa position. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la diapositive ; `basis-*` fixe la part de la bande qu'elle occupe. |

### CarouselPrevious, CarouselNext

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | `'Previous slide'` / `'Next slide'` | Le nom accessible de la flèche. |
| `variant` | `ButtonVariants['variant']` | `'outline'` | La variante de bouton de la flèche. |
| `size` | `ButtonVariants['size']` | `'icon-sm'` | La taille de bouton de la flèche. |
| `class` | `Reactive<string>` | — | Fusionnée après les classes du bouton et le placement. |

### CarouselPlayPause

Le bouton qui arrête et relance le défilement automatique. Il reste caché tant que le script n'a pas tourné (sans script rien ne défile) et il est désactivé sous `prefers-reduced-motion`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `pauseLabel` | `string` | `'Pause autoplay'` | Son nom pendant que le carrousel défile. |
| `playLabel` | `string` | `'Start autoplay'` | Son nom quand il est arrêté. |
| `variant` | `ButtonVariants['variant']` | `'outline'` | La variante du bouton. |
| `size` | `ButtonVariants['size']` | `'icon-sm'` | La taille du bouton. |
| `class` | `Reactive<string>` | — | Fusionnée après les classes du bouton et le placement (au-dessus de la bande, à droite). |

## Accessibilité

La racine est `role="region"` avec `aria-roledescription="carousel"` et un `aria-label` tiré de `label`. Chaque diapositive est `role="group"` avec `aria-roledescription="slide"` et un `aria-label` comme « 3 of 7 ». Les flèches sont des `<button>` natifs nommés par `label`, désactivés au début et à la fin de la bande, d'après la position de défilement.

Quand la diapositive sélectionnée change, une région live invisible (`aria-live="polite"`) dit « Slide 2 of 5 », comme le demande le motif carrousel de WAI-ARIA pour un carrousel qui ne tourne pas tout seul. Le défilement ne déplace pas le focus et ne change pas le balisage : rien d'autre ne serait annoncé. La région est vide au chargement, rien n'est donc lu avant le premier changement.

Tant que le carrousel défile, la région live est `aria-live="off"` : une nouvelle diapositive toutes les quelques secondes couvrirait la voix du lecteur. Elle redevient polie dès qu'un survol ou le focus retient la rotation, et quand la rotation s'arrête : la diapositive courante n'est donc annoncée que lorsqu'une personne la déplace. `CarouselPlayPause` est un `<button>` natif nommé par ce qu'il fait ; il est désactivé sous `prefers-reduced-motion`, où rien ne défile.

Le conteneur défilant prend le focus (`tabindex="0"`) : la bande peut être atteinte et défiler au clavier même sans les flèches.

| Touche | Action |
|---|---|
| <kbd>←</kbd> / <kbd>→</kbd> | Défile en arrière / en avant d'une diapositive (horizontal). |
| <kbd>↑</kbd> / <kbd>↓</kbd> | La même chose, quand `orientation` vaut `vertical`. |

Les touches sont écoutées sur toute la région : elles fonctionnent avec le focus sur la bande, sur une flèche, ou sur n'importe quoi à l'intérieur d'une diapositive — y compris un champ de texte, dont les flèches ne déplacent alors plus le curseur.

Tous les textes intégrés sont des props — `label`, `roleDescription` et `announcement(position, count)` sur `Carousel`, `roleDescription` et `label(position, count)` sur `CarouselItem`, `label` sur chaque flèche : voir [langues](/fr/nebula/languages).
