# NativeSelect

Un vrai `<select>`, stylé — et celui à prendre en premier. [Select](/fr/nebula/components/select) construit une listbox en `div` parce que la liste déroulante d'un select natif est dessinée par le système d'exploitation et ne se style pas du tout ; cette liberté coûte tout ce que le contrôle natif fait gratuitement, et Select doit tout remettre à la main.

Quand les options sont du simple texte, rien de cela ne vaut la peine d'être payé. Un select natif apporte le sélecteur de la plateforme — la roue sur un téléphone, la recherche à la frappe sur un ordinateur —, participe à son formulaire et n'exécute aucun script. `appearance-none` et un chevron l'accordent au reste de la bibliothèque partout, sauf dans la liste ouverte. Prenez Select quand une option a besoin d'une icône, d'une description ou d'une pastille de couleur ; celui-ci sinon.

```sh
ream nebula:add native-select
```

Atome · `atoms/NativeSelect.ts` · aucune dépendance

## Utilisation

<Demo name="native-select" />

```ts
import { NativeSelect } from '@c9up/nebula'

NativeSelect({
  wrapperClass: 'w-fit',
  options: [
    { value: '', label: 'Choisir un statut' },
    { value: 'todo', label: 'À faire' },
    { value: 'in-progress', label: 'En cours' },
    { value: 'done', label: 'Terminé' },
    { value: 'cancelled', label: 'Annulé' },
  ],
})
```

## Exemples

### Prérempli, et suivant un signal

La valeur qu'il reçoit est la valeur qu'il affiche :

```ts
import { signal } from '@c9up/aurora'
import { NativeSelect } from '@c9up/nebula'

const envelope = signal('fr.cto')

NativeSelect({
  name: 'envelope',
  value: envelope,
  onValueChange: (value) => envelope(value),
  options: [
    { value: 'fr.cto', label: 'Compte-titres' },
    { value: 'fr.pea', label: 'PEA' },
    { value: 'fr.av', label: 'Assurance-vie' },
  ],
})
```

Le choix est marqué par `selected` sur l'option elle-même, pas seulement par la propriété `value` du select. Une propriété affectée avant que les options existent est ignorée sans bruit, et le contrôle afficherait sa première option en tenant une autre valeur — la valeur à l'écran ne serait pas la valeur enregistrée. Marquer l'option est aussi ce qui rend le choix juste dans le HTML rendu côté serveur, avant que le moindre script s'exécute.

### Groupes

Les options consécutives qui partagent un `group` vont dans un même `<optgroup>`, dans l'ordre donné. Un groupe qui revient plus loin dans la liste devient un second `<optgroup>` ; la liste n'est jamais retriée.

```ts
NativeSelect({
  name: 'timezone',
  options: [
    { value: 'Europe/Zurich', label: 'Zurich', group: 'Europe' },
    { value: 'Europe/Paris', label: 'Paris', group: 'Europe' },
    { value: 'America/New_York', label: 'New York', group: 'Amérique' },
    { value: 'America/Los_Angeles', label: 'Los Angeles', group: 'Amérique' },
  ],
})
```

### Options désactivées

```ts
NativeSelect({
  name: 'seats',
  options: [
    { value: '5', label: '5 places' },
    { value: '10', label: '10 places' },
    { value: '50', label: '50 places — contacter les ventes', disabled: true },
  ],
})
```

### Des options qui changent

`options` est lu une fois, à la construction. Pour une liste qui suit un signal, construisez le select dans un accesseur, si bien qu'une nouvelle liste construit un nouveau contrôle :

```ts
import { html, signal } from '@c9up/aurora'
import { NativeSelect } from '@c9up/nebula'

const teams = signal<readonly { id: string; name: string }[]>([])
const team = signal<string | undefined>(undefined)

html`${() =>
  NativeSelect({
    name: 'team',
    placeholder: 'Aucune équipe',
    value: team,
    onValueChange: (value) => team(value),
    options: teams().map((entry) => ({ value: entry.id, label: entry.name })),
  })}`
```

### Écrit par parties

`NativeSelectOption` et `NativeSelectOptGroup` sont les parties de shadcn : elles rendent un `<option>` et un `<optgroup>` natifs, écrits en `children` du select. `options` reste accepté ; donnez l'un ou l'autre, ou les deux (les entrées de `options` viennent d'abord).

<Demo name="native-select-parts" />

```ts
import { html } from '@c9up/aurora'
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from '@c9up/nebula'

NativeSelect({
  name: 'timezone',
  children: () => html`
    ${NativeSelectOption({ value: '', children: 'Choisir un fuseau' })}
    ${NativeSelectOptGroup({
      label: 'Europe',
      children: () => html`
        ${NativeSelectOption({ value: 'Europe/Zurich', children: 'Zurich' })}
        ${NativeSelectOption({ value: 'Europe/Paris', children: 'Paris' })}
      `,
    })}
    ${NativeSelectOptGroup({
      label: 'Amérique',
      children: () => html`
        ${NativeSelectOption({ value: 'America/New_York', children: 'New York' })}
        ${NativeSelectOption({ value: 'America/Chicago', disabled: true, children: 'Chicago' })}
      `,
    })}
  `,
})
```

La `value` du select atteint les parties quelle que soit l'écriture de `children` — un template, un tableau ou une fonction, groupes compris : une option dont la `value` lui est égale est marquée `selected`, dans le HTML du serveur aussi, si bien qu'un select prérempli écrit en parties montre le bon choix avant tout script. Une option peut aussi porter `selected` elle-même.

### Invalide, et de droite à gauche

Comme chez shadcn, `aria-invalid` et `dir` sont posés sur le `<select>`. `dir` retourne aussi le contrôle, pour que le chevron reste du côté que le texte laisse libre.

```ts
NativeSelect({ 'aria-invalid': 'true', options: [{ value: '', label: 'État d’erreur' }] })
NativeSelect({ dir: 'rtl', options: [{ value: '', label: 'اختر الحالة' }] })
```

### Dans un Field

```ts
import { html } from '@c9up/aurora'
import { Field, FieldError, FieldLabel, NativeSelect, fieldIds } from '@c9up/nebula'

const ids = fieldIds()

Field({
  ids,
  children: () => html`
    ${FieldLabel({ children: 'Devise' })}
    ${NativeSelect({
      id: ids.control,
      name: 'currency',
      describedBy: ids.describedBy,
      invalid: true,
      options: [
        { value: 'CHF', label: 'Franc suisse' },
        { value: 'EUR', label: 'Euro' },
      ],
    })}
    ${FieldError({ children: 'Choisissez la devise dans laquelle le compte est tenu.' })}
  `,
})
```

### Saisi avant l'arrivée du script

Sur une page rendue par le serveur, l'hydratation garde un choix fait avant que le script ne tourne. `onValueChange` est appelé avec ce choix une fois la page hydratée. Avec une `value` contrôlée, le choix de la personne l'emporte à ce moment-là ; la valeur que l'application donne ensuite le remplace.

## API

### NativeSelect

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `options` | `readonly NativeSelectOption[]` | — | Les entrées, dans l'ordre. Lu une fois, à la construction. Facultatif avec `children`. |
| `children` | `Slot` | — | Des parties `NativeSelectOption` et `NativeSelectOptGroup`, après les entrées de `options`. |
| `id` | `string` | — | L'`id` du `<select>` — ce que vise un `<label for>`. |
| `name` | `string` | — | Le nom sous lequel la valeur est envoyée. |
| `value` | `Reactive<string \| undefined>` | — | La valeur choisie. Absente, le navigateur garde le choix. |
| `placeholder` | `string` | — | Une première entrée désactivée à valeur vide, affichée tant que rien n'est choisi. |
| `disabled` | `Reactive<boolean>` | `false` | Pose le `disabled` natif. |
| `required` | `Reactive<boolean>` | `false` | Pose le `required` natif. |
| `invalid` | `Reactive<boolean>` | — | Pose `aria-invalid="true"`, qui dessine la bordure dans la couleur destructive. |
| `aria-invalid` | `Reactive<boolean \| 'true' \| 'false'>` | — | L'écriture shadcn de `invalid`. |
| `dir` | `Reactive<'ltr' \| 'rtl' \| 'auto'>` | — | Le sens d'écriture du `<select>` et de son chevron. |
| `describedBy` | `Reactive<string \| undefined>` | — | Pose `aria-describedby`. |
| `size` | `Reactive<'sm' \| 'default'>` | `'default'` | `'sm'` donne un contrôle plus bas, pour une barre d'outils ou un filtre de tableau. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier dans les classes du `<select>`. Pour changer la largeur du contrôle, utiliser `wrapperClass`. |
| `wrapperClass` | `Reactive<string>` | — | Dimensionne le contrôle entier, chevron compris : fusionnée par-dessus le `w-full` de l'enveloppe, donc `wrapperClass: 'w-40'` donne un contrôle de 10rem. Une largeur passée par `class` ne rétrécit que le `<select>` et laisse le chevron au bout d'une boîte pleine largeur. |
| `onValueChange` | `(value: string, event: Event) => void` | — | Le `change` natif, avec la valeur choisie. |

`NativeSelectOption` vaut `{ value: string; label: string; disabled?: boolean; group?: string }` — `group` place l'option sous un `<optgroup>` portant ce libellé.

### NativeSelectOption, NativeSelectOptGroup

| Partie | Props |
|---|---|
| `NativeSelectOption` | `value?: string`, `label?: string`, `disabled?: Reactive<boolean>`, `selected?: Reactive<boolean>`, `class?`, `children?: Slot` (le texte) |
| `NativeSelectOptGroup` | `label?: string`, `disabled?: Reactive<boolean>`, `class?`, `children?: Slot` (les options) |

Le `data-slot` vaut `native-select-option` et `native-select-optgroup`. Le type `NativeSelectOption` (une entrée de `options`) et le composant du même nom vivent côte à côte ; importez-le une fois, servez-vous-en comme de l'un ou de l'autre.

### nativeSelectClasses

`nativeSelectClasses: string` — la liste de classes du `<select>`. Elle garde la place du chevron, qui est dessiné à côté du `<select>`, pas par lui.

## Accessibilité

Un `<select>` natif : le clavier, le sélecteur et les annonces sont ceux de la plateforme. Le chevron est décoratif et masqué aux technologies d'assistance. `invalid` pose `aria-invalid="true"` et `describedBy` pose `aria-describedby`. Il n'y a pas de prop `label` : nommez le select par un `<label for>` ou un [Field](/fr/nebula/components/field).
