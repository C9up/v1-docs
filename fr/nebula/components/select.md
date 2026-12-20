# Select

Une option parmi une liste, dans une listbox que la bibliothèque dessine elle-même. C'est le seul endroit où nebula renonce à un contrôle natif : la liste déroulante d'un `<select>` est dessinée par le système d'exploitation, sa police, ses couleurs et ses coches ne se stylent pas, et ses options ne contiennent que du texte. Quand du simple texte suffit aux options, [NativeSelect](/fr/nebula/components/native-select) est le meilleur choix.

Tout ce qu'un select natif faisait gratuitement est remis à la main : `role="combobox"` sur le déclencheur et `role="listbox"` sur le panneau, la recherche à la frappe, les flèches, <kbd>Début</kbd>/<kbd>Fin</kbd>, <kbd>Entrée</kbd> et <kbd>Échap</kbd>, et un input caché pour que le choix soit encore envoyé avec un simple formulaire HTML. Le focus reste sur le déclencheur pendant que la liste est ouverte ; seul `aria-activedescendant` bouge, ce qui permet à un lecteur d'écran d'annoncer chaque option sans que l'anneau de focus saute.

Les éléments s'enregistrent eux-mêmes en se construisant — leur libellé, s'ils sont désactivés — et quelles options existent, dans quel ordre, se lit dans la liste telle qu'elle est montée. Fermée, la liste reste montée hors du document : le déclencheur peut afficher le libellé de l'option choisie avant que le panneau se soit jamais ouvert, et le clavier trouve les options dès qu'il l'ouvre.

```sh
ream nebula:add select
```

Organisme · `organisms/Select.ts` · `primitives/virtualList.ts`

## Utilisation

<Demo name="select" :min-height="260" />

```ts
import { html } from '@c9up/aurora'
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue,
} from '@c9up/nebula'

const fruits = [
  { value: 'apple', label: 'Pomme' },
  { value: 'banana', label: 'Banane' },
  { value: 'blueberry', label: 'Myrtille' },
  { value: 'grapes', label: 'Raisin' },
  { value: 'pineapple', label: 'Ananas' },
]

Select({
  children: () => html`
    ${SelectTrigger({
      class: 'w-full max-w-48',
      label: 'Fruit',
      children: SelectValue({ placeholder: 'Choisissez un fruit' }),
    })}
    ${SelectContent({
      children: () => SelectGroup({ children: html`
        ${SelectLabel({ children: 'Fruits' })}
        ${fruits.map((fruit) => SelectItem({ value: fruit.value, children: fruit.label }))}
      ` }),
    })}
  `,
})
```

`Select` et `SelectContent` prennent leurs parties dans un thunk — leurs `children` sont typés `Parts`, voir [composition](/fr/nebula/composition). Les autres parties prennent de simples valeurs.

## Exemples

### Groupes, intitulés et séparateurs

```ts
import { html } from '@c9up/aurora'
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue,
} from '@c9up/nebula'

Select({
  name: 'timezone',
  children: () => html`
    ${SelectTrigger({ label: 'Fuseau horaire', class: 'w-[220px]', children: SelectValue({ placeholder: 'Choisir un fuseau horaire' }) })}
    ${SelectContent({
      children: () => html`
        ${SelectGroup({
          children: html`
            ${SelectLabel({ children: 'Europe' })}
            ${SelectItem({ value: 'Europe/Zurich', children: 'Zurich' })}
            ${SelectItem({ value: 'Europe/Paris', children: 'Paris' })}
          `,
        })}
        ${SelectSeparator({})}
        ${SelectGroup({
          children: html`
            ${SelectLabel({ children: 'Amérique' })}
            ${SelectItem({ value: 'America/New_York', children: 'New York' })}
          `,
        })}
      `,
    })}
  `,
})
```

### Contrôlé

`value` avec `onValueChange` place le choix dans votre signal. Sans `value`, le select garde le choix lui-même, en partant de `defaultValue` :

```ts
import { html, signal } from '@c9up/aurora'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@c9up/nebula'

const status = signal<string | undefined>('open')

Select({
  value: status,
  onValueChange: (value) => status(value),
  children: () => html`
    ${SelectTrigger({ label: 'Statut', size: 'sm', children: SelectValue({}) })}
    ${SelectContent({
      children: () => html`
        ${SelectItem({ value: 'open', children: 'Ouvert' })}
        ${SelectItem({ value: 'closed', children: 'Fermé' })}
      `,
    })}
  `,
})
```

Tant que `value` vaut `undefined`, le select se rabat sur son propre état : une valeur qui arrive après un chargement asynchrone prend la main en arrivant.

### Des options qui suivent un signal

Construisez les éléments dans un accesseur à l'intérieur du thunk. Une option ajoutée au signal apparaît dans la liste, une option retirée quitte la liste et le clavier, et le déclencheur continue d'afficher le nom actuel de l'option choisie :

```ts
import { html, signal } from '@c9up/aurora'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@c9up/nebula'

const roles = signal<readonly { id: string; name: string }[]>([{ id: 'reader', name: 'Lecteur' }])

Select({
  name: 'role',
  defaultValue: 'owner',
  children: () => html`
    ${SelectTrigger({ label: 'Rôle', children: SelectValue({ placeholder: 'Choisir un rôle' }) })}
    ${SelectContent({
      children: () => html`
        ${SelectItem({ value: 'owner', children: 'Propriétaire' })}
        ${() => roles().map((role) => SelectItem({ value: role.id, children: role.name }))}
      `,
    })}
  `,
})
```

Quand le signal retire l'option choisie, la valeur est conservée — c'est à vous de la changer — mais le déclencheur affiche le placeholder jusqu'au retour d'une option de cette valeur.

### Des options avec du balisage

Un élément peut contenir une icône, une pastille, deux lignes. La recherche à la frappe porte sur les enfants quand ce sont une simple chaîne ; construit en balisage, un élément dit comment il s'appelle par `textValue`. Dans un `SelectContent` :

```ts
import { html } from '@c9up/aurora'
import { SelectItem } from '@c9up/nebula'

SelectItem({
  value: 'red',
  textValue: 'Rouge',
  children: html`<span class="size-3 rounded-full bg-red-500"></span>Rouge`,
})
```

Le déclencheur affiche le `textValue` de l'option choisie, pas son balisage. Sans `textValue`, un tel élément est cherché et affiché par sa `value`.

### Désactivé

```ts
import { html } from '@c9up/aurora'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@c9up/nebula'

Select({
  disabled: () => !canEdit(),
  children: () => html`
    ${SelectTrigger({ label: 'Formule', children: SelectValue({}) })}
    ${SelectContent({
      children: () => html`
        ${SelectItem({ value: 'free', children: 'Gratuite' })}
        ${SelectItem({ value: 'team', children: 'Équipe' })}
        ${SelectItem({ value: 'enterprise', children: 'Entreprise', disabled: true })}
      `,
    })}
  `,
})
```

Un élément désactivé est sauté par les flèches et par la recherche à la frappe, et ignore les clics.

### Une longue liste

Le panneau est au moins aussi large que le déclencheur, et pas plus haut que l'espace restant à côté de lui : une longue liste défile. `SelectScrollUpButton` et `SelectScrollDownButton` ajoutent des flèches qui font défiler tant que le pointeur reste dessus — une commodité en plus du défilement propre au panneau, ce qui explique qu'elles n'aient pas d'équivalent clavier. Dans un `Select` :

```ts
import { html } from '@c9up/aurora'
import { SelectContent, SelectItem, SelectScrollDownButton, SelectScrollUpButton } from '@c9up/nebula'

SelectContent({
  side: 'bottom',
  align: 'start',
  children: () => html`
    ${SelectScrollUpButton({})}
    ${countries.map((country) => SelectItem({ value: country.code, children: country.name }))}
    ${SelectScrollDownButton({})}
  `,
})
```

À l'ouverture du panneau, l'option choisie est amenée dans la zone visible.

Chaque `SelectItem` est construit, puisqu'il s'enregistre auprès du select en se construisant : une liste de quelques centaines d'options en coûte quelques centaines à chaque ouverture du panneau. Au-delà d'une centaine, donnez les options en données à `SelectItems`, qui ne construit que celles qui sont visibles — il n'y a pas de seuil à franchir : une liste courte est construite en entier, puisqu'elle tient, et cinq mille options coûtent les mêmes quelques dizaines.

<Demo name="select-items" :min-height="300" />

```ts
import { html } from '@c9up/aurora'
import { Select, SelectContent, SelectItems, SelectTrigger, SelectValue } from '@c9up/nebula'

const zones = Intl.supportedValuesOf('timeZone').map((id) => ({
  id,
  city: (id.split('/').at(-1) ?? id).replaceAll('_', ' '),
  region: id.split('/')[0],
}))

Select({
  name: 'zone',
  defaultValue: 'Europe/Zurich',
  children: () => html`
    ${SelectTrigger({ label: 'Fuseau horaire', children: SelectValue({ placeholder: 'Choisissez un fuseau' }) })}
    ${SelectContent({ children: () =>
      SelectItems({
        items: zones,
        value: (zone) => zone.id,
        textValue: (zone) => zone.city,
        group: (zone) => zone.region,
      }) })}
  `,
})
```

Le select parcourt, cherche et choisit toujours toutes les options, construites ou non, et le déclencheur affiche le libellé de l'option choisie avant même la première ouverture du panneau. Les flèches, <kbd>Début</kbd>, <kbd>Fin</kbd> et la recherche à la frappe font défiler la liste jusqu'à l'option qu'ils atteignent, ce qui la construit. Le panneau s'ouvre sur l'option choisie : posée sur le déclencheur, ou amenée en vue avec `position: 'popper'`. `group` donne un libellé à chaque option, partagé par les options qui se suivent sous lui. Un libellé reste en haut de la liste pendant que ses options défilent dessous, et le suivant le pousse. Chaque option est mesurée une fois construite : une option sur deux lignes prend sa hauteur.

`SelectItems` peut suivre des `SelectItem` dans le même `SelectContent` : le clavier passe des uns aux autres, dans l'ordre où ils sont écrits.

### Dans un formulaire

Le select garde un input caché qui porte la valeur choisie ; avec un `name`, elle est envoyée comme n'importe quel champ. Dans un [Field](/fr/nebula/components/field), donnez au déclencheur les ids du champ — voir [nommer un Select](/fr/nebula/components/field#nommer-un-select).

## API

### Select

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — | Le nom sous lequel l'input caché envoie la valeur. |
| `value` | `Reactive<string \| undefined>` | — | La valeur choisie. Tant qu'elle vaut `undefined`, c'est l'état propre du select qui sert. |
| `defaultValue` | `string` | — | La valeur choisie au départ quand `value` est absente. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le déclencheur et son clavier. |
| `invalid` | `Reactive<boolean>` | — | Pose `aria-invalid="true"` sur le déclencheur. |
| `required` | `boolean` | `false` | Pose `aria-required="true"` sur le déclencheur. |
| `onValueChange` | `(value: string) => void` | — | Une option a été choisie. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de l'enveloppe. L'enveloppe est en `display: contents`, car Radix ne met aucune boîte autour du déclencheur : un déclencheur en `w-full` remplit le parent du select. |
| `children` | `Parts` | — | Le déclencheur et le contenu, dans un thunk. |

### SelectTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Ce qu'affiche le select fermé — en général un `SelectValue`. |
| `size` | `'default' \| 'sm'` | `'default'` | 32 ou 28 px de haut. |
| `id` | `string` | un id fabriqué | L'`id` du déclencheur — ce que vise un `FieldLabel` ou un `<label for>`. |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label`, pour un select qu'aucun `<label>` ne nomme. |
| `labelledBy` | `Reactive<string \| undefined>` | — | Pose `aria-labelledby` : l'id du ou des éléments qui le nomment, un titre par exemple. |
| `describedBy` | `Reactive<string \| undefined>` | — | Pose `aria-describedby`. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier : une utilitaire en conflit l'emporte. |

### SelectValue

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `placeholder` | `string` | `'Select…'` | Affiché tant qu'aucune option n'est choisie. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la valeur. |

### SelectContent

Ne rend rien là où il est écrit : le select le déplace dans un portail à l'ouverture.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Les éléments, groupes et séparateurs, dans un thunk. |
| `position` | `'item-aligned' \| 'popper'` | `'item-aligned'` | `'item-aligned'` ouvre la liste par-dessus le déclencheur, l'option choisie (ou la première) posée exactement dessus, comme un menu natif. `'popper'` l'ouvre à côté du déclencheur, comme un popover ; `side`, `align` et `sideOffset` ne s'appliquent qu'alors. |
| `side` | `Side` | `'bottom'` | Avec `'popper'` : le côté du déclencheur où s'ouvre le panneau : `'top'`, `'right'`, `'bottom'` ou `'left'`. |
| `align` | `Align` | `'center'` | Avec `'popper'` : comment le panneau s'aligne le long de ce côté : `'start'`, `'center'` ou `'end'`. |
| `sideOffset` | `number` | `4` | Avec `'popper'` : l'écart au déclencheur, en pixels. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du panneau, lue à chaque ouverture. |

### SelectItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `string` | — | Obligatoire. Ce que pose le choix de cette option. |
| `children` | `Slot` | — | Le contenu de l'option. |
| `textValue` | `string` | les enfants quand c'est une chaîne, sinon `value` | Ce qu'utilisent la recherche à la frappe et le libellé du déclencheur. |
| `disabled` | `boolean` | `false` | Sauté par le clavier, ignore les clics. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de l'option. |

### SelectItems

Une longue liste d'options, données en données, dans `SelectContent` ; seules les options visibles sont construites. Générique : `SelectItems<T>`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | Obligatoire. Les options. Un accesseur ou un signal pour suivre une liste qui change. |
| `value` | `(item: T) => string` | — | Obligatoire. La valeur de l'option, unique dans le select : ce qui est choisi et envoyé. |
| `textValue` | `(item: T) => string` | la valeur | Ce que compare la recherche à la frappe, ce qu'affiche le déclencheur une fois l'option choisie et, sans `render`, ce qu'affiche l'option. |
| `disabled` | `(item: T) => boolean` | — | Comme le `disabled` de `SelectItem`. |
| `group` | `(item: T) => string \| undefined` | — | Le libellé sous lequel l'option se range. |
| `render` | `(item: T) => Slot` | son `textValue` | Le contenu de l'option. |
| `itemHeight` | `number` | `28` | La hauteur d'une option avant sa mesure, en pixels. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du bloc qui contient les options. |

### SelectGroup, SelectLabel

`SelectGroup` est une boîte `role="group"` autour d'éléments liés ; `SelectLabel` est le petit intitulé à l'intérieur. Tous deux prennent `children: Slot` et `class: Reactive<string>`.

### SelectSeparator, SelectScrollUpButton, SelectScrollDownButton

Un filet entre des groupes, et les deux flèches de défilement. Chacun ne prend que `class: Reactive<string>`.

### selectTriggerClasses, selectContentClasses

`selectTriggerClasses: string` et `selectContentClasses: string` — les listes de classes du déclencheur et du panneau, pour un contrôle qui doit ressembler à un select.

## Accessibilité

Le déclencheur est un `<button role="combobox">` avec `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` qui nomme la liste quand elle est ouverte, et `aria-activedescendant` qui nomme l'option en surbrillance. Son nom vient du `<label>` qui vise son `id`, de `label` ou de `labelledBy`. Le panneau est `role="listbox"`, étiqueté par le déclencheur ; chaque élément est `role="option"`, avec `aria-selected="true"` sur celui qui est choisi et `"false"` sur les autres. Le focus n'entre jamais dans le panneau. Après un choix, il est remis sur le déclencheur.

| Touche | Action |
|---|---|
| <kbd>Flèche bas</kbd>, <kbd>Entrée</kbd>, <kbd>Espace</kbd> | Sur le déclencheur fermé : ouvrir, en surlignant l'option choisie ou sinon la première non désactivée. |
| <kbd>Flèche bas</kbd> / <kbd>Flèche haut</kbd> | Liste ouverte : surligner l'option non désactivée suivante / précédente, et faire défiler la liste jusqu'à elle. S'arrête aux deux bouts. |
| <kbd>Début</kbd> / <kbd>Fin</kbd> | Liste ouverte : surligner la première / dernière option non désactivée. |
| <kbd>Entrée</kbd>, <kbd>Espace</kbd> | Liste ouverte : choisir l'option en surbrillance et fermer. |
| Un caractère | Liste ouverte : recherche à la frappe, qui surligne l'option non désactivée suivante dont le texte commence par les lettres tapées. Une espace tapée en pleine recherche en fait partie, comme dans Radix. Une pause d'une seconde relance une nouvelle recherche. |
| <kbd>Échap</kbd> | Liste ouverte : fermer sans choisir. |

Un appui hors du panneau et du déclencheur le ferme aussi.

Les options de `SelectItems` portent `aria-setsize`, le nombre de ses options, et `aria-posinset`, leur place parmi elles : un lecteur d'écran annonce « 12 sur 400 » alors que quelques dizaines existent. Ses libellés sont du texte, `role="presentation"`.

Un texte est intégré : `SelectValue` affiche `'Select…'` jusqu'à ce que `placeholder` le remplace. Le déclencheur n'a pas de nom à lui — donnez-lui `label`, ou un `id` que vise un `FieldLabel` ; voir [langues](/fr/nebula/languages).
