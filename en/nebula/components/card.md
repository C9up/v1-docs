# Card

A bordered surface holding one unit of content: a header with a title and a description, the content, a footer. Seven parts, all presentational — each is a `<div>` with a `data-slot` and a class list, no state and no context — so they nest as plain values, with no `() =>`.

`CardAction` is the part worth knowing. Placed in a `CardHeader`, it sits in the header's second column, opposite the title and aligned to its top, with no flex wrapper and no spacer: the header switches to two columns only when it holds an action.

```sh
ream nebula:add card
```

Molecule · `molecules/Card.ts` · no dependencies

## Usage

<Demo name="card" />

```ts
import { html } from '@c9up/aurora'
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from '@c9up/nebula'

Card({
  class: 'w-full max-w-sm',
  children: html`
    ${CardHeader({
      children: html`
        ${CardTitle({ children: 'Login to your account' })}
        ${CardDescription({
          children: 'Enter your email below to login to your account',
        })}
        ${CardAction({ children: Button({ variant: 'link', children: 'Sign Up' }) })}
      `,
    })}
    ${CardContent({
      children: html`<form>
        <div class="flex flex-col gap-6">
          <div class="grid gap-2">
            ${Label({ for: 'email', children: 'Email' })}
            ${Input({ id: 'email', type: 'email', placeholder: 'm@example.com', required: true })}
          </div>
          <div class="grid gap-2">
            <div class="flex items-center">
              ${Label({ for: 'password', children: 'Password' })}
              <a href="#" class="ml-auto inline-block text-sm underline-offset-4 hover:underline">Forgot your password?</a>
            </div>
            ${Input({ id: 'password', type: 'password', required: true })}
          </div>
        </div>
      </form>`,
    })}
    ${CardFooter({
      class: 'flex-col gap-2',
      children: html`
        ${Button({ type: 'submit', class: 'w-full', children: 'Login' })}
        ${Button({ variant: 'outline', class: 'w-full', children: 'Login with Google' })}
      `,
    })}
  `,
})
```

## Examples

### An action and a footer

```ts
import { Button, CardAction, CardFooter } from '@c9up/nebula'

Card({
  class: 'w-full max-w-sm',
  children: html`
    ${CardHeader({ children: html`
      ${CardTitle({ children: 'Deploy your project' })}
      ${CardDescription({ children: 'Ship the main branch to production.' })}
      ${CardAction({ children: Button({ variant: 'link', children: 'History' }) })}
    ` })}
    ${CardContent({ children: deployForm })}
    ${CardFooter({ class: 'justify-end gap-2', children: html`
      ${Button({ variant: 'outline', children: 'Cancel' })}
      ${Button({ children: 'Deploy', onClick: () => deploy() })}
    ` })}
  `,
})
```

The action spans both rows of the header, so a long description wraps under the title without running beneath the button.

### Ruled header, footer band

A header given `border-b` pads itself below its rule. The footer is always a muted band with a rule above it and padding all round; the card drops its own bottom padding when it has one:

```ts
Card({
  children: html`
    ${CardHeader({ class: 'border-b', children: CardTitle({ children: 'Team members' }) })}
    ${CardContent({ children: memberList })}
    ${CardFooter({ children: Button({ variant: 'outline', children: 'Invite' }) })}
  `,
})
```

### Following state

Every part's `children` is a `Slot`, so text that changes is an accessor:

```ts
CardDescription({ children: () => `${used()} GB of ${quota()} GB used` })
```

## API

Every part takes `children`, `class` and `id` (`StyledProps`). `Card` adds `size`; its props are exported as `CardProps`.

### Card

The surface: a thin ring, rounded corners, and a 16 px gap between its parts (12 px at `size: 'sm'`). An `<img>` placed first sits flush with the top edge, with the card's rounded corners.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The header, content and footer. |
| `size` | `'default' \| 'sm'` | `'default'` | `'sm'` tightens the spacing of every part and the title. Read once, at setup. |
| `class` | `Reactive<string>` | — | Merged last, so a conflicting utility wins. |
| `id` | `string` | — | The element's `id`. |

### CardHeader

A grid of title and description, with a second column when it holds a `CardAction`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | `CardTitle`, `CardDescription`, and an optional `CardAction`. |
| `class` | `Reactive<string>` | — | Merged last. `border-b` adds the padding under the rule. |
| `id` | `string` | — | The element's `id`. |

### CardTitle

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The title, in the heading font, medium weight; smaller at `size: 'sm'`. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### CardDescription

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | A line under the title, small and muted. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### CardAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | A button, a link or a menu trigger, placed opposite the title. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### CardContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The body, with the card's side padding. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

### CardFooter

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | A row of actions, centred vertically, on a muted band with a rule above it. |
| `class` | `Reactive<string>` | — | Merged last. |
| `id` | `string` | — | The element's `id`. |

## Accessibility

A card is a set of `<div>`s with no role, and it handles no key. `CardTitle` is not a heading: where the page's outline needs one, put the heading inside it — ``CardTitle({ children: html`<h2>Storage</h2>` })`` — at the level the page calls for. An `id` on the title and `aria-labelledby` on a surrounding `<section>` make the card a named region when that helps.
