# Avatar

La photo d'un utilisateur, avec un repli quand il n'y en a pas. La balise `<img>` n'apparaît qu'une fois l'image chargée ; d'ici là, le repli s'affiche : pendant le chargement, en cas d'échec, et quand il n'y a pas d'`AvatarImage` du tout. Le balisage du serveur porte donc les initiales, jamais un cercle vide. Pour une image qui se charge d'habitude vite, `delayMs` retient le repli : les initiales ne clignotent pas avant la photo.

C'est ce que les parties partagent par `Avatar` : l'image signale son propre état de chargement, le repli le lit, et aucun des deux ne connaît l'autre. Autour, une pastille d'état pour le coin et un groupe qui empile plusieurs visages.

```sh
ream nebula:add avatar
```

Atome · `atoms/Avatar.ts` · aucune dépendance

## Utilisation

<Demo name="avatar" />

```ts
import { html } from '@c9up/aurora'
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@c9up/nebula'

html`<div class="flex flex-row flex-wrap items-center gap-6 md:gap-12">
  ${Avatar({
    children: () => html`
      ${AvatarImage({ src: '/shadcn.png', alt: '@shadcn', class: 'grayscale' })}
      ${AvatarFallback({ children: 'CN' })}
    `,
  })}
  ${Avatar({
    children: () => html`
      ${AvatarImage({ src: '/evilrabbit.png', alt: '@evilrabbit' })}
      ${AvatarFallback({ children: 'ER' })}
      ${AvatarBadge({ class: 'bg-green-600 dark:bg-green-800' })}
    `,
  })}
  ${AvatarGroup({
    class: 'grayscale',
    children: html`
      ${Avatar({ children: () => html`${AvatarImage({ src: '/shadcn.png', alt: '@shadcn' })}${AvatarFallback({ children: 'CN' })}` })}
      ${Avatar({ children: () => html`${AvatarImage({ src: '/maxleiter.png', alt: '@maxleiter' })}${AvatarFallback({ children: 'LR' })}` })}
      ${Avatar({ children: () => html`${AvatarImage({ src: '/evilrabbit.png', alt: '@evilrabbit' })}${AvatarFallback({ children: 'ER' })}` })}
      ${AvatarGroupCount({ children: '+3' })}
    `,
  })}
</div>`
```

`children` est typé `Parts` : le `() =>` est ce qui permet à l'image et au repli de trouver leur `Avatar` — voir [composition](/fr/nebula/composition). Une `AvatarImage` ou un `AvatarFallback` utilisé hors d'un `Avatar` lève une erreur.

## Exemples

### Initiales seules

Un avatar sans `AvatarImage` affiche son repli tout de suite, sans attendre un chargement qui n'arrivera jamais. Une `AvatarImage` dont le `src` vaut `undefined` ou `''` compte comme absente :

```ts
Avatar({ children: () => AvatarFallback({ children: 'AB' }) })
```

### Tailles

```ts
Avatar({ size: 'sm', children: () => AvatarFallback({ children: 'AB' }) })  // 24 px
Avatar({ children: () => AvatarFallback({ children: 'AB' }) })               // 32 px
Avatar({ size: 'lg', children: () => AvatarFallback({ children: 'AB' }) })  // 40 px
```

Le texte du repli et la pastille suivent la taille de l'avatar.

### Une pastille d'état

`AvatarBadge` se place dans le coin inférieur droit, cerclé de la couleur de fond pour se détacher de la photo. Une icône à l'intérieur prend la taille de la pastille, et disparaît en `sm`, où il n'y a pas la place.

```ts
import { html } from '@c9up/aurora'
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@c9up/nebula'

Avatar({
  children: () => html`
    ${AvatarImage({ src: user.photo, alt: user.name })}
    ${AvatarFallback({ children: user.initials })}
    ${() => (online() ? AvatarBadge({ class: 'bg-green-600' }) : null)}
  `,
})
```

### Un groupe

`AvatarGroup` fait se chevaucher ses avatars et cercle chacun d'eux, pour que la pile se lise comme des visages distincts. `AvatarGroupCount` la clôt avec le nombre de ceux qui n'y figurent pas, et prend la taille des avatars qui l'entourent.

```ts
import { html } from '@c9up/aurora'
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@c9up/nebula'

AvatarGroup({
  children: html`
    ${team.slice(0, 3).map((member) =>
      Avatar({
        children: () => html`
          ${AvatarImage({ src: member.photo, alt: member.name })}
          ${AvatarFallback({ children: member.initials })}
        `,
      }),
    )}
    ${AvatarGroupCount({ children: `+${team.length - 3}` })}
  `,
})
```

`AvatarGroup` ne fournit rien : ses `children` sont une simple valeur, et chaque `Avatar` à l'intérieur garde son propre thunk.

### Une autre personne

Pour montrer quelqu'un d'autre, donnez au même avatar un `src` réactif. Chaque changement relance le chargement : l'état repasse en attente, un chargement encore en cours pour l'image précédente ne compte plus, et une nouvelle image remplace une image cassée — le fallback et un éventuel badge restent en place :

```ts
Avatar({
  children: () => html`
    ${AvatarImage({ src: () => current().photo, alt: () => current().name })}
    ${AvatarFallback({ children: () => current().initials })}
  `,
})
```

## API

### Avatar

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Une `AvatarImage`, un `AvatarFallback`, un `AvatarBadge`. |
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | 24, 32 ou 40 px. Fixée une fois. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. |

### AvatarImage

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `src` | `Reactive<string \| undefined>` | — | `undefined` ou `''` vaut absence d'image : le repli s'affiche d'emblée. |
| `alt` | `Reactive<string>` | `''` | Le nom de la personne. Laissé vide, l'image est décorative. |
| `referrerPolicy` | `ReferrerPolicy` | — | Envoyée avec la requête de l'image. `'no-referrer'` cache l'URL de la page à un autre hôte, comme celui d'une URL d'avatar fournie par un utilisateur. |
| `crossOrigin` | `'anonymous' \| 'use-credentials'` | — | Le mode CORS de cette requête. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de l'`<img>`. |

L'image est d'abord chargée en arrière-plan, et l'`<img>` n'apparaît qu'une fois chargée : une image cassée n'est jamais affichée. Quand `src` change, le chargement reprend : une nouvelle image remplace une image cassée.

### AvatarFallback

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Des initiales, une icône. |
| `delayMs` | `number` | — | Attend ce nombre de millisecondes avant d'afficher le repli : une image rapide ne fait pas clignoter les initiales. Sans lui, le repli s'affiche tout de suite, dans le balisage du serveur aussi. Avec lui, le balisage du serveur n'a pas de repli : le délai commence une fois l'avatar monté. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du repli. |

### AvatarBadge

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Une icône facultative ; masquée en `size: 'sm'`. |
| `class` | `Reactive<string>` | — | Sa couleur, en général. |

### AvatarGroup

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les `Avatar`, puis un `AvatarGroupCount`. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du groupe. |

### AvatarGroupCount

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | `"+3"`, ou une icône. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du compteur. |

## Accessibilité

L'image est une `<img>` native et son `alt` est ce que dit un lecteur d'écran. Il vaut `''` par défaut, ce qui rend la photo décorative — juste quand le nom de la personne est écrit à côté, faux quand l'avatar est seul : donnez-lui alors le nom en `alt`. Le repli est du texte simple, lu tel quel : des initiales seules disent peu de chose, et un avatar isolé est mieux servi par un `alt` d'image ou un nom à côté. `AvatarBadge` n'a pas de texte à lui ; si l'état qu'il montre compte, dites-le en mots à proximité. Rien ici ne prend le focus.
