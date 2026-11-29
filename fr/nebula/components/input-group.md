# InputGroup

Un champ avec quelque chose d'accroché : une devise devant, un `.com` derrière, une icône de recherche, un bouton pour vider. Il se lit comme une seule boîte, et il est dessiné comme tel.

La bordure, l'anneau de focus et l'état invalide vivent sur le **groupe**, pas sur le contrôle. Un champ avec sa propre bordure dans un groupe bordé dessine deux rectangles, et un anneau autour du seul champ laisse les ajouts dehors. Le contrôle intérieur renonce donc à tout cela — c'est tout le rôle de `inputGroupControlClasses`. Le groupe dessine l'anneau quand son contrôle est en `:focus-visible` : donner le focus au champ allume tout le contrôle, ajouts compris.

```sh
ream nebula:add input-group
```

Molécule · `molecules/InputGroup.ts` · [button](/fr/nebula/components/button), [input](/fr/nebula/components/input), [textarea](/fr/nebula/components/textarea)

## Utilisation

<Demo name="input-group" />

```ts
import { html } from '@c9up/aurora'
import { InputGroup, InputGroupAddon, InputGroupInput, SearchIcon } from '@c9up/nebula'

InputGroup({
  class: 'max-w-xs',
  children: html`
    ${InputGroupInput({ label: 'Rechercher', placeholder: 'Rechercher...' })}
    ${InputGroupAddon({ children: SearchIcon() })}
    ${InputGroupAddon({ align: 'inline-end', children: '12 résultats' })}
  `,
})
```

`InputGroup` ne fournit aucun contexte : ses enfants sont une simple valeur. `InputGroupInput` est un [Input](/fr/nebula/components/input) aux classes dépouillées ; il accepte toutes les props d'`Input`.

## Exemples

### Avant et après

```ts
import { InputGroupText } from '@c9up/nebula'

InputGroup({
  children: html`
    ${InputGroupAddon({ children: InputGroupText({ children: 'https://' }) })}
    ${InputGroupInput({ name: 'domain', label: 'Domaine', placeholder: 'exemple' })}
    ${InputGroupAddon({ align: 'inline-end', children: InputGroupText({ children: '.com' }) })}
  `,
})
```

`align` place l'ajout : `inline-start` avant le contrôle et `inline-end` après, quel que soit leur ordre dans `children` ; `block-start` et `block-end` l'empilent au-dessus ou en dessous et laissent le groupe grandir. Il est écrit dans le `data-align` de l'ajout, que les classes du groupe lisent. Un clic sur la surface de l'ajout donne le focus au contrôle du groupe, son `InputGroupInput` ou son `InputGroupTextarea` ; un clic sur un bouton à l'intérieur est laissé au bouton. L'ajout de shadcn ne donne le focus qu'à un `<input>`.

### Un bouton à l'intérieur

`InputGroupButton` est un [Button](/fr/nebula/components/button) qui vaut `ghost` et `xs` par défaut : un bouton plein de la hauteur du champ ferait du groupe deux contrôles côte à côte, ce que le groupe existe justement pour éviter.

```ts
import { signal } from '@c9up/aurora'
import { InputGroupButton } from '@c9up/nebula'

const query = signal('')

InputGroup({
  children: html`
    ${InputGroupAddon({ children: SearchIcon() })}
    ${InputGroupInput({ label: 'Rechercher', value: query, onInput: (value) => query(value) })}
    ${InputGroupAddon({ align: 'inline-end', children: InputGroupButton({
      children: 'Vider',
      disabled: () => query() === '',
      onClick: () => query(''),
    }) })}
  `,
})
```

### Invalide et désactivé

Le groupe lit l'état de son contrôle. Un contrôle `invalid` passe la bordure et l'anneau du groupe dans la couleur destructive, et un contrôle désactivé atténue tout le groupe. Un bouton désactivé dans un ajout ne le fait pas : un bouton d'envoi désactivé tant que le champ est vide laisse le champ tel quel. Passez l'état au contrôle :

```ts
const invalid = () => errors().has('price')

InputGroup({
  children: html`
    ${InputGroupAddon({ children: InputGroupText({ children: 'CHF' }) })}
    ${InputGroupInput({ name: 'price', type: 'number', label: 'Prix', invalid, disabled: sending })}
  `,
})
```

Le `invalid` du champ pose `aria-invalid` sur le champ, que le lecteur d'écran annonce. Le `disabled` du champ le sort de l'ordre de tabulation et du formulaire. Le `invalid` et le `disabled` du groupe ne changent que son aspect : `invalid` pose `aria-invalid` sur le groupe, et `disabled` pose `data-disabled`, qui atténue le groupe et ses ajouts et bloque le pointeur.

### Une zone de texte

Le groupe s'agrandit pour une zone de texte, et un ajout `block-end` s'empile dessous :

```ts
import { InputGroupTextarea } from '@c9up/nebula'

html`
  <label for="message" class="sr-only">Message</label>
  ${InputGroup({
    children: html`
      ${InputGroupTextarea({ id: 'message', name: 'message', placeholder: 'Écrire un message…' })}
      ${InputGroupAddon({ align: 'block-end', class: 'justify-end', children: InputGroupButton({
        variant: 'default',
        children: 'Envoyer',
        onClick: () => send(),
      }) })}
    `,
  })}
`
```

Ici, un `<label>` qui pointe vers l'`id` du champ le nomme, réservé aux lecteurs d'écran par `sr-only` ; la prop `label` (`aria-label`) fait de même sans élément. Un placeholder n'est pas un nom.

## API

### InputGroup

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contrôle et ses ajouts, dans l'ordre où ils sont dessinés. |
| `invalid` | `Reactive<boolean>` | `false` | Dessine le groupe dans la couleur destructive (`aria-invalid` sur le groupe). |
| `disabled` | `Reactive<boolean>` | `false` | Atténue le groupe et bloque le pointeur (`data-disabled="true"`, qui atténue aussi les ajouts). Ne désactive pas le contrôle. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier dans les classes du groupe. |

### InputGroupInput

Un [Input](/fr/nebula/components/input) avec `inputGroupControlClasses` fusionnée avant votre `class`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | — | L'`id` du champ. |
| `name` | `string` | — | Le `name` du champ. |
| `type` | `Reactive<string>` | `'text'` | Le `type` natif. |
| `value` | `Reactive<string>` | `''` | Lié à la propriété `value` : un signal et le champ restent synchrones. |
| `placeholder` | `Reactive<string>` | — | Le placeholder natif. Pas un nom. |
| `autocomplete` | `string` | — | L'`autocomplete` natif. |
| `spellcheck` | `boolean` | — | `false` coupe le correcteur orthographique du navigateur. |
| `autocapitalize` | `'off' \| 'none' \| 'on' \| 'sentences' \| 'words' \| 'characters'` | — | L'`autocapitalize` natif. |
| `disabled` | `Reactive<boolean>` | `false` | Pose le `disabled` natif. |
| `readonly` | `Reactive<boolean>` | `false` | Pose le `readonly` natif. |
| `required` | `Reactive<boolean>` | `false` | Pose le `required` natif. |
| `invalid` | `Reactive<boolean>` | `false` | Pose `aria-invalid` sur le champ. |
| `describedBy` | `Reactive<string \| undefined>` | — | Pose `aria-describedby` : l'id de l'élément qui décrit l'erreur. |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label`, pour un champ qu'aucun `<label>` ne nomme. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `onInput` | `(value: string, event: Event) => void` | — | À chaque frappe, avec le texte du champ. |
| `onChange` | `(value: string, event: Event) => void` | — | À la validation, avec le texte du champ. |
| `onBlur` | `(event: FocusEvent) => void` | — | Le focus a quitté le champ. |
| `onKeyDown` | `(event: KeyboardEvent) => void` | — | Gestionnaire de touche. |

Son `data-slot` vaut toujours `input-group-control` : les classes de focus et d'invalidité du groupe cherchent ce slot.

### InputGroupTextarea

Un [Textarea](/fr/nebula/components/textarea) avec `inputGroupControlClasses`, `resize-none` et `py-2` fusionnées avant votre `class`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | — | L'`id` du champ. |
| `name` | `string` | — | Le `name` du champ. |
| `value` | `Reactive<string>` | `''` | Lié à la propriété `value`. |
| `placeholder` | `Reactive<string>` | — | Le placeholder natif. |
| `rows` | `Reactive<number>` | — | Le `rows` natif. |
| `disabled` | `Reactive<boolean>` | `false` | Pose le `disabled` natif. |
| `readonly` | `Reactive<boolean>` | `false` | Pose le `readonly` natif. |
| `required` | `Reactive<boolean>` | `false` | Pose le `required` natif. |
| `invalid` | `Reactive<boolean>` | `false` | Pose `aria-invalid` sur le champ. |
| `describedBy` | `Reactive<string \| undefined>` | — | Pose `aria-describedby`. |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label`, pour un champ qu'aucun `<label>` ne nomme. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `onInput` | `(value: string, event: Event) => void` | — | À chaque frappe, avec le texte du champ. |
| `onChange` | `(value: string, event: Event) => void` | — | À la validation, avec le texte du champ. |
| `onBlur` | `(event: FocusEvent) => void` | — | Le focus a quitté le champ. |
| `onKeyDown`, `onPaste`, `onCompositionStart`, `onCompositionEnd` | gestionnaires | — | Comme ceux de [Textarea](/fr/nebula/components/textarea) : le clavier, un collage, la composition d'une méthode de saisie. |

### InputGroupAddon

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Une icône, une unité, un bouton. Un SVG placé dedans fait 16 px. |
| `align` | `'inline-start' \| 'inline-end' \| 'block-start' \| 'block-end'` | `'inline-start'` | Sa place, écrite dans `data-align`. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de l'ajout. |

### InputGroupButton

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu du bouton. |
| `type` | `Reactive<'button' \| 'submit' \| 'reset'>` | `'button'` | Le `type` natif. Il peut changer : un bouton d'envoi devient un bouton d'arrêt. |
| `variant` | `'default' \| 'destructive' \| 'outline' \| 'secondary' \| 'ghost' \| 'link'` | `'ghost'` | L'allure. |
| `size` | `'xs' \| 'sm' \| 'icon-xs' \| 'icon-sm'`, ou toute taille de Button | `'xs'` | Les quatre tailles nommées tiennent dans le groupe et sont écrites dans `data-size`. Toute autre taille de Button passe telle quelle au Button. |
| `disabled` | `Reactive<boolean>` | `false` | Pose le `disabled` natif. |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label`. Nécessaire en pratique pour les tailles `icon-*`. |
| `pressed` | `Reactive<boolean \| undefined>` | — | En fait un bouton bascule (`aria-pressed`), comme celui de Button. |
| `onClick` | `(event: MouseEvent) => void` | — | Gestionnaire de clic. |
| `class` | `Reactive<string>` | — | Fusionnée après les classes de la taille et `shadow-none`. |

### InputGroupText

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Du texte fixe : une devise, un suffixe de domaine. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du span. |

### inputGroupControlClasses

`inputGroupControlClasses: string` — ce à quoi un contrôle renonce pour prendre place dans un groupe : sa bordure, son arrondi, son fond, son ombre et son anneau de focus. Posez-la sur un contrôle à vous — un `<select>` natif, par exemple — pour le placer dans un `InputGroup`.

## Accessibilité

Le groupe est un `<div role="group">`, comme chaque ajout. Le contrôle intérieur garde sa propre sémantique et a besoin de son propre nom — `label`, ou un `<label>` qui pointe vers son `id`. Le texte d'un ajout ne fait pas partie de ce nom : « CHF » devant un champ de prix se voit, il n'est pas annoncé avec le champ — mettez-le dans le libellé quand il compte (« Prix en CHF »). L'anneau de focus est dessiné sur le groupe tant que son contrôle est en `:focus-visible` : il entoure aussi les ajouts.

Un `InputGroupButton` qui n'a qu'une icône a besoin d'un `label`, qui devient son `aria-label`.

Le groupe n'ajoute aucune gestion du clavier ; chaque contrôle qu'il contient garde son comportement clavier natif et son propre arrêt de tabulation.
