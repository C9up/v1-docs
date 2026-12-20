# Stepper

Split a long task — an order, a sign-up — into numbered steps, and show where the user is. Each step is a header in a row (or a column): a button with its number, its title and a line of description, followed by a separator. One content shows at a time, the current step's.

A step is upcoming, current, completed or in error, and says so in more than its colour: a completed step shows a check and reads "Completed" after its title, a failing one a cross and "Error". `linear` keeps a step out of reach until every step before it is valid.

Before the script runs, every content is shown, in order, and the Back and Next buttons are hidden: the page is one long form, and it submits.

```sh
ream nebula:add stepper
```

Molecule · `molecules/Stepper.ts` · [button](/en/nebula/components/button)

## Usage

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
  { title: 'Cart', description: 'How many' },
  { title: 'Shipping', description: 'Where to' },
  { title: 'Payment', description: 'How to pay' },
]

Stepper({
  label: 'Order',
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
          ${StepperPrevious()} ${StepperNext()}`,
      }),
    )}
  `,
})
```

The items come first, then the contents: in a row, the headers line up and each content takes the full width below them. A content can also sit inside its item, where it takes that item's `step`; this reads better in a column.

Mind the space between the title and the description: a flex gap separates them on screen only, and without it a screen reader reads "CartHow many".

## Examples

### Vertical

```ts
Stepper({
  orientation: 'vertical',
  children: () => html`
    ${StepperItem({
      step: 1,
      children: () => html`
        ${StepperTrigger({ children: html`${StepperIndicator()}${StepperTitle({ children: 'Cart' })}` })}
        ${StepperSeparator()}
        ${StepperContent({ children: '…' })}
      `,
    })}
    …
  `,
})
```

In a column, the separator runs down the left of the item, and the content sits under its header.

### Linear, in a Form

`linear` keeps a step out of reach while a step before it is not `valid`. Its trigger is `aria-disabled`, Next does nothing, and `onInvalidStep` names the first step that blocks the way — the place to show its errors. Going back is always allowed.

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
        ${TextField({ bind: bind(order, 'card'), label: 'Card number' })}
        ${SubmitButton({ form: order, label: 'Place order' })}
      ` })}
    `,
  }),
})
```

A content that is not current is hidden, not removed: its fields stay in the form and still post, and the form validates them all on submit.

### Controlled

```ts
const step = signal(1)

Stepper({ value: step, onValueChange: (next) => step(next), children: … })
```

### Another language

```ts
Stepper({
  completedLabel: 'Terminée',
  errorLabel: 'Erreur',
  announcement: (position, total, title) => `Étape ${position} sur ${total} : ${title}`,
  children: …,
})
StepperPrevious({ children: 'Retour' })
StepperNext({ children: 'Continuer' })
```

## API

### Stepper

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Reactive<number \| undefined>` | — | The current step, controlled. |
| `defaultValue` | `number` | `1` | The step an uncontrolled stepper starts on. |
| `onValueChange` | `(step: number) => void` | — | The current step changed. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Headers in a row or a column. Read once. |
| `linear` | `boolean` | `false` | An upcoming step is out of reach while a step before it is not valid. |
| `onInvalidStep` | `(step: number) => void` | — | A move was refused: this step is not valid. |
| `completedLabel` | `string` | `"Completed"` | Read after a completed step's title. |
| `errorLabel` | `string` | `"Error"` | Read after a failing step's title. |
| `announcement` | `(position, total, title) => string` | `"Step 2 of 3: Shipping"` | Announced on arriving at a step. |
| `label` | `string` | — | Names the stepper, a `role="group"`. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |
| `children` | `() => Child` | — | The items and contents. |

### StepperItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `step` | `number` | — | The step's number; steps are ordered by it. |
| `valid` | `Reactive<boolean>` | `true` | Whether a linear stepper may move past it. |
| `completed` | `Reactive<boolean>` | — | Shown as completed. Left out, a step is completed once it is behind the current one and valid. |
| `error` | `Reactive<boolean>` | `false` | Shown in error. |
| `disabled` | `Reactive<boolean>` | `false` | Out of reach, whatever else holds. |
| `class` | `Reactive<string>` | — | Merged into the item's classes. |
| `children` | `() => Child` | — | Its trigger, its separator, maybe its content. |

Every item carries `data-state` — `upcoming`, `active`, `completed` or `error` — and its parts with it.

### StepperContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `step` | `number` | its item's | The step it belongs to; required outside a `StepperItem`. |
| `children` | `Child` | — | What the step holds. |
| `class` | `Reactive<string>` | — | Merged into its classes. |

### StepperPrevious, StepperNext

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'default' \| 'outline' \| 'secondary' \| 'ghost'` | `'outline'`, `'default'` | The button's look. |
| `children` | `Child` | `"Back"`, `"Next"` | The text. |
| `class` | `Reactive<string>` | — | Merged into its classes. |

Hidden until the script runs; disabled when there is no step before, or after.

### Other parts

`StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription` and `StepperSeparator` take `children` and `class`. They must sit inside a `StepperItem`.

## Accessibility

Each trigger is a `<button>`: <kbd>Tab</kbd> goes from one to the next, <kbd>Enter</kbd> or <kbd>Space</kbd> moves to its step. The current step's carries `aria-current="step"`; one out of reach carries `aria-disabled="true"` and stays focusable, so a reader still finds it and hears why.

A state is never told by colour alone: the indicator shows the step's number, a check once completed, a cross in error, and the trigger reads `completedLabel` or `errorLabel` after the title. The indicator and the separator are hidden from the reader.

Each content is a `group` named by its step's title. Moving to a step moves the focus to the first heading of its content — or to the content itself when it has none — and a polite live region announces "Step 2 of 3: Shipping". Nothing moves on the first render.

Before the script, every content is on screen, in order, and the Back and Next buttons are hidden: they could do nothing. The form submits as a single page.
