# Rating

Give a score out of a few stars, or show one. Each value is a real `<input type="radio">`, and the radios share a `name`, as in [RadioGroup](/en/nebula/components/radio-group): the browser treats them as one group, the arrow keys move between them, and the score posts with a plain HTML form — before the page's script has run, too.

Each radio is transparent and lies over its star, or over half of it with `allowHalf`, so clicking a star is clicking its radio. A star says nothing to a screen reader, so each radio is named — "3 stars out of 5" — and the name can be replaced. Read-only, the rating is no control at all: one image named by its score.

```sh
ream nebula:add rating
```

Molecule · `molecules/Rating.ts` · no dependencies

## Usage

<Demo name="rating" />

```ts
import { Rating } from '@c9up/nebula'

Rating({ name: 'rating', label: 'Your rating', defaultValue: 3 })
```

Pointing at a star previews the score it would give; leaving the stars shows the chosen one again.

## Examples

### Half stars, and clearing

```ts
Rating({ name: 'rating', label: 'Your rating', allowHalf: true, clearable: true })
```

`allowHalf` makes each star two radios, so the scores run 0.5, 1, 1.5… With `clearable`, choosing the chosen value again clears the score, which becomes `0` and posts nothing. Without it, a second click keeps the choice: a stray click does not undo it.

### Read-only

```ts
Rating({ value: 4.5, readOnly: true })
```

A `role="img"` named "Rating: 4.5 out of 5", with no radios. A value is shown to the nearest half star: 4.2 shows four stars, 4.3 four and a half. Given a `name`, it still posts its value through a hidden input.

### In a Field

The group takes the field's ids: `id` the control's, `labelledBy` the label's, and `describedBy` its help and its error.

```ts
import { html, signal } from '@c9up/aurora'
import { Field, FieldDescription, FieldLabel, fieldIds, Rating } from '@c9up/nebula'

const ids = fieldIds()
const score = signal(0)

Field({
  ids,
  children: () => html`
    ${FieldLabel({ children: 'Your rating' })}
    ${Rating({
      name: 'rating',
      id: ids.control,
      labelledBy: ids.label,
      describedBy: ids.describedBy,
      value: score,
      onValueChange: (value) => score(value),
    })}
    ${FieldDescription({ children: 'Click a star.' })}
  `,
})
```

### In a Form

Aurora's form holds the score like any other value: read it with `value` and write it back from `onValueChange`.

```ts
import { form, html } from '@c9up/aurora'
import { Field, FieldError, FieldLabel, fieldIds, Form, Rating, SubmitButton } from '@c9up/nebula'

const review = form({
  initial: { rating: 0 },
  validate: (values) => (values.rating === 0 ? { rating: 'Choose a score.' } : {}),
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
        ${FieldLabel({ children: 'Your rating' })}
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
    ${SubmitButton({ form: review, label: 'Send' })}
  `,
})
```

### Another icon, another language

`icon` takes any nebula icon, or a function of the same shape. `itemLabel` names each radio, `valueLabel` the read-only image:

```ts
import { ThumbsUpIcon } from '@c9up/nebula'

Rating({
  name: 'note',
  max: 3,
  icon: ThumbsUpIcon,
  itemLabel: (value, max) => `${value} sur ${max}`,
})

Rating({
  value: 4.5,
  readOnly: true,
  valueLabel: (value, max) => `Note ${value.toLocaleString('fr-CH')} sur ${max}`,
})
```

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | — | What the score posts under. |
| `value` | `Reactive<number \| undefined>` | — | The score, controlled. `0` is no score. |
| `defaultValue` | `number` | `0` | The score an uncontrolled rating starts at. |
| `max` | `number` | `5` | How many stars. Read once. |
| `allowHalf` | `boolean` | `false` | Scores by half a star. |
| `clearable` | `boolean` | `false` | Choosing the chosen value again clears the score. |
| `readOnly` | `boolean` | `false` | Shows the score as a named image, with no controls. Read once. |
| `disabled` | `Reactive<boolean>` | `false` | Disables every radio. |
| `required` | `boolean` | `false` | `required` on the radios, `aria-required` on the group. |
| `invalid` | `Reactive<boolean>` | `false` | `aria-invalid` on the group, and a red ring. |
| `icon` | `(props: IconProps) => TemplateResult` | a star | The glyph, drawn as an outline and as a filled copy cut to the score. |
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | The stars' size. |
| `id` | `string` | minted | The group's id; a field's `ids.control`. |
| `label` | `Reactive<string \| undefined>` | — | The group's name, when nothing on the page labels it. |
| `labelledBy` | `string` | — | The id of what labels the group; a field's `ids.label`. |
| `describedBy` | `string` | — | A field's `ids.describedBy`. |
| `itemLabel` | `(value, max) => string` | `"3 stars out of 5"` | The name of each radio. |
| `valueLabel` | `(value, max) => string` | `"Rating: 4.5 out of 5"` | The read-only image's name. |
| `onValueChange` | `(value: number) => void` | — | A score was chosen, or cleared (`0`). |
| `class` | `Reactive<string>` | — | Merged into the group's classes. |

## Accessibility

The group is `role="radiogroup"`, named by `label` or `labelledBy`, and each value a native radio named by `itemLabel`, so a screen reader hears "3 stars out of 5, radio button, 3 of 5". The browser provides the keyboard: <kbd>Tab</kbd> enters the group on the chosen value and leaves it in one step, the arrow keys move and choose, and with `clearable`, <kbd>Space</kbd> on the chosen value clears it. The focused star carries a ring.

Read-only, the rating is `role="img"` with `valueLabel` as its name, its stars hidden from the reader: there is nothing to operate.

Before the script runs, the radios are already there and the starting value is checked: the score posts with the form. Chosen before the script, it is kept, drawn and reported through `onValueChange` once the page is hydrated. A controlled score (`value` given) wins over that choice, unless the app takes it as its value.
