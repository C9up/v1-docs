# PasswordStrength

Five bars under a password field. They fill and change colour as the password gets harder to guess, from red to green, with the level in words below: very weak, weak, fair, strong, very strong.

```sh
ream nebula:add password-strength
```

Atom · `atoms/PasswordStrength.ts` · no dependencies

## Usage

<Demo name="password-strength" />

Give it the password, as the signal the field writes into:

```ts
import { html, signal } from '@c9up/aurora'
import { PasswordInput, PasswordStrength } from '@c9up/nebula'

const password = signal('')

html`
  ${PasswordInput({ name: 'password', autocomplete: 'new-password', value: password, onInput: (value) => password(value) })}
  ${PasswordStrength({ password })}
`
```

An empty password fills no bar and writes no word.

## How the strength is estimated

The built-in estimate, `estimatePasswordStrength(password, avoid)`, counts what an attacker has to try:

- **Length and variety.** Each character counts by the size of the alphabet the password draws on: lowercase, uppercase, digits, symbols, letters beyond ASCII.
- **Patterns count for little.** A repeated character (`aaaa`), a sequence (`abcd`, `4321`), keys side by side on a keyboard row (`qwerty`, `azerty`, `qwertz`) and a chunk repeated (`abcabc`) are tried first, and count as a quarter of a character.
- **The most common passwords score 1**, also written with `@` for `a` or `0` for `o`, or with digits and symbols on either end: `P@ssw0rd!`, `azerty123`, `Soleil2024!`.
- **Length caps the score.** Under 8 characters is weak at best; under 12, never very strong.

The estimate knows no dictionary beyond the common passwords: `MaisonBleue` scores as eleven mixed letters. [zxcvbn-ts](https://zxcvbn-ts.github.io/zxcvbn/) knows more. To use it, or a check on your server, pass `estimate`:

```ts
import { zxcvbn } from '@zxcvbn-ts/core'

// zxcvbn scores 0 to 4: one more, so its 0 is still "very weak".
PasswordStrength({ password, estimate: (value) => zxcvbn(value).score + 1 })
```

### What makes it easy to guess here

Pass the user's name and email in `avoid`. A part of them inside the password then counts as one character:

```ts
PasswordStrength({ password, avoid: () => [form.name(), form.email()] })
```

### It informs, it does not decide

The meter helps the user choose. Whether a password is accepted is your rule, checked on the server: a script in the page can be changed by anyone.

## Examples

### In another language

```ts
PasswordStrength({
  password,
  label: 'Force du mot de passe',
  labels: ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'],
})
```

### Your own colours

The root carries the score in `data-strength` (`0` to `5`), for your CSS to key off:

```css
[data-slot='password-strength'][data-strength='5'] [data-slot='password-strength-bar']:not(.bg-muted) {
  background: var(--color-primary);
}
```

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `password` | `Reactive<string>` | — | The password to rate. |
| `estimate` | `(password: string) => number` | built-in | Another estimate. Its answer is rounded and kept between 0 and 5; above 0 is at least 1. An empty password is 0 whatever it answers. |
| `avoid` | `Reactive<readonly string[]>` | `[]` | Words easy to guess here, for the built-in estimate: the user's name, email. |
| `labels` | `Reactive<readonly [string, string, string, string, string]>` | `['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong']` | The levels' names. |
| `label` | `Reactive<string>` | `'Password strength'` | The meter's accessible name. |
| `id` | `string` | — | The id of the level's text, for the field's `describedBy`. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |

### estimatePasswordStrength

`estimatePasswordStrength(password: string, avoid?: readonly string[]): PasswordScore` — the built-in estimate, `0` for an empty password, then `1` to `5`. Use it on its own, to rate a password outside the meter.

## Accessibility

The bars are a `meter` (`aria-valuemin="0"`, `aria-valuemax="5"`), with the level's name as `aria-valuetext`. The text below is a polite live region: a screen reader announces the new level when it changes, after what it is reading, without leaving the field.

The colour is never the only signal: the number of bars and the word say the same thing.
