# ColorPicker

Une couleur dans un popover, derrière un bouton : un carré où la saturation croît de gauche à droite et la luminosité de bas en haut, une barre de teinte et une barre d'opacité, un champ de texte qui lit l'hexadécimal, `rgb()`, `hsl()` et `oklch()`, des couleurs prédéfinies si on en donne, et une pipette quand le navigateur en a une. shadcn n'en a pas ; les éléments sont ceux de tous les outils de design.

La couleur est gardée en HSV, parce que c'est ce que déplacent le carré et la barre de teinte : une couleur tirée dans le coin noir ou sur le bord gris garde sa teinte, et la barre de teinte ne saute pas au rouge. Elle est écrite dans le format `format` et portée par un champ caché : un formulaire envoie `brand=#3b82f6`.

Avant que le script ne tourne, le serveur rend un `<input type="color">` natif sous le même `id` et le même `name` : le champ se remplit et s'envoie sans aucun script. Une fois la page hydratée, le sélecteur prend sa place et garde la couleur choisie entre-temps.

```sh
ream nebula:add color-picker
```

Organisme · `organisms/ColorPicker.ts`, `lib/color.ts` · [Button](/fr/nebula/components/button), [Input](/fr/nebula/components/input), [Slider](/fr/nebula/components/slider)

## Utilisation

<Demo name="color-picker" :min-height="440" />

```ts
import { ColorPicker, Label } from '@c9up/nebula'

Label({ for: 'accent', children: 'Couleur d’accent' })
ColorPicker({
  id: 'accent',
  name: 'accent',
  defaultValue: '#3b82f6',
  swatches: ['#ef4444', '#22c55e', { value: '#3b82f6', label: 'Bleu' }],
})
```

Dans un `<form>`, cela envoie `accent=#3b82f6`, ou `accent=#3b82f680` une fois l'opacité baissée.

Le popover reste ouvert pendant qu'on ajuste la couleur — le fermer à chaque changement rendrait tout glissement impossible. <kbd>Échap</kbd>, un clic à l'extérieur ou le focus qui en sort le ferment.

## Exemples

### Un autre format

<Demo name="color-picker-format" :min-height="440" />

```ts
ColorPicker({ name: 'accent', format: 'oklch', defaultValue: 'oklch(62.8% 0.2577 29.23)' })
```

`format` décide comment la valeur s'écrit : dans le champ caché, dans le champ de texte et pour `onValueChange`. Le champ de texte lit les quatre syntaxes quel que soit le format : une couleur collée depuis un outil de design sous la forme `hsl(217 91% 60%)` est prise, puis affichée dans le format du sélecteur.

| `format` | Valeur |
|---|---|
| `'hex'` (par défaut) | `#3b82f6`, ou `#3b82f680` quand elle est translucide |
| `'rgb'` | `rgb(59 130 246)`, ou `rgb(59 130 246 / 0.5)` |
| `'hsl'` | `hsl(217.2 91.2% 59.8%)`, ou `hsl(217.2 91.2% 59.8% / 0.5)` |
| `'oklch'` | `oklch(62.31% 0.188 259.81)`, ou `oklch(62.31% 0.188 259.81 / 0.5)` |

Chacun garde assez de décimales pour se relire comme la même couleur sur 8 bits.

### Suivre un signal

```ts
import { signal } from '@c9up/aurora'

const accent = signal<string | undefined>('#3b82f6')

ColorPicker({ value: accent, onValueChange: accent })
```

`value` accepte toute syntaxe que lit `parseColor`. `onValueChange` est appelé à chaque changement, glissement compris, avec la couleur dans le format `format`. Une `value` que l'appelant ne met pas à jour ramène le sélecteur à sa valeur, comme un [Slider](/fr/nebula/components/slider) contrôlé.

### Dans un formulaire

<Demo name="color-picker-form" :min-height="480" />

```ts
import { form, html } from '@c9up/aurora'
import { bind, ColorPicker, Field, FieldError, FieldLabel, fieldIds, Form, SubmitButton } from '@c9up/nebula'

const theme = form({ initial: { brand: '#3b82f6' }, submit: (values) => save(values) })
const { field, set, name } = bind(theme, 'brand')
const ids = fieldIds()

Form({
  form: theme,
  children: [
    Field({
      ids,
      children: () => html`
        ${FieldLabel({ children: 'Couleur de la marque' })}
        ${ColorPicker({
          id: ids.control,
          name,
          describedBy: ids.describedBy,
          value: () => field.value(),
          onValueChange: set,
          invalid: () => field.error() !== null,
          alpha: false,
        })}
        ${FieldError({ children: () => field.error() ?? undefined })}
      `,
    }),
    SubmitButton({ form: theme, label: 'Enregistrer' }),
  ],
})
```

`id: ids.control` met l'id du champ sur le déclencheur : le libellé le nomme, et un clic sur le libellé ouvre le sélecteur. `describedBy` ajoute la description et l'erreur du champ à la description propre du déclencheur, sa valeur actuelle. `invalid` dessine le déclencheur dans la couleur d'erreur.

### Opaque seulement

```ts
ColorPicker({ name: 'brand', alpha: false })
```

`alpha: false` retire la barre d'opacité, et toute valeur est opaque : `#rrggbb`, jamais `#rrggbbaa`, même quand on tape une couleur translucide dans le champ de texte.

### Sans le script

Le HTML du serveur est un `<input type="color">` natif qui porte `id`, `name`, la valeur, `aria-label`, `aria-describedby`, `aria-invalid` et `disabled`. Les couleurs prédéfinies sont proposées dans une `<datalist>`, que les navigateurs affichent dans le sélecteur natif. Il envoie `#rrggbb` quel que soit `format`, et sans opacité : le contrôle natif ne connaît rien d'autre. Un serveur qui lit ce champ doit donc accepter l'hexadécimal en plus du format choisi ; `parseColor` lit les deux.

### Pipette

Un bouton pour prélever une couleur à l'écran n'apparaît que si le navigateur a `EyeDropper` (aujourd'hui, les navigateurs basés sur Chromium). La couleur prélevée garde l'opacité en cours. Ailleurs, le bouton n'est pas rendu du tout.

### Dans une autre langue

```ts
ColorPicker({
  name: 'accent',
  labels: {
    dialog: 'Choisir une couleur',
    area: 'Saturation et luminosité',
    areaValue: (s, v) => `saturation ${s} %, luminosité ${v} %`,
    hue: 'Teinte',
    hueValue: (h) => `teinte ${h}°`,
    alpha: 'Opacité',
    alphaValue: (a) => `opacité ${a} %`,
    input: 'Valeur de la couleur',
    swatches: 'Couleurs prédéfinies',
    eyeDropper: 'Prélever une couleur à l’écran',
  },
})
```

### Lire et écrire des couleurs soi-même

`lib/color.ts` contient les conversions qu'utilise le sélecteur, sous forme de fonctions pures :

```ts
import { formatColor, parseColor } from '@c9up/nebula'

const color = parseColor('hsl(217 91% 60%)') // { r: 60.18, g: 131.34, b: 245.82, a: 1 }
if (color !== undefined) formatColor(color, 'oklch') // 'oklch(62.61% 0.1859 259.6)'
```

## API

### ColorPicker

| Prop | Type | Par défaut | Description |
|---|---|---|---|
| `id` | `string` | généré | L'id du déclencheur — et, avant le script, celui du champ natif. Un `<label for>` pointe ici. |
| `name` | `string` | — | Le `name` du champ caché. Sa valeur est la couleur dans le format `format`. |
| `value` | `Reactive<string \| undefined>` | — | La couleur, quand c'est vous qui la tenez. Toute syntaxe que lit `parseColor`. |
| `defaultValue` | `string` | `'#000000'` | La couleur de départ, quand c'est le sélecteur qui la tient. |
| `format` | `Reactive<'hex' \| 'rgb' \| 'hsl' \| 'oklch'>` | `'hex'` | La syntaxe dans laquelle la valeur s'écrit. |
| `alpha` | `boolean` | `true` | Propose la barre d'opacité. `false` garde toute valeur opaque. Lu une fois. |
| `swatches` | `Reactive<readonly ColorSwatch[]>` | — | Couleurs prédéfinies, sous les contrôles. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le déclencheur. |
| `invalid` | `Reactive<boolean>` | `false` | Met `aria-invalid` sur le déclencheur. |
| `describedBy` | `Reactive<string \| undefined>` | — | Les id des éléments qui décrivent le champ, comme le `describedBy` de `Field`. |
| `label` | `Reactive<string \| undefined>` | — | Le nom accessible du déclencheur, quand aucun `<label>` ne le nomme. |
| `labels` | `Partial<ColorPickerLabels>` | voir plus bas | Les textes de la fenêtre. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes de la racine. |
| `onValueChange` | `(value: string) => void` | — | La couleur a changé. Écrite dans le format `format`. |

`ColorSwatch` est le texte CSS d'une couleur, ou `{ value: string; label: string }` pour lui donner un nom qu'un lecteur d'écran lit à la place de la valeur. Une couleur prédéfinie illisible est laissée de côté.

### ColorPickerLabels

| Clé | Par défaut |
|---|---|
| `dialog` | `'Choose a color'` |
| `area` | `'Saturation and brightness'` |
| `areaValue` | `(s, v) => 'saturation 80%, brightness 60%'` |
| `hue` | `'Hue'` |
| `hueValue` | `(h) => 'hue 210°'` |
| `alpha` | `'Opacity'` |
| `alphaValue` | `(a) => 'opacity 50%'` |
| `input` | `'Color value'` |
| `swatches` | `'Swatches'` |
| `eyeDropper` | `'Pick a color from the screen'` |

### Fonctions de couleur

| Fonction | Description |
|---|---|
| `parseColor(text: string): Rgba \| undefined` | Lit `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa` (le `#` peut manquer), `rgb()`/`rgba()`, `hsl()`/`hsla()` avec virgules ou espaces et `/ alpha`, et `oklch()`. Les noms de couleur ne sont pas lus. |
| `formatColor(color: Rgba, format: ColorFormat): string` | Écrit une couleur dans l'une des quatre syntaxes, avec l'alpha seulement quand elle est translucide. |
| `rgbaToHsva(color, previous?)` / `hsvaToRgba(color)` | HSV, le modèle du sélecteur. `previous` garde la teinte et la saturation qu'un gris ou un noir n'ont pas. |
| `rgbaToOklch(color)` / `oklchToRgba(color)` | OKLCH. Une couleur hors de sRGB est rognée canal par canal, sans adaptation de gamut. |
| `sameColor(a, b): boolean` | Égales une fois arrondies à 8 bits par canal. |

`Rgba` vaut `{ r, g, b, a }`, canaux de 0 à 255 et `a` de 0 à 1 ; `Hsva` vaut `{ h, s, v, a }`, `h` en degrés, `s` et `v` en pourcentage.

## Accessibilité

Le déclencheur est un `<button>` avec `aria-haspopup="dialog"`, `aria-expanded`, et `aria-controls` qui pointe sur la fenêtre tant qu'elle est ouverte. Il est nommé par son `<label>` (ou par `label`), et décrit par sa valeur actuelle, puis par `describedBy`. La fenêtre est un `role="dialog"` nommé par `labels.dialog` ; à l'ouverture, le focus va sur la poignée du carré. Elle n'est pas modale : le focus peut en sortir, et en sortir la ferme. <kbd>Échap</kbd> la ferme et rend le focus au déclencheur.

Chaque contrôle est nommé et donne sa valeur en toutes lettres. La poignée du carré est un `role="slider"` nommé `labels.area`, dont l'`aria-valuetext` donne les deux valeurs : « saturation 80 %, luminosité 60 % » avec les textes français ci-dessus. Les barres de teinte et d'opacité sont des curseurs natifs (l'atome [Slider](/fr/nebula/components/slider)), nommés `labels.hue` et `labels.alpha`, lus « teinte 210° » et « opacité 50 % ». Le champ de texte est nommé `labels.input` et marqué `aria-invalid` tant qu'il contient autre chose qu'une couleur. Chaque couleur prédéfinie est un bouton nommé par son libellé (ou sa valeur), avec `aria-pressed` sur la couleur en cours.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> sur le déclencheur | Ouvre ou ferme la fenêtre. |
| <kbd>←</kbd> / <kbd>→</kbd> sur le carré | Moins ou plus de saturation, de 1 %. |
| <kbd>↓</kbd> / <kbd>↑</kbd> sur le carré | Moins ou plus de luminosité, de 1 %. |
| <kbd>Maj</kbd> + flèches sur le carré | La même chose, de 10 %. |
| Flèches, <kbd>Page préc.</kbd>/<kbd>Page suiv.</kbd>, <kbd>Début</kbd>/<kbd>Fin</kbd> sur une barre | Comme sur un curseur natif. |
| <kbd>Entrée</kbd> dans le champ de texte | Prend la couleur tapée ; quitter le champ aussi. |
| <kbd>Tab</kbd> / <kbd>Maj</kbd>+<kbd>Tab</kbd> | Passe du carré à la pipette, aux barres, au champ de texte puis aux couleurs prédéfinies ; au-delà, le focus quitte la fenêtre, qui se ferme. |
| <kbd>Échap</kbd> | Ferme la fenêtre. |

ARIA n'a pas de curseur à deux dimensions : le carré est un seul `role="slider"` dont l'`aria-valuenow` est la saturation et dont l'`aria-valuetext` porte les deux valeurs, si bien qu'un lecteur d'écran annonce le changement sur l'un ou l'autre axe.

Tous les textes sont en anglais par défaut : `labels` les remplace — voir [langues](/fr/nebula/languages).
