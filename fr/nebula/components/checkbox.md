# Checkbox

Un `<input type="checkbox">` natif stylé par `appearance-none`, là où shadcn rend un `<button role="checkbox">` accompagné d'un input caché. Garder l'input est plus simple, et il se comporte mieux : la case est envoyée et réinitialisée avec son formulaire d'elle-même, `:checked` et `:indeterminate` pilotent l'allure sans état à synchroniser, et un `<label for>` la coche sans relais de clic.

La coche et le tiret sont des icônes sœurs affichées par `peer-checked:` et `peer-indeterminate:` : aucun script ne s'exécute quand on coche la case. `indeterminate` est lié comme propriété : il n'existe pas d'attribut pour lui, il n'existe que dans le DOM.

```sh
ream nebula:add checkbox
```

Atome · `atoms/Checkbox.ts` · aucune dépendance

## Utilisation

<Demo name="checkbox" />

```ts
import { html } from '@c9up/aurora'
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
  Label,
} from '@c9up/nebula'

FieldGroup({
  class: 'max-w-sm',
  children: html`
    ${Field({
      orientation: 'horizontal',
      children: () => html`
        ${Checkbox({ id: 'terms-checkbox', name: 'terms-checkbox' })}
        ${Label({ for: 'terms-checkbox', children: 'Accepter les conditions générales' })}
      `,
    })}
    ${Field({
      orientation: 'horizontal',
      children: () => html`
        ${Checkbox({ id: 'terms-checkbox-2', name: 'terms-checkbox-2', defaultChecked: true })}
        ${FieldContent({
          children: html`
            ${FieldLabel({ for: 'terms-checkbox-2', children: 'Accepter les conditions générales' })}
            ${FieldDescription({ children: 'En cochant cette case, vous acceptez les conditions.' })}
          `,
        })}
      `,
    })}
    ${Field({
      orientation: 'horizontal',
      disabled: true,
      children: () => html`
        ${Checkbox({ id: 'toggle-checkbox', name: 'toggle-checkbox', disabled: true })}
        ${FieldLabel({ for: 'toggle-checkbox', children: 'Activer les notifications' })}
      `,
    })}
    ${FieldLabel({
      children: Field({
        orientation: 'horizontal',
        children: () => html`
          ${Checkbox({ id: 'toggle-checkbox-2', name: 'toggle-checkbox-2' })}
          ${FieldContent({
            children: html`
              ${FieldTitle({ children: 'Activer les notifications' })}
              ${FieldDescription({ children: 'Vous pouvez activer ou désactiver les notifications à tout moment.' })}
            `,
          })}
        `,
      }),
    })}
  `,
})
```

## Exemples

### Suivre un signal

```ts
import { signal } from '@c9up/aurora'
import { Checkbox } from '@c9up/nebula'

const notify = signal(true)

Checkbox({
  label: "M'avertir par e-mail quand quelqu'un répond",
  checked: notify,
  onCheckedChange: (checked) => notify(checked),
})
```

Sans `checked`, la case part décochée (ou comme le dit `defaultChecked`) et le navigateur garde son état ; `onCheckedChange` signale quand même chaque changement.

Un clic bascule la case même quand `checked` est donné et que rien ne le met à jour : l'input natif se bascule lui-même, avant même que le script tourne. Renvoyez le nouvel état par `onCheckedChange`, comme ci-dessus, pour garder les deux d'accord.

### Une case parente au-dessus d'une sélection

L'état mixte sert à une case qui représente plusieurs autres — « tout sélectionner » au-dessus de lignes dont certaines sont choisies :

```ts
import { signal } from '@c9up/aurora'
import { Checkbox } from '@c9up/nebula'

const rows = ['invoice-1042', 'invoice-1043', 'invoice-1044']
const selected = signal<readonly string[]>([])

Checkbox({
  label: 'Sélectionner toutes les factures',
  checked: () => selected().length === rows.length,
  indeterminate: () => selected().length > 0 && selected().length < rows.length,
  onCheckedChange: (checked) => selected(checked ? rows : []),
})

rows.map((row) =>
  Checkbox({
    label: `Sélectionner ${row}`,
    checked: () => selected().includes(row),
    onCheckedChange: (checked) =>
      selected(checked ? [...selected(), row] : selected().filter((id) => id !== row)),
  }),
)
```

Une case dans une ligne de tableau n'a à côté d'elle aucune légende qu'un lecteur d'écran puisse voir — il annoncerait « case à cocher, non cochée » et rien d'autre. `label` la nomme.

### Envoyée avec un formulaire

Une case cochée envoie `name=value` ; une case décochée n'envoie rien. `value` vaut par défaut le `"on"` du navigateur :

```ts
Checkbox({ id: 'plan-annual', name: 'billing', value: 'annual' })
```

### En erreur

```ts
Checkbox({ id: 'consent', name: 'consent', invalid: true })
```

`invalid` pose `aria-invalid`, qui dessine la bordure dans la couleur destructive.

### Saisi avant l'arrivée du script

Sur une page rendue par le serveur, l'hydratation garde une case cochée avant que le script ne tourne. `onCheckedChange` est appelé avec cet état une fois la page hydratée. Avec un `checked` contrôlé, le choix de la personne l'emporte à ce moment-là ; la valeur que l'application donne ensuite le remplace.

## API

### Checkbox

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | — | L'`id` de l'input — ce que vise un `<label for>`. |
| `name` | `string` | — | Le nom sous lequel la case est envoyée. |
| `value` | `string` | — | Ce qu'envoie une case cochée. Sans elle, le navigateur envoie `"on"`. |
| `checked` | `Reactive<boolean>` | `defaultChecked` | Liée à la propriété `checked`. |
| `defaultChecked` | `boolean` | `false` | L'état de départ quand `checked` n'est pas donné. Écrit aussi en attribut `checked`, pour que le balisage du serveur le montre. |
| `indeterminate` | `Reactive<boolean>` | `false` | L'état mixte, lié à la propriété `indeterminate`. |
| `disabled` | `Reactive<boolean>` | `false` | Pose le `disabled` natif. |
| `required` | `Reactive<boolean>` | `false` | Pose le `required` natif. |
| `invalid` | `Reactive<boolean>` | — | Pose `aria-invalid="true"`. |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label`, pour une case qu'aucun `<label>` ne nomme. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier dans les classes de l'input. |
| `onCheckedChange` | `(checked: boolean, event: Event) => void` | — | La case a été basculée, avec son nouvel état. |

### checkboxClasses

`checkboxClasses: string` — la liste de classes de l'input. Elle porte `peer`, sur lequel se règlent la coche et le tiret.

## Accessibilité

Une case à cocher native : atteignable au clavier, basculée par <kbd>Espace</kbd>, annoncée cochée, non cochée ou — avec `indeterminate` — mixte. Les icônes sont décoratives et masquées aux technologies d'assistance. `invalid` pose `aria-invalid="true"` et `label` pose `aria-label`. L'anneau de focus est dessiné sur `:focus-visible`. L'input porte `data-state` (`checked`, `unchecked` ou `indeterminate`), mis à jour à chaque changement : un conteneur comme un [Field](/fr/nebula/components/field) peut se styler dessus.
