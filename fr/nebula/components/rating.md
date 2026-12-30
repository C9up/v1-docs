# Rating

Donner une note sur quelques étoiles, ou en afficher une. Chaque valeur est un vrai `<input type="radio">`, et les boutons radio partagent un `name`, comme dans [RadioGroup](/fr/nebula/components/radio-group) : le navigateur les traite comme un seul groupe, les flèches passent de l'un à l'autre, et la note est envoyée avec un simple formulaire HTML — y compris avant que le script de la page ait tourné.

Chaque bouton radio est transparent et posé sur son étoile, ou sur sa moitié avec `allowHalf` : cliquer une étoile, c'est cliquer son bouton radio. Une étoile ne dit rien à un lecteur d'écran, alors chaque bouton radio porte un nom — « 3 étoiles sur 5 » — qu'on peut remplacer. En lecture seule, la note n'est plus un contrôle du tout : une seule image, nommée par sa note.

```sh
ream nebula:add rating
```

Molécule · `molecules/Rating.ts` · aucune dépendance

## Utilisation

<Demo name="rating" />

```ts
import { Rating } from '@c9up/nebula'

Rating({
  name: 'rating',
  label: 'Votre note',
  defaultValue: 3,
  itemLabel: (value, max) => `${value} ${value < 2 ? 'étoile' : 'étoiles'} sur ${max}`,
})
```

Survoler une étoile prévisualise la note qu'elle donnerait ; quitter les étoiles réaffiche la note choisie.

## Exemples

### Demi-étoiles, et effacement

```ts
Rating({ name: 'rating', label: 'Votre note', allowHalf: true, clearable: true })
```

`allowHalf` fait de chaque étoile deux boutons radio : les notes vont alors de 0,5 en 0,5. Avec `clearable`, choisir à nouveau la note choisie l'efface : elle passe à `0` et rien n'est envoyé. Sans, un second clic garde le choix : un clic de trop ne l'annule pas.

### Lecture seule

```ts
Rating({
  value: 4.5,
  readOnly: true,
  valueLabel: (value, max) => `Note ${value.toLocaleString('fr-CH')} sur ${max}`,
})
```

Un `role="img"` nommé « Note 4,5 sur 5 », sans bouton radio. Une valeur s'affiche à la demi-étoile la plus proche : 4,2 montre quatre étoiles, 4,3 quatre et demie. Avec un `name`, elle envoie quand même sa valeur par un champ caché.

### Dans un Field

Le groupe prend les ids du champ : `id` celui du contrôle, `labelledBy` celui du libellé, et `describedBy` son aide et son erreur.

```ts
import { html, signal } from '@c9up/aurora'
import { Field, FieldDescription, FieldLabel, fieldIds, Rating } from '@c9up/nebula'

const ids = fieldIds()
const score = signal(0)

Field({
  ids,
  children: () => html`
    ${FieldLabel({ children: 'Votre note' })}
    ${Rating({
      name: 'rating',
      id: ids.control,
      labelledBy: ids.label,
      describedBy: ids.describedBy,
      value: score,
      onValueChange: (value) => score(value),
    })}
    ${FieldDescription({ children: 'Cliquez une étoile.' })}
  `,
})
```

### Dans un Form

Le formulaire d'Aurora garde la note comme n'importe quelle autre valeur : on la lit avec `value` et on la réécrit depuis `onValueChange`.

```ts
import { form, html } from '@c9up/aurora'
import { Field, FieldError, FieldLabel, fieldIds, Form, Rating, SubmitButton } from '@c9up/nebula'

const review = form({
  initial: { rating: 0 },
  validate: (values) => (values.rating === 0 ? { rating: 'Choisissez une note.' } : {}),
  submit: (values) => http.post('/reviews', values),
})
const rating = review.field('rating')
const ids = fieldIds()

Form({
  form: review,
  children: html`
    ${Field({
      ids,
      invalid: () => rating.error() !== null,
      children: () => html`
        ${FieldLabel({ children: 'Votre note' })}
        ${Rating({
          name: 'rating',
          id: ids.control,
          labelledBy: ids.label,
          describedBy: ids.describedBy,
          invalid: () => rating.error() !== null,
          value: () => rating.value(),
          onValueChange: (value) => rating.set(value),
        })}
        ${FieldError({ children: () => rating.error() ?? undefined })}
      `,
    })}
    ${SubmitButton({ form: review, label: 'Envoyer' })}
  `,
})
```

### Une autre icône

`icon` prend n'importe quelle icône de nebula, ou une fonction de la même forme :

```ts
import { ThumbsUpIcon } from '@c9up/nebula'

Rating({
  name: 'note',
  max: 3,
  icon: ThumbsUpIcon,
  itemLabel: (value, max) => `${value} sur ${max}`,
})
```

## API

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — | Le nom sous lequel la note est envoyée. |
| `value` | `Reactive<number \| undefined>` | — | La note, contrôlée. `0` signifie aucune note. |
| `defaultValue` | `number` | `0` | La note de départ d'une note non contrôlée. |
| `max` | `number` | `5` | Le nombre d'étoiles. Lu une fois. |
| `allowHalf` | `boolean` | `false` | Note à la demi-étoile. |
| `clearable` | `boolean` | `false` | Choisir à nouveau la note choisie l'efface. |
| `readOnly` | `boolean` | `false` | Affiche la note comme une image nommée, sans contrôle. Lu une fois. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive tous les boutons radio. |
| `required` | `boolean` | `false` | `required` sur les boutons radio, `aria-required` sur le groupe. |
| `invalid` | `Reactive<boolean>` | `false` | `aria-invalid` sur le groupe, et un anneau rouge. |
| `icon` | `(props: IconProps) => TemplateResult` | une étoile | Le glyphe, dessiné en contour puis en copie pleine coupée à la note. |
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | La taille des étoiles. |
| `id` | `string` | généré | L'id du groupe ; le `ids.control` d'un champ. |
| `label` | `Reactive<string \| undefined>` | — | Le nom du groupe, quand rien sur la page ne le nomme. |
| `labelledBy` | `string` | — | L'id de ce qui nomme le groupe ; le `ids.label` d'un champ. |
| `describedBy` | `string` | — | Le `ids.describedBy` d'un champ. |
| `itemLabel` | `(value, max) => string` | `"3 stars out of 5"` | Le nom de chaque bouton radio. |
| `valueLabel` | `(value, max) => string` | `"Rating: 4.5 out of 5"` | Le nom de l'image en lecture seule. |
| `onValueChange` | `(value: number) => void` | — | Une note a été choisie, ou effacée (`0`). |
| `class` | `Reactive<string>` | — | Fusionné dans les classes du groupe. |

## Accessibilité

Le groupe est un `role="radiogroup"`, nommé par `label` ou `labelledBy`, et chaque valeur un bouton radio natif nommé par `itemLabel` : un lecteur d'écran annonce « 3 étoiles sur 5, bouton radio, 3 sur 5 ». Le clavier est celui du navigateur : <kbd>Tab</kbd> entre dans le groupe sur la note choisie et en sort d'un coup, les flèches déplacent et choisissent, et avec `clearable`, <kbd>Espace</kbd> sur la note choisie l'efface. L'étoile qui a le focus porte un anneau.

En lecture seule, la note est un `role="img"` dont le nom est `valueLabel`, ses étoiles cachées au lecteur : il n'y a rien à manipuler.

Avant que le script tourne, les boutons radio sont déjà là et la note de départ est cochée : la note part avec le formulaire. Choisie avant le script, elle est gardée, dessinée et signalée par `onValueChange` une fois la page hydratée. Une note contrôlée (`value` fourni) l'emporte sur ce choix, sauf si l'app le reprend comme valeur.
