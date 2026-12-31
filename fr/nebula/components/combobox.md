# Combobox

Un champ où vous tapez pour filtrer une liste, puis y choisir. Le champ est une saisie de texte avec un chevron ; taper ouvre une fenêtre dessous et ne garde que les éléments qui correspondent. Un clic sur le champ ou sur le chevron l'ouvre aussi. Les flèches déplacent un surlignage dans la liste, Entrée choisit l'élément surligné, et le champ affiche alors son libellé. Le focus reste dans le champ tout du long.

Il suit le combobox de Base UI, sur lequel est construit celui de shadcn. Prenez un [Select](/fr/nebula/components/select) quand la liste est assez courte pour se passer de filtre, et une [Command](/fr/nebula/components/command) pour une palette qui exécute des actions au lieu de garder une valeur.

```sh
ream nebula:add combobox
```

Organisme · `organisms/Combobox.ts` · [input-group](/fr/nebula/components/input-group), [button](/fr/nebula/components/button), `primitives/virtualList.ts`

## Utilisation

<Demo name="combobox" :min-height="340" />

```ts
import { Combobox } from '@c9up/nebula'

const frameworks = ['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro']

Combobox({
  options: frameworks.map((framework) => ({ value: framework, label: framework })),
  label: 'Framework',
  placeholder: 'Choisissez un framework',
  emptyMessage: 'Aucun élément trouvé.',
})
```

`options` est un raccourci. Il construit pour vous les parties ci-dessous : un champ, une fenêtre, un état vide et un élément par option.

## Exemples

### Avec les parties

Le même combobox écrit avec ses parties. Prenez-les quand vous avez besoin de ce que le raccourci ne dessine pas : des icônes dans les éléments, un séparateur, des puces.

```ts
import { html } from '@c9up/aurora'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@c9up/nebula'

Combobox({
  children: () => html`
    ${ComboboxInput({ placeholder: 'Choisissez un framework' })}
    ${ComboboxContent({
      children: () => html`
        ${ComboboxEmpty({ children: 'Aucun élément trouvé.' })}
        ${ComboboxList({
          children: frameworks.map((framework) => ComboboxItem({ value: framework, children: framework })),
        })}
      `,
    })}
  `,
})
```

`Combobox` et `ComboboxContent` prennent leurs enfants sous forme de fonction (`() => html…`) : les parties sont ainsi construites là où elles atteignent le combobox.

### Bouton d'effacement

`showClear` ajoute un bouton qui efface le choix. Il n'apparaît que lorsqu'un choix existe, et il prend la place du chevron :

```ts
Combobox({
  defaultValue: 'Next.js',
  children: () => html`
    ${ComboboxInput({ placeholder: 'Choisissez un framework', showClear: true })}
    ${ComboboxContent({ children: () => html`…` })}
  `,
})
```

Avec le raccourci, passez `showClear: true` à `Combobox`. Vider le champ à la main efface aussi un choix unique.

### Groupes

`ComboboxGroup` range des éléments sous un `ComboboxLabel`. Un groupe dont aucun élément ne correspond à la recherche est masqué avec eux. `ComboboxSeparator` trace un trait entre les groupes :

```ts
ComboboxList({
  children: timezones.map((zone, index) =>
    ComboboxGroup({
      children: () => html`
        ${ComboboxLabel({ children: zone.region })}
        ${zone.items.map((item) => ComboboxItem({ value: item, children: item }))}
        ${index < timezones.length - 1 ? ComboboxSeparator({}) : null}
      `,
    }),
  ),
})
```

Avec le raccourci, donnez un `group` aux options. Les options consécutives qui ont le même `group` partagent un intitulé, dans l'ordre donné. Un groupe qui revient plus loin reçoit un second intitulé : les fusionner réordonnerait votre liste.

### Mots-clés et libellés

Le filtre compare le libellé d'un élément, sans tenir compte de la casse ni des accents. `keywords` ajoute des termes que le libellé ne contient pas. Quand les enfants d'un élément sont du balisage, `textValue` est le texte que compare le filtre et qu'affiche le champ une fois l'élément choisi :

```ts
ComboboxItem({ value: 'chf', textValue: 'Franc suisse', keywords: ['CHF'], children: html`<strong>CHF</strong> Franc suisse` })
```

### Plusieurs valeurs

`multiple: true` garde une liste de valeurs. `ComboboxChips` est le champ : il affiche un `ComboboxChip` par valeur et un `ComboboxChipsInput` où taper. La fenêtre s'ouvre sous toute la boîte.

```ts
import { html } from '@c9up/aurora'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from '@c9up/nebula'

Combobox({
  multiple: true,
  autoHighlight: true,
  defaultValue: ['Next.js'],
  children: () => html`
    ${ComboboxChips({
      class: 'w-full max-w-xs',
      children: html`
        ${ComboboxValue({ children: (values) => values.map((value) => ComboboxChip({ value, children: value })) })}
        ${ComboboxChipsInput({})}
      `,
    })}
    ${ComboboxContent({
      children: () => html`
        ${ComboboxEmpty({ children: 'Aucun élément trouvé.' })}
        ${ComboboxList({ children: frameworks.map((framework) => ComboboxItem({ value: framework, children: framework })) })}
      `,
    })}
  `,
})
```

Un clic sur un élément l'ajoute ou le retire et laisse la fenêtre ouverte. Un choix fait depuis une recherche tapée efface la recherche et ferme la fenêtre. Retour arrière dans un champ vide retire la dernière puce.

### Champ dans la fenêtre

Un `ComboboxTrigger` peut être le contrôle, avec le champ de recherche dans la fenêtre. Le déclencheur affiche alors le choix par `ComboboxValue`. Donnez-lui l'allure d'un bouton avec `buttonVariants` :

```ts
import { html } from '@c9up/aurora'
import {
  buttonVariants, Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList,
  ComboboxTrigger, ComboboxValue,
} from '@c9up/nebula'

Combobox({
  children: () => html`
    ${ComboboxTrigger({
      class: buttonVariants({ variant: 'outline', class: 'w-64 justify-between font-normal' }),
      children: ComboboxValue({ placeholder: 'Choisissez un pays' }),
    })}
    ${ComboboxContent({
      children: () => html`
        ${ComboboxInput({ showTrigger: false, placeholder: 'Rechercher' })}
        ${ComboboxEmpty({ children: 'Aucun élément trouvé.' })}
        ${ComboboxList({ children: countries.map((country) => ComboboxItem({ value: country.value, children: country.label })) })}
      `,
    })}
  `,
})
```

L'ouvrir place le focus dans le champ de recherche. Un choix ou Échap la ferme et rend le focus au déclencheur. Tab hors de la fenêtre la ferme aussi, et le focus va là où Tab l'envoie. La recherche repart vide à chaque ouverture.

### Suivre un signal

Passez `value` pour tenir le choix vous-même. Le champ affiche ce que lit `value`, et `onValueChange` signale chaque choix, et `undefined` quand le choix est effacé :

```ts
import { signal } from '@c9up/aurora'

const timezone = signal<string | undefined>('Europe/Zurich')

Combobox({
  options: zones.map((zone) => ({ value: zone, label: zone.replace('_', ' ') })),
  value: timezone,
  onValueChange: timezone,
})
```

Sans `value`, le combobox tient son propre choix, en partant de `defaultValue`. Avec `multiple`, `value`, `defaultValue` et `onValueChange` prennent une liste de chaînes.

### Dans un formulaire

Avec un `name`, des champs cachés envoient la valeur choisie (un par valeur avec `multiple`). Le champ visible n'envoie rien. `invalid` pose `aria-invalid`, qui dessine le champ dans la couleur destructive, et `disabled` le désactive :

```ts
Combobox({
  name: 'country',
  options: countries,
  invalid: () => errors().country !== undefined,
  disabled: submitting,
})
```

Entrée sans élément surligné ferme la fenêtre et laisse le formulaire partir, comme dans un champ de texte ordinaire.

Le texte tapé dans le champ avant l’hydratation de la page y reste et devient la recherche. La valeur choisie ne change pas : une `value` passée par l’app décide toujours du choix ; vider le champ d’un choix unique l’efface, comme ensuite.

### Le nommer

Donnez un nom au combobox. Son `id` va sur le champ, que nomme alors le `for` d'un [Label](/fr/nebula/components/label) ou le `FieldLabel` d'un [Field](/fr/nebula/components/field) :

```ts
import { html } from '@c9up/aurora'
import { Combobox, Field, FieldDescription, FieldLabel, fieldIds } from '@c9up/nebula'

const ids = fieldIds()

Field({
  ids,
  children: () => html`
    ${FieldLabel({ children: 'Pays' })}
    ${Combobox({ id: ids.control, describedBy: ids.describedBy, options: countries })}
    ${FieldDescription({ children: 'Où chercher les mots-clés.' })}
  `,
})
```

Sans libellé à côté, `label` pose `aria-label` ; `labelledBy` désigne un élément déjà présent dans la page, un titre par exemple. Avec le champ dans la fenêtre, ils nomment le déclencheur.

### Dans une autre langue

Chaque texte qu'écrit le combobox a sa prop :

```ts
Combobox({
  options: fruits,
  placeholder: 'Choisissez un fruit',
  emptyMessage: 'Aucun fruit de ce nom.',
})

ComboboxInput({ triggerLabel: 'Ouvrir', clearLabel: 'Effacer', showClear: true })
ComboboxChip({ value, removeLabel: 'Retirer', children: value })
```

### Les groupes d'une collection

<Demo name="combobox-collection" :min-height="380" />

`ComboboxCollection` transforme une liste d'éléments en `ComboboxItem`. Dans un `ComboboxGroup` qui a des `items`, elle les utilise ; sinon donnez-lui ses propres `items`. Son `children` est une fonction de l'élément et de son rang, comme le `<ComboboxCollection>{(item) => …}</ComboboxCollection>` de shadcn. Une liste qui est un signal ou une fonction est suivie : les éléments sont reconstruits quand elle change.

```ts
ComboboxGroup({
  items: zone.items,
  children: () => html`
    ${ComboboxLabel({ children: zone.value })}
    ${ComboboxCollection<string>({ children: (item) => ComboboxItem({ value: item, children: item }) })}
  `,
})
```

Les éléments sont de vraies parties : le filtre, les groupes, les mots-clés et le clavier les traitent comme n'importe quel `ComboboxItem`, et ils peuvent partager une liste avec un `ComboboxItems` virtualisé. Une collection construit tous ses éléments ; pour des milliers d'options, utilisez `ComboboxItems`.

### Ancrer la fenêtre

<Demo name="combobox-anchor" :min-height="340" />

`useComboboxAnchor()` renvoie une ancre, comme le hook de shadcn renvoie la ref de l'élément d'où pend la fenêtre. Donnez-la à `ComboboxChips` (`anchor`) et à `ComboboxContent` (`anchor`) : la fenêtre a la largeur de cette boîte et s'ouvre dessous, avec `data-chips="true"`. L'`anchor` de `ComboboxContent` accepte aussi un élément, l'`id` d'un élément, ou une fonction qui en renvoie un, pour suspendre la fenêtre à une boîte de votre choix. À une telle boîte, donnez la `ref` de l'ancre plutôt que son `id` : elle est ainsi trouvée aussi sur une page rendue par le serveur, où le navigateur peut numéroter ses `id` autrement.

```ts
const anchor = useComboboxAnchor()

html`<div ref=${anchor.ref} class="w-80">…</div>
${Combobox({
  children: () => html`
    ${ComboboxInput({})}
    ${ComboboxContent({ anchor, children: () => list })}
  `,
})}`
```

### Saisie au clavier sur le déclencheur

<Demo name="combobox-typeahead" :min-height="340" />

Avec le champ dans la fenêtre, un déclencheur fermé qui a le focus choisit en tapant, comme le fait un [Select](/fr/nebula/components/select). Une lettre choisit le premier élément actif dont le libellé commence par elle ; la même lettre encore passe au suivant, en bouclant ; les lettres tapées dans la même seconde s'ajoutent (`ca` va à *Canada*). La fenêtre ne s'ouvre pas. La lettre est cherchée parmi toutes les options, celles de `ComboboxItems` non construites comprises, dans l'ordre où elles sont écrites, quelle qu'ait été la dernière recherche dans la fenêtre. Les touches avec modificateur et la saisie par IME sont ignorées, et <kbd>Espace</kbd> ne compte qu'au milieu d'une recherche. Cela marche avec une seule valeur ; avec `multiple`, ou fenêtre ouverte, ces touches ne font rien.

### Longues listes

<Demo name="combobox-items" :min-height="380" />

```ts
import { html } from '@c9up/aurora'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItems, ComboboxList } from '@c9up/nebula'

const zones = Intl.supportedValuesOf('timeZone').map((id) => ({
  id,
  city: (id.split('/').at(-1) ?? id).replaceAll('_', ' '),
  region: id.split('/')[0],
}))

Combobox({
  label: 'Fuseau horaire',
  defaultValue: 'Europe/Zurich',
  children: () => html`
    ${ComboboxInput({ placeholder: 'Choisissez un fuseau' })}
    ${ComboboxContent({ children: () => html`
      ${ComboboxEmpty({ children: 'Aucun fuseau trouvé.' })}
      ${ComboboxList({ children: () =>
        ComboboxItems({
          items: zones,
          value: (zone) => zone.id,
          textValue: (zone) => zone.city,
          keywords: (zone) => [zone.id, zone.region],
          group: (zone) => zone.region,
        }) })}
    ` })}
  `,
})
```

Les éléments écrits un à un avec `ComboboxItem` sont tous construits, y compris ceux que la recherche masque : chacun s'enregistre auprès du combobox en se construisant. Au-delà d'une centaine, donnez les options en données à `ComboboxItems`, qui ne construit que celles qui sont visibles — une liste courte est construite en entier, puisqu'elle tient ; cinq mille options coûtent la même douzaine. `options` le fait pour vous au-delà de 100 entrées : cent ou moins sont construites en parties, comme avant.

Le combobox filtre, parcourt et choisit toujours toutes les options, construites ou non, et le champ affiche le libellé de l'option choisie avant même la première ouverture. Les flèches font défiler la liste jusqu'à l'option qu'elles surlignent, ce qui la construit ; la fenêtre s'ouvre défilée jusqu'à l'option choisie ; chaque frappe dans le champ ramène la liste en haut. `group` donne un libellé à chaque option : les options qui se suivent sous le même libellé le partagent, et un libellé sans plus aucune correspondance disparaît. Un libellé reste en haut de la liste pendant que ses options défilent dessous, et le suivant le pousse. Chaque option est mesurée une fois construite : une option sur deux lignes prend sa hauteur.

`ComboboxItems` peut suivre des `ComboboxItem` dans la même `ComboboxList` : les flèches passent des uns aux autres, dans l'ordre où ils sont écrits.

## API

### Combobox

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Les parties, dans un thunk. Absentes, `options` les construit. |
| `options` | `readonly ComboboxOption[]` | — | Raccourci : les éléments. Au-delà de 100, seuls ceux qui sont visibles sont construits — voir [longues listes](#longues-listes). |
| `multiple` | `boolean` | `false` | Garder une liste de valeurs. |
| `value` | `Reactive<string \| undefined>` | — | Contrôle le choix (`Reactive<readonly string[]>` avec `multiple`). |
| `defaultValue` | `string` | — | Le choix de départ quand `value` est absente (`readonly string[]` avec `multiple`). |
| `onValueChange` | `(value: string \| undefined) => void` | — | Chaque choix, et `undefined` à l'effacement (`(value: readonly string[]) => void` avec `multiple`). |
| `name` | `string` | — | Envoie la ou les valeurs choisies avec le formulaire, par des champs cachés. |
| `autoHighlight` | `boolean` | `false` | Surligner la première correspondance pendant la saisie. Les flèches passent alors du dernier élément au premier sans s'arrêter sur le champ. |
| `id` | `string` | un id fabriqué | L'`id` du champ (celui du déclencheur avec le champ dans la fenêtre). |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label` sur le champ. |
| `labelledBy` | `Reactive<string \| undefined>` | — | Pose `aria-labelledby` sur le champ. |
| `describedBy` | `Reactive<string \| undefined>` | — | Pose `aria-describedby` sur le champ. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le champ, ses boutons et ses éléments. |
| `invalid` | `Reactive<boolean>` | — | Pose `aria-invalid` sur le champ. |
| `placeholder` | `string` | `'Select…'` | Raccourci : le texte indicatif du champ. |
| `emptyMessage` | `string` | `'No results found.'` | Raccourci : affiché quand la recherche ne trouve rien. |
| `showClear` | `boolean` | `false` | Raccourci : un bouton qui efface le choix. |
| `class` | `Reactive<string>` | — | Raccourci : fusionnée dans les classes du groupe de saisie. Avec les parties, dans l'enveloppe, en `display: contents`. |
| `contentClass` | `Reactive<string>` | — | Raccourci : fusionnée dans les classes de la fenêtre. |
| `searchPlaceholder` | `string` | — | Obsolète. Le champ est la recherche désormais ; utilisé quand `placeholder` est absent. |

### ComboboxOption

| Champ | Type | Défaut | Description |
|---|---|---|---|
| `value` | `string` | — | Obligatoire. Ce qui est choisi et envoyé. |
| `label` | `string` | — | Obligatoire. Affiché dans la liste et dans le champ ; le filtre le compare. |
| `keywords` | `readonly string[]` | — | Des termes supplémentaires qui trouvent l'option. |
| `disabled` | `boolean` | — | Affichée estompée ; elle ne peut pas être choisie et les flèches la sautent. |
| `group` | `string` | — | L'intitulé sous lequel elle est listée. |

### ComboboxInput

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `placeholder` | `Reactive<string \| undefined>` | — | Affiché tant que le champ est vide. |
| `showTrigger` | `boolean` | `true` | Le chevron qui ouvre la fenêtre. |
| `showClear` | `boolean` | `false` | Un bouton d'effacement, affiché tant qu'un choix existe. |
| `triggerLabel` | `string` | `'Open'` | L'`aria-label` du chevron. |
| `clearLabel` | `string` | `'Clear'` | L'`aria-label` du bouton d'effacement. |
| `id`, `label`, `labelledBy`, `describedBy` | `string`, `Reactive<string \| undefined>` | ceux de la racine, hors de la fenêtre | Nomment le champ, comme sur `Combobox`. Dans la fenêtre, le nom donné à la racine va au déclencheur. |
| `invalid` | `Reactive<boolean>` | celle de la racine | Pose `aria-invalid`. |
| `disabled` | `Reactive<boolean>` | celle de la racine | Désactive le champ et ses boutons. |
| `children` | `Slot` | — | D'autres compléments, après le chevron. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du groupe de saisie. |

### ComboboxContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Les parties de la fenêtre, dans un thunk. |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | Où elle s'ouvre. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Son alignement sur le champ. |
| `sideOffset` | `number` | `6` | L'écart avec le champ, en pixels. |
| `anchor` | `ComboboxAnchor \| HTMLElement \| string \| (() => HTMLElement \| null)` | le champ, les puces ou le déclencheur | La boîte d'où pend la fenêtre : une ancre de `useComboboxAnchor()`, un élément, un `id` ou une fonction. Pose `data-chips`. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la fenêtre. |

La fenêtre a la largeur du champ (ou des puces, ou du déclencheur) et s'ouvre dessous.

### ComboboxList, ComboboxItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `ComboboxList.children` | `Slot` | — | Les éléments et les groupes. |
| `ComboboxItem.value` | `string` | — | Obligatoire. Ce qui est choisi et envoyé. |
| `ComboboxItem.children` | `Slot` | — | Ce qu'affiche l'élément. |
| `ComboboxItem.textValue` | `string` | les enfants, s'ils sont une chaîne | Ce que compare le filtre et qu'affiche le champ. |
| `ComboboxItem.keywords` | `readonly string[]` | — | Des termes supplémentaires qui trouvent l'élément. |
| `ComboboxItem.disabled` | `boolean` | — | Affiché estompé ; il ne peut pas être choisi et les flèches le sautent. |

Chaque partie sauf `ComboboxValue` prend `class`, fusionnée dans ses classes.

### ComboboxItems

Une longue liste d'options, données en données, dans `ComboboxList` ; seules les options visibles sont construites. Générique : `ComboboxItems<T>`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | Obligatoire. Les options. Un accesseur ou un signal pour suivre une liste qui change. |
| `value` | `(item: T) => string` | — | Obligatoire. La valeur de l'option, unique dans le combobox : ce qui est choisi et envoyé. |
| `textValue` | `(item: T) => string` | la valeur | Ce que compare le filtre, ce qu'affiche le champ une fois l'option choisie et, sans `render`, ce qu'affiche l'option. |
| `keywords` | `(item: T) => readonly string[]` | — | Des termes supplémentaires qui trouvent l'option. |
| `disabled` | `(item: T) => boolean` | — | Comme le `disabled` de `ComboboxItem`. |
| `group` | `(item: T) => string \| undefined` | — | Le libellé sous lequel l'option se range. |
| `render` | `(item: T) => Slot` | son `textValue` | Le contenu de l'option. |
| `itemHeight` | `number` | `28` | La hauteur d'une option avant sa mesure, en pixels. |
| `initialViewport` | `number` | `252` | La hauteur de la liste supposée avant sa mesure, en pixels : le maximum que prend `ComboboxList`. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du bloc qui contient les options. |

### ComboboxEmpty, ComboboxGroup, ComboboxLabel, ComboboxSeparator

`ComboboxEmpty` affiche ses enfants quand la recherche ne trouve rien. `ComboboxGroup` prend ses enfants dans un thunk (`Parts`) et range des éléments sous un `ComboboxLabel` ; le groupe prend le nom de ce libellé. `ComboboxSeparator` trace un trait.

### ComboboxCollection, useComboboxAnchor

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `ComboboxCollection.items` | `Reactive<readonly T[]>` | les `items` du groupe | La liste à transformer. |
| `ComboboxCollection.children` | `(item: T, index: number) => Child` | — | Obligatoire. Dessine un élément, en général un `ComboboxItem`. |
| `ComboboxGroup.items` | `Reactive<readonly unknown[]>` | — | La liste que son `ComboboxCollection` transforme. |
| `ComboboxChips.anchor` | `ComboboxAnchor` | — | Une ancre de `useComboboxAnchor()`, d'où la fenêtre pend alors. |

`useComboboxAnchor(): ComboboxAnchor` — un objet avec une `ref` à donner à une boîte à vous (`ref=${anchor.ref}`), un `element()` et un `id` ; appelez-le dans le setup du composant et passez le résultat à `ComboboxChips` et à `ComboboxContent`.

### ComboboxTrigger, ComboboxValue

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `ComboboxTrigger.children` | `Slot` | — | Affiché avant le chevron, en général un `ComboboxValue`. |
| `ComboboxTrigger.id`, `label`, `labelledBy`, `describedBy` | `string`, `Reactive<string \| undefined>` | ceux de la racine | Nomment le déclencheur. |
| `ComboboxTrigger.disabled` | `Reactive<boolean>` | celui de la racine | Désactive le déclencheur. |
| `ComboboxTrigger.class` | `Reactive<string>` | — | Son allure, par exemple `buttonVariants({ variant: 'outline' })`. |
| `ComboboxValue.placeholder` | `string` | — | Affiché tant que rien n'est choisi. |
| `ComboboxValue.children` | `(selected: readonly string[]) => Child` | — | Dessine les valeurs choisies, en puces par exemple. Sans elle, les libellés s'affichent, séparés par des virgules. |

### ComboboxChips, ComboboxChip, ComboboxChipsInput

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `ComboboxChips.children` | `Slot` | — | Les puces et le `ComboboxChipsInput`. |
| `ComboboxChip.value` | `string` | — | Obligatoire. La valeur que représente la puce. |
| `ComboboxChip.children` | `Slot` | — | Ce qu'affiche la puce. |
| `ComboboxChip.showRemove` | `boolean` | `true` | Le bouton qui la retire. |
| `ComboboxChip.removeLabel` | `string` | `'Remove'` | L'`aria-label` de ce bouton. |
| `ComboboxChipsInput.placeholder` | `Reactive<string \| undefined>` | — | Affiché tant que le champ est vide. |
| `ComboboxChipsInput.id`, `label`, `labelledBy`, `describedBy` | `string`, `Reactive<string \| undefined>` | ceux de la racine | Nomment le champ. |
| `ComboboxChipsInput.invalid` | `Reactive<boolean>` | celui de la racine | Pose `aria-invalid`. |
| `ComboboxChipsInput.name` | `Reactive<string \| undefined>` | — | Le `name` du champ texte lui-même, pour que ce qui est tapé parte avec le formulaire. |
| `ComboboxChipsInput.onKeyDown` | `(event: KeyboardEvent) => void` | — | S'exécute avant les touches du champ ; `event.preventDefault()` les saute (Retour arrière sur les puces, les flèches, la liste). |

## Accessibilité

Le champ porte `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, et `aria-controls` qui désigne la `listbox` tant que la fenêtre est ouverte. L'`option` surlignée est annoncée par `aria-activedescendant` ; le focus ne quitte pas le champ. Les options choisies portent `aria-selected="true"` et une coche. `ComboboxEmpty` est une région live polie : « Aucun élément trouvé. » est lu quand il apparaît. Avec `multiple`, la liste porte `aria-multiselectable="true"`.

Le chevron et le bouton d'effacement ont `tabindex="-1"` : ils servent au pointeur, et le clavier fait la même chose depuis le champ. Ils sont nommés `Open` et `Clear`. Avec le champ dans la fenêtre, c'est le déclencheur qui est le contrôle : `role="combobox"`, dans l'ordre de tabulation, il ouvre un `dialog`.

Les options de `ComboboxItems` portent `aria-setsize`, le nombre de ses options que garde la recherche, et `aria-posinset`, leur place parmi elles : un lecteur d'écran annonce « 12 sur 400 » alors qu'une douzaine existent. Ses libellés sont du texte, `role="presentation"`.

Un clic hors de la fenêtre, ou Tab hors du champ, la ferme. Le pointeur qui passe sur un élément le surligne.

| Touche | Action |
|---|---|
| saisie | Ouvrir la fenêtre et garder les éléments qui correspondent. |
| <kbd>ArrowDown</kbd>, <kbd>ArrowUp</kbd> | Fermée : l'ouvrir, sur l'élément choisi ou sur le premier (le dernier). Ouverte : surligner la correspondance suivante ou précédente. Au-delà d'un bout, le surlignage revient au champ, puis boucle ; avec `autoHighlight`, il boucle tout de suite. |
| <kbd>Entrée</kbd> | Choisir l'élément surligné. Rien de surligné : fermer et laisser partir le formulaire. |
| <kbd>Échap</kbd> | Ouverte : fermer et remettre le libellé choisi dans le champ. Fermée : effacer le choix. |
| lettres | Sur un déclencheur fermé (champ dans la fenêtre, une valeur) : choisir le premier élément dont le libellé commence par elles ; la même lettre encore passe au suivant. |
| <kbd>Retour arrière</kbd> | Avec des puces, dans un champ vide : retirer la dernière puce. |
| <kbd>ArrowLeft</kbd>, <kbd>ArrowRight</kbd> | Avec des puces : depuis le début du champ, passer sur les puces et de l'une à l'autre. <kbd>Retour arrière</kbd> ou <kbd>Suppr</kbd> retire la puce qui a le focus. |

Ses textes sont en anglais par défaut ; les props ci-dessus les remplacent — voir [langues](/fr/nebula/languages).
