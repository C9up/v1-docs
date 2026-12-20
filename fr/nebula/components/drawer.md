# Drawer

Un panneau venu d'un bord, que l'on écarte d'un glissement, par défaut depuis le bas. Il est modal comme un [Sheet](/fr/nebula/components/sheet) : fond assombri, focus piégé puis rendu, défilement de la page bloqué, page derrière masquée aux technologies d'assistance. Il ajoute le geste qui le rend naturel sur un téléphone : ramener le panneau vers son bord pour le fermer.

Il bouge comme le drawer de shadcn. Il s'ouvre et se ferme en une demi-seconde, sur la courbe des panneaux d'iOS, et le fond suit le même mouvement. Quand vous tirez vers le bord, le panneau suit le doigt et le fond s'éclaircit. Tiré à l'opposé de son bord, il résiste : la distance est amortie. Relâché au-delà du quart de sa taille, ou d'un geste plus rapide que 0,4 px/ms, il se ferme depuis l'endroit où il est ; sinon il revient en place. Un glissement ne démarre jamais dans un champ ni sur une partie marquée `data-drawer-no-drag`. Sur un drawer du haut ou du bas, il ne démarre pas non plus sur du texte sélectionné, dans une liste qui n'est pas en haut de son défilement, pendant la demi-seconde qui suit l'ouverture, ni sur un appui qui part d'abord à l'opposé du bord : ces appuis appartiennent au contenu, et le dernier le fait défiler. La poignée est décorative, tant que le tiroir n'a pas de points d'arrêt : avec eux, c'est un curseur que l'on atteint et déplace au clavier. <kbd>Échap</kbd>, le fond et un `DrawerClose` font tout ce que fait le glissement, parce qu'un geste ne doit jamais être la seule sortie d'une surface modale.

```sh
ream nebula:add drawer
```

Organisme · `organisms/Drawer.ts` · [Dialog](/fr/nebula/components/dialog)

## Utilisation

<Demo name="drawer" :min-height="420" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Button, buttonVariants, Chart, Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter,
  DrawerHeader, DrawerTitle, DrawerTrigger, MinusIcon, PlusIcon,
} from '@c9up/nebula'

const goals = [400, 300, 200, 300, 200, 278, 189, 239, 300, 200, 278, 189, 349]
const goal = signal(350)
const adjust = (by: number) => () => goal(Math.max(200, Math.min(400, goal() + by)))

Drawer({
  children: () => html`
    ${DrawerTrigger({ class: buttonVariants({ variant: 'outline' }), children: 'Ouvrir le tiroir' })}
    ${DrawerContent({
      children: () => html`
        <div class="mx-auto w-full max-w-sm">
          ${DrawerHeader({ children: html`
            ${DrawerTitle({ children: 'Objectif d’activité' })}
            ${DrawerDescription({ children: 'Réglez votre objectif quotidien.' })}
          ` })}
          <div class="p-4 pb-0">
            <div class="flex items-center justify-center space-x-2">
              ${Button({
                variant: 'outline', size: 'icon', class: 'h-8 w-8 shrink-0 rounded-full',
                label: 'Diminuer', disabled: () => goal() <= 200, onClick: adjust(-10),
                children: MinusIcon(),
              })}
              <div class="flex-1 text-center">
                <div class="text-7xl font-bold tracking-tighter">${() => goal()}</div>
                <div class="text-[0.70rem] text-muted-foreground uppercase">Calories/jour</div>
              </div>
              ${Button({
                variant: 'outline', size: 'icon', class: 'h-8 w-8 shrink-0 rounded-full',
                label: 'Augmenter', disabled: () => goal() >= 400, onClick: adjust(10),
                children: PlusIcon(),
              })}
            </div>
            <div class="mt-3 h-[120px]">
              ${Chart({
                type: 'bar',
                label: 'Objectifs quotidiens',
                categoryKey: 'day',
                data: goals.map((value, day) => ({ day: day + 1, goal: value })),
                series: [{ key: 'goal', label: 'Objectif', color: 'var(--chart-1)' }],
                height: 120,
                grid: false,
                valueAxis: false,
                legend: false,
                class: 'aspect-auto h-[120px] w-full',
              })}
            </div>
          </div>
          ${DrawerFooter({ children: html`
            ${Button({ children: 'Valider' })}
            ${DrawerClose({ class: buttonVariants({ variant: 'outline' }), children: 'Annuler' })}
          ` })}
        </div>
      `,
    })}
  `,
})
```

`DrawerHeader` reçoit une valeur, pas un `() =>` : le titre doit être enregistré quand le panneau le cherche — voir [Dialog](/fr/nebula/components/dialog#le-titre-est-une-valeur). Il n'y a pas de croix dans le coin ; mettez un `DrawerClose` dans le contenu.

## Exemples

### Une liste qui défile

Un glissement qui commence sur une liste se battrait avec le défilement de la liste. `disableDrag` coupe le geste ; <kbd>Échap</kbd>, le fond et `DrawerClose` ferment toujours le panneau. Le panneau fait au plus 80 % de la hauteur de l'écran, si bien qu'une longue liste défile à l'intérieur :

```ts
DrawerContent({
  disableDrag: true,
  children: () => html`
    ${DrawerHeader({ children: DrawerTitle({ children: 'Choisir un pays' }) })}
    <ul class="flex-1 overflow-y-auto px-4">${() => countries().map((country) => html`<li>${country}</li>`)}</ul>
    ${DrawerFooter({ children: DrawerClose({ class: buttonVariants(), children: 'Terminé' }) })}
  `,
})
```

### Sans la poignée

```ts
DrawerContent({ showHandle: false, children: () => DrawerTitle({ children: 'Filtres' }) })
```

Le glissement marche sans la poignée : il part de n'importe où sur le panneau.

### Ouvert d'ailleurs

```ts
import { signal } from '@c9up/aurora'

const actions = signal(false)

Drawer({
  open: actions,
  onOpenChange: actions,
  children: () => DrawerContent({ children: () => DrawerTitle({ children: 'Actions' }) }),
})

actions(true)
```

`onOpenChange` doit réécrire l'état : le glissement, <kbd>Échap</kbd> et le fond ferment tous à travers lui.

### Points d'arrêt

`snapPoints` fait s'arrêter le tiroir à des hauteurs intermédiaires, comme ceux de vaul. Un nombre est une fraction de la fenêtre (`0.3`), une chaîne une taille en pixels (`"355px"`) ; rangez-les du plus petit au plus grand. Le panneau a la taille du plus grand point, démarre au premier, et se déplace vers son bord pour se garer aux autres. Sa taille est posée par script à l'ouverture, jamais dans le HTML du serveur.

<Demo name="drawer-snap-points" :min-height="260" />

```ts
const active = signal<number | string | null>(0.3)

Drawer({
  snapPoints: [0.3, 0.6, 1],
  activeSnapPoint: active,
  setActiveSnapPoint: (point) => active(point),
  children: () => html`
    ${DrawerTrigger({ children: 'Ouvrir' })}
    ${DrawerContent({ handleLabel: 'Hauteur du tiroir', children: () => DrawerTitle({ children: 'Trois hauteurs' }) })}
  `,
})
```

Relâché, le panneau va au point le plus proche de sa position. Un glissement court et rapide (plus de 0,4 px/ms) le fait avancer d'un point ; un jet (plus de 2 px/ms) l'envoie droit au dernier point, ou ferme le tiroir depuis le premier. `snapToSequentialPoint` supprime le jet : un relâchement rapide ne saute jamais un point. Le fond est complet à partir de `fadeFromIndex` (le dernier point par défaut), absent en dessous, et s'éclaircit entre les deux.

Une chose que vaul ne fait pas : tiré au-delà du premier point d'un quart de sa taille, le tiroir se ferme, comme celui qui n'a pas de points. vaul ne le ferme que par un relâchement rapide.

Avec deux points ou plus, la poignée devient un curseur. On l'atteint avec <kbd>Tab</kbd>, les <kbd>flèches</kbd> vers le bord et à l'opposé passent d'un point à l'autre (<kbd>Début</kbd> et <kbd>Fin</kbd> vont au premier et au dernier), et elle lit la hauteur courante, en part de la fenêtre, par `aria-valuetext`. `snapPointLabel` la formule à votre façon. La poignée reste atteignable quand `showHandle` est désactivé, simplement invisible tant qu'elle n'a pas le focus. <kbd>Échap</kbd>, le fond et `DrawerClose` ferment toujours ; une touche de la poignée, jamais.

Le glissement au doigt marche comme avant, par les événements de pointeur sur un panneau qui refuse les gestes du navigateur (`touch-action: none`).

### Tiroirs imbriqués

`DrawerNestedRoot` est le `Drawer.NestedRoot` de vaul : placez-le dans le contenu d'un tiroir, son déclencheur et son contenu fonctionnent comme ceux d'un tiroir. Tant qu'il est ouvert, le premier tiroir recule et rétrécit de 16 px ; écarter le second ramène le premier avec lui. <kbd>Échap</kbd> ferme d'abord le tiroir du dessus, puis celui du dessous ; le focus reste dans celui du dessus, et un clic sur son fond ne ferme que lui.

<Demo name="drawer-nested" :min-height="260" />

```ts
Drawer({
  children: () => html`
    ${DrawerTrigger({ children: 'Ouvrir' })}
    ${DrawerContent({
      children: () => html`
        ${DrawerTitle({ children: 'Premier' })}
        ${DrawerNestedRoot({
          children: () => html`
            ${DrawerTrigger({ children: 'Ouvrir le second' })}
            ${DrawerContent({ children: () => DrawerTitle({ children: 'Second' }) })}
          `,
        })}
      `,
    })}
  `,
})
```

Il prend les mêmes props que `Drawer`, et lève une erreur s'il n'est pas dans un tiroir.

## API

### Drawer

L'état que lit chaque partie. Ne rend aucun élément propre.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | État contrôlé. Tant qu'il vaut autre chose qu'`undefined`, il l'emporte. |
| `defaultOpen` | `boolean` | `false` | État de départ quand le panneau n'est pas contrôlé. |
| `onOpenChange` | `(open: boolean) => void` | — | Prévenu de chaque changement, contrôlé ou non. |
| `direction` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | Le bord d'où vient le panneau, et vers lequel vous le ramenez pour le fermer. |
| `snapPoints` | `Reactive<(number \| string)[]>` | — | Hauteurs d'arrêt, de la plus petite à la plus grande : une fraction de la fenêtre ou `"355px"`. |
| `activeSnapPoint` | `Reactive<number \| string \| null>` | — | Le point où il se trouve, l'un des `snapPoints`. Le pilote tant qu'il est défini ; le premier point sinon. |
| `setActiveSnapPoint` | `(point: number \| string \| null) => void` | — | Prévenu de chaque changement de point : glissement, touche ou application. |
| `fadeFromIndex` | `number` | dernier point | Le premier point qui montre le fond en entier. |
| `snapToSequentialPoint` | `boolean` | `false` | Un relâchement rapide avance d'un point au plus. |
| `children` | `Parts` | — | Le déclencheur et le contenu, dans un `() =>`. |

### DrawerNestedRoot

Un `Drawer` ouvert depuis l'intérieur d'un autre. Mêmes props ; le tiroir autour recule tant qu'il est ouvert.

### DrawerTrigger

Un `<button>` qui ouvre le panneau.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu du bouton. |
| `class` | `Reactive<string>` | — | Les classes du bouton — il n'en a aucune à lui. |

### DrawerContent

Le panneau, épinglé au bord du drawer. Enregistre ce qu'il faut rendre et ne rend rien sur place.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Le contenu du panneau, dans un `() =>`. |
| `showHandle` | `boolean` | `true` | La barre de préhension en haut d'un drawer du bas. Décorative. |
| `disableDrag` | `boolean` | `false` | Coupe le glissement pour fermer — pour un panneau qui contient une liste qui défile. |
| `handleLabel` | `string` | `'Drawer size'` | Le nom de la poignée qui passe d'un point d'arrêt à l'autre. |
| `snapPointLabel` | `(info: SnapPointInfo) => string` | part de la fenêtre, `'50%'` | Ce que la poignée annonce pour un point. `info` a `index`, `count`, `point`, `size` (px) et `fraction`. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du panneau. Lue à chaque ouverture. |

### DrawerHeader, DrawerFooter, DrawerTitle, DrawerDescription

`DrawerSectionProps` :

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu. Passez une valeur à `DrawerHeader` quand il contient le titre. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la partie. |

`DrawerTitle` est un `<h2>` qui nomme le panneau, `DrawerDescription` un `<p>` qui le décrit. `DrawerHeader` et `DrawerFooter` sont des colonnes avec remplissage, le pied poussé en bas. Dans un drawer du haut ou du bas, l'en-tête est centré sous le point de rupture `md`.

### DrawerClose

Un `<button>` qui ferme le panneau, depuis n'importe où à l'intérieur.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu du bouton. |
| `class` | `Reactive<string>` | — | Les classes du bouton — il n'en a aucune à lui. |

### DrawerOverlay

Le fond assombri, pour composer votre propre surface ; `DrawerContent` en rend déjà un.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du fond. |

## Accessibilité

Le panneau est `role="dialog"` avec `aria-modal="true"`, nommé par `DrawerTitle` et décrit par `DrawerDescription` ; un titre manquant émet un avertissement. La poignée est `aria-hidden`, sauf avec des points d'arrêt : elle est alors un `role="slider"` nommé par `handleLabel`, qui lit la hauteur courante. Tant que le panneau est ouvert, le reste de la page est `aria-hidden`, le focus est piégé à l'intérieur et le défilement de la page est bloqué. Le focus part sur le premier élément focalisable du panneau et revient au déclencheur à la fermeture, ou à ce qui l'avait avant quand le panneau n'a pas de déclencheur. Le déclencheur porte `aria-haspopup="dialog"`, `aria-expanded` et `data-state`.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Sur le déclencheur, ouvre le panneau. |
| <kbd>Tab</kbd> | Élément focalisable suivant du panneau ; boucle du dernier au premier. |
| <kbd>Maj</kbd> + <kbd>Tab</kbd> | Le précédent ; boucle du premier au dernier. |
| <kbd>Échap</kbd> | Ferme le panneau, celui du dessus d'abord quand les tiroirs sont imbriqués. |
| <kbd>Flèches</kbd>, <kbd>Page préc.</kbd> / <kbd>Page suiv.</kbd> | Sur la poignée d'un tiroir à points d'arrêt, passent au point suivant ou précédent : vers le bord d'où vient le panneau, un point plus petit. |
| <kbd>Début</kbd> / <kbd>Fin</kbd> | Sur la poignée, vont au premier ou au dernier point. |
