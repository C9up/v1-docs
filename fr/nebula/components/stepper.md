# Stepper

Découper une tâche longue — une commande, une inscription — en étapes numérotées, et montrer où en est l'utilisateur. Chaque étape est un en-tête dans une rangée (ou une colonne) : un bouton avec son numéro, son titre et une ligne de description, suivi d'un séparateur. Un seul contenu s'affiche à la fois, celui de l'étape en cours.

Une étape est à venir, en cours, terminée ou en erreur, et le dit autrement que par sa couleur : une étape terminée montre une coche et fait lire « Terminée » après son titre, une étape en erreur une croix et « Erreur ». `linear` rend une étape inatteignable tant que toutes celles qui la précèdent ne sont pas valides.

Avant que le script tourne, tous les contenus s'affichent, dans l'ordre, et les boutons Retour et Suivant sont cachés : la page est un long formulaire, et elle se soumet.

```sh
ream nebula:add stepper
```

Molécule · `molecules/Stepper.ts` · [button](/fr/nebula/components/button)

## Utilisation

<Demo name="stepper" />

```ts
import { html } from '@c9up/aurora'
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNext,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@c9up/nebula'

const steps = [
  { title: 'Panier', description: 'Combien' },
  { title: 'Livraison', description: 'Où' },
  { title: 'Paiement', description: 'Comment payer' },
]

Stepper({
  label: 'Commande',
  completedLabel: 'Terminée',
  errorLabel: 'Erreur',
  announcement: (position, total, title) => `Étape ${position} sur ${total} : ${title}`,
  children: () => html`
    ${steps.map((step, index) =>
      StepperItem({
        step: index + 1,
        children: () => html`
          ${StepperTrigger({
            children: html`${StepperIndicator()}${StepperTitle({ children: step.title })} ${StepperDescription({ children: step.description })}`,
          })}
          ${index < steps.length - 1 ? StepperSeparator() : null}
        `,
      }),
    )}
    ${steps.map((step, index) =>
      StepperContent({
        step: index + 1,
        children: html`<h3>${step.title}</h3>
          …
          ${StepperPrevious({ children: 'Retour' })} ${StepperNext({ children: 'Suivant' })}`,
      }),
    )}
  `,
})
```

Les items d'abord, puis les contenus : en rangée, les en-têtes s'alignent et chaque contenu prend toute la largeur en dessous. Un contenu peut aussi se placer dans son item, dont il reprend alors le `step` ; c'est plus lisible en colonne.

Gardez l'espace entre le titre et la description : un gap flex ne les sépare qu'à l'écran, et sans lui un lecteur d'écran lit « PanierCombien ».

## Exemples

### Vertical

```ts
Stepper({
  orientation: 'vertical',
  children: () => html`
    ${StepperItem({
      step: 1,
      children: () => html`
        ${StepperTrigger({ children: html`${StepperIndicator()}${StepperTitle({ children: 'Panier' })}` })}
        ${StepperSeparator()}
        ${StepperContent({ children: '…' })}
      `,
    })}
    …
  `,
})
```

En colonne, le séparateur descend le long de l'item, à gauche, et le contenu se place sous son en-tête.

### Linéaire, dans un Form

`linear` rend une étape inatteignable tant qu'une étape avant elle n'est pas `valid`. Son déclencheur porte `aria-disabled`, Suivant ne fait rien, et `onInvalidStep` désigne la première étape qui bloque le passage — c'est là qu'on affiche ses erreurs. Revenir en arrière est toujours permis.

```ts
import { form, html } from '@c9up/aurora'
import { bind, Form, Stepper, StepperContent, StepperItem, SubmitButton, TextField } from '@c9up/nebula'

const FIELDS = { 1: ['quantity'], 2: ['name', 'address'], 3: ['card'] }
const order = form({
  initial: { quantity: '1', name: '', address: '', card: '' },
  validate: problems,
  submit: (values) => http.post('/orders', values),
})
const valid = (step) => () => FIELDS[step].every((key) => problems(order.values())[key] === undefined)
const failing = (step) => () =>
  FIELDS[step].some((key) => order.field(key).touched() && order.field(key).error() !== null)

Form({
  form: order,
  children: Stepper({
    linear: true,
    onInvalidStep: (step) => {
      order.validate()
      for (const key of FIELDS[step]) order.field(key).markTouched()
    },
    children: () => html`
      ${StepperItem({ step: 1, valid: valid(1), error: failing(1), children: … })}
      …
      ${StepperContent({ step: 3, children: html`
        ${TextField({ bind: bind(order, 'card'), label: 'Numéro de carte' })}
        ${SubmitButton({ form: order, label: 'Commander' })}
      ` })}
    `,
  }),
})
```

Un contenu qui n'est pas en cours est caché, pas retiré : ses champs restent dans le formulaire et sont envoyés, et le formulaire les valide tous à la soumission.

### Contrôlé

```ts
const step = signal(1)

Stepper({ value: step, onValueChange: (next) => step(next), children: … })
```

## API

### Stepper

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `Reactive<number \| undefined>` | — | L'étape en cours, contrôlée. |
| `defaultValue` | `number` | `1` | L'étape de départ d'un stepper non contrôlé. |
| `onValueChange` | `(step: number) => void` | — | L'étape en cours a changé. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Les en-têtes en rangée ou en colonne. Lu une fois. |
| `linear` | `boolean` | `false` | Une étape à venir est inatteignable tant qu'une étape avant elle n'est pas valide. |
| `onInvalidStep` | `(step: number) => void` | — | Un passage a été refusé : cette étape n'est pas valide. |
| `completedLabel` | `string` | `"Completed"` | Lu après le titre d'une étape terminée. |
| `errorLabel` | `string` | `"Error"` | Lu après le titre d'une étape en erreur. |
| `announcement` | `(position, total, title) => string` | `"Step 2 of 3: Shipping"` | Annoncé en arrivant sur une étape. |
| `label` | `string` | — | Nomme le stepper, un `role="group"`. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes de la racine. |
| `children` | `() => Child` | — | Les items et les contenus. |

### StepperItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `step` | `number` | — | Le numéro de l'étape ; les étapes sont ordonnées par lui. |
| `valid` | `Reactive<boolean>` | `true` | Si un stepper linéaire peut passer au-delà. |
| `completed` | `Reactive<boolean>` | — | Affichée comme terminée. Sans cette prop, une étape est terminée dès qu'elle est derrière l'étape en cours et valide. |
| `error` | `Reactive<boolean>` | `false` | Affichée en erreur. |
| `disabled` | `Reactive<boolean>` | `false` | Inatteignable, quoi qu'il arrive. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes de l'item. |
| `children` | `() => Child` | — | Son déclencheur, son séparateur, éventuellement son contenu. |

Chaque item porte `data-state` — `upcoming`, `active`, `completed` ou `error` — et ses parties aussi.

### StepperContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `step` | `number` | celui de son item | L'étape à laquelle il appartient ; obligatoire hors d'un `StepperItem`. |
| `children` | `Child` | — | Ce que contient l'étape. |
| `class` | `Reactive<string>` | — | Fusionné dans ses classes. |

### StepperPrevious, StepperNext

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `variant` | `'default' \| 'outline' \| 'secondary' \| 'ghost'` | `'outline'`, `'default'` | L'apparence du bouton. |
| `children` | `Child` | `"Back"`, `"Next"` | Le texte. |
| `class` | `Reactive<string>` | — | Fusionné dans ses classes. |

Cachés tant que le script n'a pas tourné ; désactivés quand il n'y a pas d'étape avant, ou après.

### Autres parties

`StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription` et `StepperSeparator` prennent `children` et `class`. Elles doivent se trouver dans un `StepperItem`.

## Accessibilité

Chaque déclencheur est un `<button>` : <kbd>Tab</kbd> passe de l'un à l'autre, <kbd>Entrée</kbd> ou <kbd>Espace</kbd> va à son étape. Celui de l'étape en cours porte `aria-current="step"` ; celui d'une étape inatteignable porte `aria-disabled="true"` et reste focalisable, pour qu'un lecteur d'écran le trouve quand même.

Un état ne se dit jamais par la couleur seule : l'indicateur montre le numéro de l'étape, une coche une fois terminée, une croix en erreur, et le déclencheur fait lire `completedLabel` ou `errorLabel` après le titre. L'indicateur et le séparateur sont cachés au lecteur.

Chaque contenu est un `group` nommé par le titre de son étape. Passer à une étape déplace le focus sur le premier titre de son contenu — ou sur le contenu lui-même s'il n'en a pas — et une région live polie annonce « Étape 2 sur 3 : Livraison ». Rien ne bouge au premier rendu.

Avant le script, tous les contenus sont à l'écran, dans l'ordre, et les boutons Retour et Suivant sont cachés : ils ne pourraient rien faire. Le formulaire se soumet comme une seule page.
