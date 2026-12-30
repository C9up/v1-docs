# Slider

Choisir un nombre dans une plage en faisant glisser un curseur le long d'une piste : un volume, une opacité, un budget.

Il a les parties de shadcn — une piste discrète, la plage en couleur principale qui la remplit jusqu'à la valeur, un curseur — autour d'un `<input type="range">` natif posé, transparent, sur la piste, avec un seul curseur. Pour un seul curseur, le contrôle natif apporte déjà le clavier, le bon rôle et l'annonce des valeurs, et un comportement tactile qu'un slider reconstruit devrait réussir par ses propres moyens. Il n'y a pas de slider de plage à deux curseurs ; il est horizontal ou, avec `orientation: "vertical"`, vertical. Deux sliders, ou deux champs numériques, couvrent un minimum et un maximum.

La plage est un `<rect>` SVG déplacé par son attribut `transform`, comme dans [Progress](/fr/nebula/components/progress) : il est dans le balisage du serveur et aucune Content-Security-Policy ne le bloque. Le prix à payer, c'est le curseur, qu'on n'atteint qu'à travers deux pseudo-éléments propres à chaque moteur. Les deux sont écrits en entier, en classes littérales — Tailwind trouve les classes en lisant le fichier comme du texte, si bien qu'une variante assemblée à l'exécution ne produirait aucune règle, et un navigateur rejette toute une règle qui nomme un pseudo-élément qu'il ne connaît pas, si bien que les deux ne peuvent pas partager un sélecteur.

```sh
ream nebula:add slider
```

Atome · `atoms/Slider.ts` · aucune dépendance

## Utilisation

<Demo name="slider" />

```ts
import { Slider } from '@c9up/nebula'

Slider({ defaultValue: 75, max: 100, step: 1, label: 'Volume', class: 'mx-auto w-full max-w-xs' })
```

Laissé à lui-même, le slider part de `defaultValue` et suit le curseur. Avec `value`, il est contrôlé : un signal et le curseur restent synchrones dans les deux sens, `volume(80)` appelé ailleurs déplace le curseur, et une valeur que l'application ne réécrit pas y ramène le curseur.

```ts
import { signal } from '@c9up/aurora'
import { Slider } from '@c9up/nebula'

const volume = signal(50)

Slider({ label: 'Volume', value: volume, onValueChange: (value) => volume(value) })
```

Un curseur déplacé avant l'hydratation de la page est gardé. Au montage, le slider reprend sa valeur et la signale par `onValueChange` puis `onValueCommit`. Un slider contrôlé suit sa `value` : le curseur déplacé ne reste que si l'application réécrit la valeur signalée.

## Exemples

### Plage et pas

```ts
import { signal } from '@c9up/aurora'
import { Slider } from '@c9up/nebula'

const opacity = signal(1)

Slider({
  label: 'Opacité',
  min: 0,
  max: 1,
  step: 0.05,
  value: opacity,
  onValueChange: (value) => opacity(value),
})
```

`onValueChange` reçoit un `number`, pas la chaîne du champ, et se déclenche à chaque mouvement du curseur, pas seulement quand on le relâche.

### Un libellé visible, un affichage de la valeur, et un formulaire

```ts
import { html, signal } from '@c9up/aurora'
import { Label, Slider } from '@c9up/nebula'

const budget = signal(500)

html`
  <div class="flex items-center justify-between">
    ${Label({ for: 'budget', children: 'Budget mensuel' })}
    <span class="text-sm text-muted-foreground">${() => `CHF ${budget()}`}</span>
  </div>
  ${Slider({ id: 'budget', name: 'budget', min: 100, max: 2000, step: 50, value: budget, onValueChange: (value) => budget(value) })}
`
```

Un [Label](/fr/nebula/components/label) qui pointe vers l'`id` du slider le nomme : `label` devient inutile. Avec `name`, le slider s'envoie avec son formulaire comme n'importe quel champ.

## API

### Slider

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | — | L'`id` du champ, pour un `<label for>`. |
| `name` | `string` | — | Le `name` du champ, pour l'envoi d'un formulaire. |
| `value` | `Reactive<number \| undefined>` | — | Contrôlé : la position du curseur. Un mouvement demande seulement à la changer. |
| `defaultValue` | `number` | `min` | Le point de départ d'un slider non contrôlé. |
| `min` | `Reactive<number>` | `0` | La plus petite valeur. |
| `max` | `Reactive<number>` | `100` | La plus grande valeur. |
| `step` | `Reactive<number>` | `1` | Le pas sur lequel le curseur s'aligne. |
| `disabled` | `Reactive<boolean>` | `false` | Pose le `disabled` natif, et `data-disabled` sur la racine. |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label`, pour un slider qu'aucun `<label>` ne nomme. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Une rangée, ou une colonne avec le minimum en bas. Écrite dans `data-orientation` sur la racine, la piste et la plage, et dans `aria-orientation` sur le champ quand il est vertical. Lue une fois, à la construction. Un slider vertical prend sa hauteur de son parent (`h-full`, au moins `min-h-40`). |
| `class` | `Reactive<string>` | — | Fusionnée en dernier dans les classes de la racine : dimensionnez le slider ici. |
| `onValueChange` | `(value: number, event: Event) => void` | — | Chaque mouvement du curseur, avec la valeur en nombre. |
| `onValueCommit` | `(value: number, event: Event) => void` | — | Une fois le curseur relâché, ou déplacé au clavier (le `change` du champ). |
| `valueText` | `(value: number) => string` | — | La valeur en mots, pour `aria-valuetext` (« teinte 210° » plutôt que « 210 »). |

### sliderClasses

`sliderClasses: string` — les classes du champ natif transparent et de son curseur, posés sur une piste horizontale. Un slider vertical redresse son champ avec `writing-mode: vertical-lr` et `direction: rtl`, pour que le minimum soit en bas.

## Accessibilité

Un champ de plage natif : annoncé comme un curseur avec sa valeur courante, son minimum et son maximum, atteignable au clavier, retiré de l'ordre de tabulation quand il est `disabled`. Il lui faut un nom — `label`, ou un `<label>` qui pointe vers son `id`. Un anneau est dessiné autour du curseur au survol, pendant qu'on l'appuie et sur `:focus-visible`.

Les touches sont celles du navigateur :

| Touche | Action |
|---|---|
| <kbd>ArrowRight</kbd> / <kbd>ArrowUp</kbd> | Augmente d'un `step`. |
| <kbd>ArrowLeft</kbd> / <kbd>ArrowDown</kbd> | Diminue d'un `step`. |
| <kbd>PageUp</kbd> / <kbd>PageDown</kbd> | Augmente / diminue d'un pas plus grand, fixé par le navigateur. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Va à `min` / `max`. |
