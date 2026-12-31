# TabBar

Les lieux principaux d'une application, en bas de l'écran d'un téléphone : une icône, un libellé et, s'il y a quelque chose à compter, un compteur. Elle sert aux quelques destinations où l'on va sans cesse.

Ce sont des liens dans une navigation, pas des onglets qui changent de panneau : chaque entrée mène à une page. Pour des panneaux sur une même page, voir [Tabs](/fr/nebula/components/tabs).

```sh
ream nebula:add tab-bar
```

Organisme · `organisms/TabBar.ts` · aucune dépendance

## Utilisation

<Demo name="tab-bar" />

```ts
import { html } from '@c9up/aurora'
import { BellIcon, FolderIcon, TabBar, TabBarItem } from '@c9up/nebula'

TabBar({
  label: 'Lieux principaux',
  class: 'md:hidden',
  children: html`
    ${TabBarItem({ href: '/projets', icon: FolderIcon(), label: 'Projets', active: true })}
    ${TabBarItem({
      href: '/alertes',
      icon: BellIcon(),
      label: 'Alertes',
      count: 3,
      countLabel: (n) => `${n} non lues`,
    })}
  `,
})
```

## Exemples

### Sur téléphone seulement

La barre s'affiche à toutes les largeurs. Pour la réserver aux téléphones, ajoutez `class: 'md:hidden'`.

### Fixée en bas de l'écran

```ts
TabBar({ position: 'fixed', children })
```

Une barre fixée recouvre la fin de la page : laissez de la place sous le contenu, par exemple `pb-20`.

### La page courante

```ts
TabBarItem({
  href: '/alertes',
  icon: BellIcon(),
  label: 'Alertes',
  active: () => path() === '/alertes',
})
```

L'entrée courante reçoit `aria-current="page"`, un libellé plus gras et un trait au-dessus.

### Un compteur

`count` peut suivre un signal. À 0, ou sans compteur, rien n'est dessiné. Au-delà de `maxCount`, l'écran affiche `99+` et le lecteur d'écran entend toujours le vrai nombre.

```ts
TabBarItem({
  href: '/alertes',
  icon: BellIcon(),
  label: 'Alertes',
  count: () => unread(),
  countLabel: (n) => (n === 1 ? '1 alerte non lue' : `${n} alertes non lues`),
})
```

Donnez `countLabel` : sans lui, le lecteur d'écran entend le nombre seul, sans unité. Choisissez `tone: 'muted'` pour un compte qui ne demande rien, un total par exemple.

### Avec Photon

`photon: true` pose `data-photon` sur le lien : Photon le suit sans recharger la page.

```ts
TabBarItem({ href: '/alertes', photon: true, icon: BellIcon(), label: 'Alertes' })
```

### Langue

```ts
TabBar({ label: 'Lieux principaux', children })
```

Le seul mot que la barre écrit elle-même est le nom de la navigation, `label`. Sans lui, il vaut `Main`, en anglais. Les libellés et `countLabel` sont les vôtres.

## API

### TabBar

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les `TabBarItem`. |
| `label` | `Reactive<string>` | `'Main'` | Le nom accessible de la navigation. |
| `position` | `'static' \| 'fixed'` | `'static'` | `'fixed'` la fixe en bas de l'écran. |
| `class` | `Reactive<string>` | — | Ajoutée aux classes de la racine. |

### TabBarItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `href` | `string` | — | Où mène l'entrée. Obligatoire. |
| `icon` | `Slot` | — | Décorative, cachée aux lecteurs d'écran. Obligatoire. |
| `label` | `Reactive<string>` | — | Le texte de l'entrée. Obligatoire. |
| `active` | `Reactive<boolean>` | `false` | C'est la page courante. |
| `count` | `Reactive<number \| undefined>` | — | Le compte. Rien pour 0 ou `undefined`. |
| `countLabel` | `(count: number) => string` | le nombre | Ce que le lecteur d'écran entend pour le compte. |
| `maxCount` | `number` | `99` | Au-delà, l'écran affiche ce nombre suivi de `+`. |
| `tone` | `'primary' \| 'muted'` | `'primary'` | L'allure du compteur. |
| `photon` | `boolean` | `false` | Ajoute `data-photon` au lien. |
| `onClick` | `(event: MouseEvent) => void` | — | Un clic sur le lien. |
| `class` | `Reactive<string>` | — | Ajoutée aux classes du lien. |

Les parties portent `data-slot` : `tab-bar`, `tab-bar-list`, `tab-bar-item`, `tab-bar-link`, `tab-bar-icon`, `tab-bar-label`, `tab-bar-count`.

## Au doigt

Chaque entrée fait 56 px de haut et prend une part égale de la largeur. Un libellé trop long pour sa part est coupé par des points de suspension : gardez des libellés courts.

La barre reste hors de la zone non sûre de l'écran, comme l'indicateur d'accueil ou une encoche en paysage. Il faut pour cela que la balise viewport de la page porte `viewport-fit=cover` :

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```

## Accessibilité

La barre est un `<nav>` nommé par `label`, qui contient une liste de liens. Le lecteur d'écran lit le libellé puis le compte : « Alertes 3 non lues ». La page courante est dite par `aria-current="page"` et se voit à la graisse et au trait, pas à la seule couleur.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> / <kbd>Maj</kbd>+<kbd>Tab</kbd> | Passe au lien suivant / précédent. |
| <kbd>Entrée</kbd> | Suit le lien. |

Les flèches ne font rien : ce sont des liens, pas un `tablist`.
