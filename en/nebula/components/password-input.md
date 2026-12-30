# PasswordInput

A password field with an eye at its end: press it to see what you typed, press it again to hide it. shadcn has no such component; this is the [InputGroup](/en/nebula/components/input-group) its docs would build, with the parts each hand-rolled version forgets.

```sh
ream nebula:add password-input
```

Molecule · `molecules/PasswordInput.ts` · [button](/en/nebula/components/button), [input](/en/nebula/components/input), [input-group](/en/nebula/components/input-group)

## Usage

<Demo name="password-input" />

```ts
import { PasswordInput } from '@c9up/nebula'

PasswordInput({ name: 'password', label: 'Password' })
```

The field starts hidden, with `autocomplete="current-password"`: the browser offers the saved password on a sign-in form.

## Examples

### A new password, with its strength

On a sign-up or a change form, set `autocomplete: 'new-password'`, which lets the browser offer to generate one. Write what is typed into a signal, and give the same signal to a [PasswordStrength](/en/nebula/components/password-strength):

```ts
import { html, signal } from '@c9up/aurora'
import { PasswordInput, PasswordStrength } from '@c9up/nebula'

const password = signal('')

html`
  <label for="password">Password</label>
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

`describedBy` points the field at the meter's text, so a screen reader reads the level with the field.

### In another language

The eye's name is a prop, in both of its states:

```ts
PasswordInput({
  name: 'password',
  label: 'Mot de passe',
  showLabel: 'Afficher le mot de passe',
  hideLabel: 'Masquer le mot de passe',
})
```

### Visibility you own

Pass `visible` to own the state, and `onVisibleChange` to hear about presses:

```ts
const visible = signal(false)

PasswordInput({ name: 'password', visible, onVisibleChange: (next) => visible(next) })
```

## API

Every [Input](/en/nebula/components/input) prop except `type`. The component sets `spellcheck`, `autocapitalize` and `dataSlot` itself, so the values you pass for them are ignored. It adds:

| Prop | Type | Default | Description |
|---|---|---|---|
| `autocomplete` | `'current-password' \| 'new-password'` | `'current-password'` | What the browser offers: the saved password, or a generated one. |
| `visible` | `Reactive<boolean \| undefined>` | — | Shown (`true`) or hidden. Given, the caller owns the state. |
| `defaultVisible` | `boolean` | `false` | Shown from the start, when the component owns the state. |
| `onVisibleChange` | `(visible: boolean) => void` | — | Each change, with the new state: a press of the eye, or `false` when the field is hidden again on submit. |
| `showLabel` | `Reactive<string>` | `'Show password'` | The eye's name while the password is hidden. |
| `hideLabel` | `Reactive<string>` | `'Hide password'` | The eye's name while the password is shown. |
| `class` | `Reactive<string>` | — | Merged into the group's classes: the border is the group's. |
| `inputClass` | `Reactive<string>` | — | Merged into the field's classes. |

Without an `id`, the field gets one, which the eye's `aria-controls` names.

## Before the script

A password typed before the page is hydrated stays in the field, and `onInput` is told of it. With `value` bound and no `onInput` that stores it, the field keeps what was typed until that value changes.

## Safety

- **Shown, the field is a text field.** A browser may keep a text field's value in its form history. So the field is hidden again the moment its form is submitted, before the browser reads it.
- **No spell checker.** Some browsers send what is typed to a remote spell-checking service. The field always has `spellcheck="false"`, and `autocapitalize="off"` so a phone does not capitalise the first letter.
- **The eye never submits.** It is a `type="button"`.

## Accessibility

The eye is a toggle button: `aria-pressed` says whether the password is shown, and its name says what a press does ("Show password", "Hide password"). `aria-controls` names the field.

Pressed with a mouse, the eye keeps the focus and the caret in the field, so typing goes on where it was. From the keyboard, the focus stays on the eye, where you put it; Tab and Shift+Tab move between the field and the eye.

The field still needs its own name: `label`, or a `<label>` pointing at its `id`.
