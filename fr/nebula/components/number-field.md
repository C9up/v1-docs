# NumberField

Un nombre, un montant ou un pourcentage, saisi au clavier ou ajusté avec − et +, les flèches ou la molette, dans ses bornes et écrit comme l'écrit la langue de la page : `1’234.50` en de-CH, `1,234.50` en en-US, `12.50 CHF`, `25%`. shadcn n'en a pas ; le modèle est le NumberField de React Aria.

La saisie est relue dans le même format : un utilisateur suisse peut taper `1’234.5` aussi bien que `1234.5`. Un texte qui ne forme pas un nombre revient à la dernière valeur valide quand on quitte le champ. Le formulaire reçoit le nombre brut, `1234.5`, jamais le texte formaté qu'un serveur devrait savoir lire dans chaque langue.

```sh
ream nebula:add number-field
```

Molécule · `molecules/NumberField.ts` · [button](/fr/nebula/components/button)

## Utilisation

<Demo name="number-field" />

```ts
import { NumberField } from '@c9up/nebula'

NumberField({ name: 'quantity', label: 'Quantité', defaultValue: 1, min: 1, max: 99 })
```

La valeur est un `number`, ou `null` pour un champ vide. Elle est validée quand on quitte le champ, sur <kbd>Entrée</kbd> et à chaque pas : `onValueChange` reçoit `12`, jamais le `1` tapé en chemin.

## Exemples

### Un montant en CHF

`formatOptions` prend les options d'`Intl.NumberFormat` : décimales, devise, pourcentage, unité.

```ts
NumberField({
  name: 'price',
  label: 'Prix',
  defaultValue: 1234.5,
  min: 0,
  step: 0.05,
  formatOptions: { style: 'currency', currency: 'CHF' },
})
```

Le champ affiche `1 234.50 CHF` en fr-CH ; le formulaire envoie `price=1234.5`.

### Un pourcentage

Avec `style: 'percent'`, la valeur est une fraction : `0.15` s'affiche `15%`, et taper `20` donne `0.2`. Le pas vaut un pour cent (`0.01`), sauf si `step` en décide autrement.

```ts
NumberField({
  name: 'discount',
  label: 'Rabais',
  defaultValue: 0.15,
  min: 0,
  max: 1,
  formatOptions: { style: 'percent' },
})
```

### Décimales et unités

```ts
NumberField({ name: 'weight', label: 'Poids', step: 0.1, formatOptions: { style: 'unit', unit: 'kilogram', maximumFractionDigits: 1 } })
NumberField({ name: 'rate', label: 'Taux', formatOptions: { minimumFractionDigits: 2, maximumFractionDigits: 2 } })
```

Un nombre saisi est arrondi aux décimales qu'affiche le format : avec deux, `3.14159` devient `3.14`.

### La langue

Par défaut, le nombre est écrit dans la langue de la page, lue sur `<html lang>`, sinon dans celle du navigateur. `locale` la fixe :

```ts
NumberField({ name: 'amount', label: 'Montant', locale: 'de-CH', defaultValue: 1234.5 })
```

Les boutons s'appellent « Increase » et « Decrease » ; `incrementLabel` et `decrementLabel` les remplacent — voir [langues](/fr/nebula/languages) :

```ts
NumberField({ name: 'quantity', label: 'Quantité', incrementLabel: 'Augmenter', decrementLabel: 'Diminuer' })
```

### Dans un Field

Le champ prend les ids d'un [Field](/fr/nebula/components/field), qui le nomme, le décrit et affiche son erreur :

```ts
import { html } from '@c9up/aurora'
import { Field, FieldDescription, FieldError, FieldLabel, fieldIds, NumberField } from '@c9up/nebula'

const ids = fieldIds()

Field({
  ids,
  children: () => html`
    ${FieldLabel({ children: 'Quantité' })}
    ${NumberField({ id: ids.control, name: 'quantity', min: 1, describedBy: ids.describedBy, invalid })}
    ${FieldDescription({ children: 'Entre 1 et 99.' })}
    ${FieldError({ children: error })}
  `,
})
```

### Dans un Form

Reliez-le à un champ d'un `form()` d'Aurora, dans un [Form](/fr/nebula/components/form) : la valeur passe au formulaire à chaque validation, et quitter le champ le marque comme touché.

```ts
import { form, html } from '@c9up/aurora'
import { Field, FieldError, FieldLabel, Form, fieldIds, NumberField, SubmitButton } from '@c9up/nebula'

const order = form({
  initial: { quantity: 1 as number | null },
  validate: (values) => (values.quantity === null ? { quantity: 'Obligatoire' } : {}),
  submit: (values) => http.post('/orders', values),
})
const quantity = order.field('quantity')
const ids = fieldIds()
const error = () => (quantity.touched() ? (quantity.error() ?? undefined) : undefined)

Form({
  form: order,
  children: html`
    ${Field({
      ids,
      children: () => html`
        ${FieldLabel({ children: 'Quantité' })}
        ${NumberField({
          id: ids.control,
          name: 'quantity',
          min: 1,
          value: () => quantity.value(),
          onValueChange: (value) => quantity.set(value),
          onBlur: () => quantity.markTouched(),
          invalid: () => error() !== undefined,
          describedBy: ids.describedBy,
        })}
        ${FieldError({ children: error })}
      `,
    })}
    ${SubmitButton({ form: order, label: 'Commander' })}
  `,
})
```

### Avant le script

Le serveur rend un simple `<input inputmode="decimal">` qui contient le nombre brut (`1234.5`) sous `name` : on peut y taper, et un formulaire envoyé avant le script transmet ce qui a été tapé. Une fois le script chargé, le champ affiche le nombre formaté, prend pour valeur ce qui a été tapé entre-temps, et cède `name` à un champ caché qui envoie le nombre brut. Les boutons − et + ont besoin du script : ils restent grisés jusqu'à son arrivée.

Un champ contrôlé (`value` fourni) garde la valeur de l'app : ce qui a été tapé avant le script est signalé par `onValueChange`, et n'est affiché que si l'app le reprend comme valeur. Un texte qui ne se lit pas encore comme un nombre (un `-` seul) reste dans le champ.

## API

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `Reactive<number \| null \| undefined>` | — | Le nombre, contrôlé. `null` est un champ vide. Les pas et les saisies validées passent toujours par `onValueChange`. |
| `defaultValue` | `number \| null` | `null` | Le nombre de départ d'un champ non contrôlé. |
| `min` | `Reactive<number \| undefined>` | — | Le plus petit nombre. Un nombre saisi en dessous y est ramené. |
| `max` | `Reactive<number \| undefined>` | — | Le plus grand nombre. |
| `step` | `Reactive<number \| undefined>` | `1`, ou `0.01` pour un pourcentage | De combien bouge une flèche ou un bouton. Les pas tombent sur la grille qui part de `min` (ou de 0) : `1.3` monte à `2`. |
| `formatOptions` | `Reactive<Intl.NumberFormatOptions \| undefined>` | — | Comment le nombre s'écrit : décimales, `style: 'currency'` avec `currency`, `style: 'percent'`, `style: 'unit'` avec `unit`. |
| `locale` | `Reactive<string \| undefined>` | celle de la page | La langue BCP 47 dans laquelle le nombre s'écrit. Par défaut `<html lang>`, sinon celle du navigateur. |
| `name` | `string` | — | Envoie le nombre brut sous ce nom. |
| `id` | `string` | généré | L'id du champ texte, que désigne un `<label for>`. |
| `label` | `Reactive<string \| undefined>` | — | Le nom accessible, pour un champ qu'aucun `<label>` ne nomme. |
| `placeholder` | `Reactive<string \| undefined>` | — | Affiché tant que le champ est vide. |
| `disabled` | `Reactive<boolean>` | `false` | Ni saisie, ni pas, ni envoi. |
| `readonly` | `Reactive<boolean>` | `false` | Affiché et envoyé, mais ni saisi ni ajusté. |
| `required` | `Reactive<boolean>` | `false` | Pose `required` sur le champ texte. |
| `invalid` | `Reactive<boolean>` | `false` | Pose `aria-invalid`, qui dessine le champ dans la couleur d'erreur. |
| `describedBy` | `Reactive<string \| undefined>` | — | `aria-describedby` : le texte d'aide et l'erreur. |
| `incrementLabel` | `Reactive<string>` | `'Increase'` | Le nom du bouton +. |
| `decrementLabel` | `Reactive<string>` | `'Decrease'` | Le nom du bouton −. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du groupe : la bordure est celle du groupe. |
| `inputClass` | `Reactive<string>` | — | Fusionnée dans les classes du champ texte. |
| `onValueChange` | `(value: number \| null) => void` | — | Chaque changement validé : un pas, ou un nombre saisi, au moment où l'on quitte le champ ou sur <kbd>Entrée</kbd>. |
| `onBlur` | `(event: FocusEvent) => void` | — | On quitte le champ, après la validation de ce qui a été tapé. |

## Accessibilité

Le champ texte est un `spinbutton`, comme le veut le [motif ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/). `aria-valuenow` porte le nombre, `aria-valuemin` et `aria-valuemax` les bornes, et `aria-valuetext` le nombre formaté : un lecteur d'écran annonce « 12.50 CHF » plutôt que « 12.5 ». `inputmode="decimal"` demande au téléphone son pavé numérique.

| Touche | Action |
|---|---|
| <kbd>ArrowUp</kbd> / <kbd>ArrowDown</kbd> | Un pas vers le haut / vers le bas. |
| <kbd>PageUp</kbd> / <kbd>PageDown</kbd> | Dix pas vers le haut / vers le bas. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Jusqu'à `min` / `max`. Sans cette borne, la touche déplace le curseur comme d'habitude. |
| <kbd>Entrée</kbd> | Valide la saisie ; dans un formulaire, celui-ci est ensuite envoyé comme d'habitude. |
| La molette | Un pas vers le haut / vers le bas, seulement quand le champ a le focus : faire défiler la page par-dessus ne change rien. |

Les boutons − et + s'appellent « Decrease » et « Increase » (`decrementLabel`, `incrementLabel`), désignent le champ par `aria-controls` et sont désactivés aux bornes. Maintenus enfoncés, ils continuent d'avancer. Ils sont hors de l'ordre de tabulation, comme ceux de React Aria : les flèches font la même chose depuis le champ, et un clic de souris laisse le focus là où il était.

Un champ désactivé ou en lecture seule ne bouge ni au clavier ni aux boutons. Tant que le script n'est pas chargé, le champ est une simple zone de texte : pas de rôle `spinbutton`, puisque les flèches ne font encore rien.
