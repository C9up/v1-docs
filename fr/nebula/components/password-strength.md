# PasswordStrength

Cinq barres sous un champ de mot de passe. Elles se remplissent et changent de couleur à mesure que le mot de passe devient difficile à deviner, du rouge au vert, avec le niveau en toutes lettres dessous : très faible, faible, moyen, fort, très fort.

```sh
ream nebula:add password-strength
```

Atome · `atoms/PasswordStrength.ts` · aucune dépendance

## Utilisation

<Demo name="password-strength" />

Donnez-lui le mot de passe, sous la forme du signal dans lequel le champ écrit :

```ts
import { html, signal } from '@c9up/aurora'
import { PasswordInput, PasswordStrength } from '@c9up/nebula'

const password = signal('')

html`
  ${PasswordInput({ name: 'password', autocomplete: 'new-password', value: password, onInput: (value) => password(value) })}
  ${PasswordStrength({ password })}
`
```

Un mot de passe vide ne remplit aucune barre et n'écrit aucun mot.

## Comment la force est estimée

L'estimation intégrée, `estimatePasswordStrength(password, avoid)`, compte ce qu'un attaquant doit essayer :

- **La longueur et la variété.** Chaque caractère compte selon la taille de l'alphabet du mot de passe : minuscules, majuscules, chiffres, symboles, lettres hors ASCII.
- **Les motifs comptent peu.** Un caractère répété (`aaaa`), une suite (`abcd`, `4321`), des touches voisines sur une rangée du clavier (`qwerty`, `azerty`, `qwertz`) et un morceau répété (`abcabc`) sont essayés en premier, et comptent pour un quart de caractère.
- **Les mots de passe les plus courants valent 1**, y compris écrits avec `@` pour `a` ou `0` pour `o`, ou avec des chiffres et des symboles au début ou à la fin : `P@ssw0rd!`, `azerty123`, `Soleil2024!`.
- **La longueur plafonne le score.** Sous 8 caractères, au mieux faible ; sous 12, jamais très fort.

L'estimation ne connaît pas d'autre dictionnaire que les mots de passe courants : `MaisonBleue` compte comme onze lettres mélangées. [zxcvbn-ts](https://zxcvbn-ts.github.io/zxcvbn/) en sait plus. Pour l'utiliser, ou une vérification sur votre serveur, passez `estimate` :

```ts
import { zxcvbn } from '@zxcvbn-ts/core'

// zxcvbn note de 0 à 4 : un de plus, pour que son 0 reste « très faible ».
PasswordStrength({ password, estimate: (value) => zxcvbn(value).score + 1 })
```

### Ce qui est facile à deviner ici

Passez le nom et l'e-mail de l'utilisateur dans `avoid`. Un morceau de ceux-ci dans le mot de passe compte alors comme un seul caractère :

```ts
PasswordStrength({ password, avoid: () => [form.name(), form.email()] })
```

### Elle informe, elle ne décide pas

La jauge aide l'utilisateur à choisir. L'acceptation d'un mot de passe reste votre règle, vérifiée sur le serveur : n'importe qui peut modifier un script dans la page.

## Exemples

### Dans une autre langue

```ts
PasswordStrength({
  password,
  label: 'Force du mot de passe',
  labels: ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'],
})
```

### Vos propres couleurs

La racine porte le score dans `data-strength` (`0` à `5`), que votre CSS peut cibler :

```css
[data-slot='password-strength'][data-strength='5'] [data-slot='password-strength-bar']:not(.bg-muted) {
  background: var(--color-primary);
}
```

## API

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `password` | `Reactive<string>` | — | Le mot de passe à noter. |
| `estimate` | `(password: string) => number` | intégrée | Une autre estimation. Sa réponse est arrondie et gardée entre 0 et 5 ; au-dessus de 0, au moins 1. Un mot de passe vide vaut 0 quoi qu'elle réponde. |
| `avoid` | `Reactive<readonly string[]>` | `[]` | Des mots faciles à deviner ici, pour l'estimation intégrée : le nom, l'e-mail de l'utilisateur. |
| `labels` | `Reactive<readonly [string, string, string, string, string]>` | `['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong']` | Les noms des niveaux. |
| `label` | `Reactive<string>` | `'Password strength'` | Le nom accessible de la jauge. |
| `id` | `string` | — | L'id du texte du niveau, pour le `describedBy` du champ. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. |

### estimatePasswordStrength

`estimatePasswordStrength(password: string, avoid?: readonly string[]): PasswordScore` — l'estimation intégrée, `0` pour un mot de passe vide, puis de `1` à `5`. Utilisez-la seule pour noter un mot de passe hors de la jauge.

## Accessibilité

Les barres forment un `meter` (`aria-valuemin="0"`, `aria-valuemax="5"`), avec le nom du niveau en `aria-valuetext`. Le texte dessous est une région live polie : un lecteur d'écran annonce le nouveau niveau quand il change, après ce qu'il est en train de lire, sans quitter le champ.

La couleur n'est jamais le seul signal : le nombre de barres et le mot disent la même chose.
