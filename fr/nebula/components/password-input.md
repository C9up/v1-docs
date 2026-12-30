# PasswordInput

Un champ de mot de passe avec un œil au bout : appuyez dessus pour voir ce que vous avez tapé, appuyez encore pour le masquer. shadcn n'a pas ce composant ; c'est l'[InputGroup](/fr/nebula/components/input-group) que sa doc construirait, avec les détails que chaque version faite à la main oublie.

```sh
ream nebula:add password-input
```

Molécule · `molecules/PasswordInput.ts` · [button](/fr/nebula/components/button), [input](/fr/nebula/components/input), [input-group](/fr/nebula/components/input-group)

## Utilisation

<Demo name="password-input" />

```ts
import { PasswordInput } from '@c9up/nebula'

PasswordInput({ name: 'password', label: 'Mot de passe' })
```

Le champ commence masqué, avec `autocomplete="current-password"` : sur un formulaire de connexion, le navigateur propose le mot de passe enregistré.

## Exemples

### Un nouveau mot de passe, avec sa force

Sur un formulaire d'inscription ou de changement, mettez `autocomplete: 'new-password'` : le navigateur peut alors proposer d'en générer un. Écrivez ce qui est tapé dans un signal, et donnez le même signal à un [PasswordStrength](/fr/nebula/components/password-strength) :

```ts
import { html, signal } from '@c9up/aurora'
import { PasswordInput, PasswordStrength } from '@c9up/nebula'

const password = signal('')

html`
  <label for="password">Mot de passe</label>
  ${PasswordInput({
    id: 'password',
    name: 'password',
    autocomplete: 'new-password',
    value: password,
    onInput: (value) => password(value),
    describedBy: 'password-strength',
  })}
  ${PasswordStrength({ password, id: 'password-strength' })}
`
```

`describedBy` relie le champ au texte de la jauge : un lecteur d'écran lit le niveau avec le champ.

### Dans une autre langue

Le nom de l'œil est une prop, dans ses deux états :

```ts
PasswordInput({
  name: 'password',
  label: 'Mot de passe',
  showLabel: 'Afficher le mot de passe',
  hideLabel: 'Masquer le mot de passe',
})
```

### Une visibilité que vous gérez

Passez `visible` pour gérer l'état vous-même, et `onVisibleChange` pour être prévenu de chaque appui :

```ts
const visible = signal(false)

PasswordInput({ name: 'password', visible, onVisibleChange: (next) => visible(next) })
```

## API

Toutes les props d'[Input](/fr/nebula/components/input) sauf `type`. Le composant pose lui-même `spellcheck`, `autocapitalize` et `dataSlot` : les valeurs que vous passez pour elles sont ignorées. Il ajoute :

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `autocomplete` | `'current-password' \| 'new-password'` | `'current-password'` | Ce que le navigateur propose : le mot de passe enregistré, ou un mot de passe généré. |
| `visible` | `Reactive<boolean \| undefined>` | — | Affiché (`true`) ou masqué. Fourni, l'état est à vous. |
| `defaultVisible` | `boolean` | `false` | Affiché dès le départ, quand le composant gère l'état. |
| `onVisibleChange` | `(visible: boolean) => void` | — | Chaque changement, avec le nouvel état : un appui sur l'œil, ou `false` quand le champ est masqué à nouveau à l'envoi. |
| `showLabel` | `Reactive<string>` | `'Show password'` | Le nom de l'œil quand le mot de passe est masqué. |
| `hideLabel` | `Reactive<string>` | `'Hide password'` | Le nom de l'œil quand le mot de passe est affiché. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du groupe : la bordure est celle du groupe. |
| `inputClass` | `Reactive<string>` | — | Fusionnée dans les classes du champ. |

Sans `id`, le champ en reçoit un, que l'`aria-controls` de l'œil désigne.

## Avant le script

Un mot de passe tapé avant que la page soit hydratée reste dans le champ, et `onInput` en est averti. Avec `value` liée et sans `onInput` qui le range, le champ garde la saisie jusqu'à ce que cette valeur change.

## Sécurité

- **Affiché, le champ est un champ texte.** Un navigateur peut garder la valeur d'un champ texte dans son historique de saisie. Le champ est donc masqué à nouveau dès que son formulaire est envoyé, avant que le navigateur ne le lise.
- **Pas de correcteur orthographique.** Certains navigateurs envoient ce qui est tapé à un service de correction distant. Le champ a toujours `spellcheck="false"`, et `autocapitalize="off"` pour qu'un téléphone ne mette pas de majuscule à la première lettre.
- **L'œil n'envoie jamais le formulaire.** C'est un `type="button"`.

## Accessibilité

L'œil est un bouton bascule : `aria-pressed` dit si le mot de passe est affiché, et son nom dit ce que fait un appui (« Show password », « Hide password », à traduire avec `showLabel` et `hideLabel`). `aria-controls` désigne le champ.

Appuyé à la souris, l'œil laisse le focus et le curseur dans le champ : la saisie reprend où elle était. Au clavier, le focus reste sur l'œil, là où vous l'avez mis ; Tab et Maj+Tab passent du champ à l'œil.

Le champ a toujours besoin de son propre nom : `label`, ou un `<label>` qui désigne son `id`.
