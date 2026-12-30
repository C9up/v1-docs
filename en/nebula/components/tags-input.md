# Tags Input

A field that turns what is typed into a list of tags. Enter or a comma adds the text as a tag; a paste of several values, separated by commas or lines, adds them all. Each tag is a chip with a remove button. Backspace in an empty field selects the last chip, and a second Backspace removes it.

It is a [Combobox](/en/nebula/components/combobox) with several values underneath: the chips, their keys and the optional suggestion list are the combobox's. Use a Combobox with `multiple` when only the listed values are allowed, and a tags input when any text may become a tag.

```sh
ream nebula:add tags-input
```

Organism · `organisms/TagsInput.ts` · [combobox](/en/nebula/components/combobox)

## Usage

<Demo name="tags-input" :min-height="200" />

```ts
import { html, signal } from '@c9up/aurora'
import { Field, FieldDescription, FieldError, FieldLabel, TagsInput, fieldIds } from '@c9up/nebula'

const ids = fieldIds()
const error = signal<string | undefined>(undefined)

Field({
  ids,
  invalid: () => error() !== undefined,
  children: () => html`
    ${FieldLabel({ children: 'Topics' })}
    ${TagsInput({
      id: ids.control,
      describedBy: ids.describedBy,
      name: 'topics',
      defaultValue: ['design', 'accessibility'],
      placeholder: 'Add a topic…',
      max: 5,
      onError: (message) => error(message),
    })}
    ${FieldDescription({ children: 'Enter or a comma adds a topic. Five at most.' })}
    ${FieldError({ children: error })}
  `,
})
```

Text left in the field becomes a tag when focus leaves it; `addOnBlur: false` keeps it there instead.

## Examples

### Suggestions

`suggestions` offers tags as the field is typed into. The list behaves as a combobox's: <kbd>ArrowDown</kbd> opens it, the arrows walk it and Enter picks the highlighted suggestion. With nothing highlighted, Enter adds the typed text, so a tag does not have to be one of the suggestions. A tag already in the list is not offered again.

<Demo name="tags-input-suggestions" :min-height="340" />

```ts
import { signal } from '@c9up/aurora'

const frameworks = signal<readonly string[]>(['Astro'])

TagsInput({
  label: 'Frameworks',
  value: frameworks,
  onValueChange: frameworks,
  suggestions: ['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro'],
})
```

When the suggestions come from a server, give `loadSuggestions` instead. It is called with the typed text from the first focus on, and with an `AbortSignal` as second argument: the signal is aborted once a newer query has been typed, or the field has gone, so give it to the request. An answer to an older query is dropped. "Loading…" shows in the list while a load runs, and a failed load offers nothing.

```ts
// services/api.ts
import { createApi } from '@c9up/aurora/api'

export const api = createApi({})
```

```ts
// services/tags.ts
import { Service } from '@c9up/aurora/api'
import { api } from './api.js'

class TagService extends Service {
  suggest(q: string, signal: AbortSignal) {
    return this.api.get<string[]>('/tags', { query: { q }, signal })
  }
}

export const tagService = new TagService(api)
```

```ts
import { TagsInput } from '@c9up/nebula'
import { tagService } from './services/tags.js'

TagsInput({
  name: 'tags',
  label: 'Tags',
  // The signal aborts the request of a query that is out of date.
  loadSuggestions: (query, { signal }) => tagService.suggest(query, signal),
})
```

It is called for each keystroke; debounce it yourself if the server needs it.

### Checking a tag

`validate` sees each tag before it is added, with the tags already there. Return `false` to refuse it with the default message, a string to refuse it with that message, or `true` to accept it. `max` caps the number of tags, and a tag already in the list is refused unless `allowDuplicates` is set.

A refused tag stays in the field, to be corrected, and its message goes to `onError`. Show it in a `FieldError`; it is cleared once a tag is accepted or the field is typed into again.

<Demo name="tags-input-validate" :min-height="200" />

```ts
TagsInput({
  id: ids.control,
  describedBy: ids.describedBy,
  name: 'emails',
  validate: (tag) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag) || `${tag} is not an email address.`,
  onError: (message) => error(message),
})
```

`invalid` sets `aria-invalid` on the field too, for an error that comes from elsewhere, such as the server.

### In a form

With a `name`, each tag is posted by a hidden input of its own, all under that name: the server reads a list. The field's own text is not posted once the page is hydrated.

Before the script has run, the field carries the `name` too, so what is typed in it is posted as one value, such as `"design, a11y"`: split each posted value on commas on the server and both cases read the same. Once the script runs, the text typed before it becomes tags, `onValueChange` is called with the whole list, and the field is emptied.

A controlled tags input (`value` given) shows only what the app takes. With `value` at `['x']` and "one, two" typed before the script, `onValueChange` receives `['x', 'one', 'two']`: if the app sets it as its value, the three tags show; if it does not, only `x` does, and the typed text is gone.

With an Aurora [Form](/en/nebula/components/form), bind it as any field:

```ts
const tags = bind(form, 'tags')

TagsInput({
  name: tags.name,
  value: () => tags.field.value(),
  onValueChange: tags.set,
  onBlur: () => tags.field.markTouched(),
})
```

### In another language

Every text the tags input writes or says is in `labels`. `{tag}` and `{max}` are filled in:

```ts
TagsInput({
  labels: {
    remove: 'Retirer {tag}',
    added: '{tag} ajouté.',
    removed: '{tag} retiré.',
    duplicate: '{tag} est déjà dans la liste.',
    max: 'Pas plus de {max} étiquettes.',
    invalid: '{tag} n’est pas valide.',
    empty: 'Aucune suggestion.',
    loading: 'Chargement…',
  },
})
```

## API

### TagsInput

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Reactive<readonly string[] \| undefined>` | — | Controls the tags. |
| `defaultValue` | `readonly string[]` | `[]` | The starting tags when `value` is absent. |
| `onValueChange` | `(tags: readonly string[]) => void` | — | Each change to the tags. |
| `name` | `string` | — | Posts each tag through a hidden input of its own, and the typed text before the script runs. |
| `id` | `string` | a minted id | The field's `id`. |
| `label` | `Reactive<string \| undefined>` | — | Sets `aria-label` on the field. |
| `labelledBy` | `Reactive<string \| undefined>` | — | Sets `aria-labelledby` on the field. |
| `describedBy` | `Reactive<string \| undefined>` | — | Sets `aria-describedby` on the field. |
| `placeholder` | `Reactive<string \| undefined>` | — | The field's placeholder. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the field and the chips' buttons. |
| `invalid` | `Reactive<boolean>` | — | Sets `aria-invalid` on the field. A refused tag sets it too. |
| `max` | `Reactive<number \| undefined>` | — | The most tags the list holds. |
| `allowDuplicates` | `boolean` | `false` | Accept a tag already in the list. |
| `validate` | `(tag: string, tags: readonly string[]) => boolean \| string \| undefined` | — | `false` refuses the tag with `labels.invalid`, a string refuses it with that message. |
| `onError` | `(message: string \| undefined) => void` | — | The last refusal's message, and `undefined` once a tag is accepted or the field is typed into. |
| `delimiters` | `readonly string[]` | `[',']` | What ends a tag as it is typed, besides Enter. A paste also splits on lines and tabs. |
| `suggestions` | `Reactive<readonly string[]>` | — | Tags offered as the field is typed into. |
| `loadSuggestions` | `(query: string, context: { signal: AbortSignal }) => Promise<readonly string[]>` | — | Loads the suggestions for the typed text. |
| `addOnBlur` | `boolean` | `true` | Add the text left in the field when focus leaves it. |
| `onBlur` | `(event: FocusEvent) => void` | — | Focus left the field and its chips. |
| `labels` | `Partial<TagsInputLabels>` | English | The texts below. |
| `class` | `Reactive<string>` | — | Merged into the box's classes. |

### TagsInputLabels

| Key | Default |
|---|---|
| `remove` | `'Remove {tag}'` |
| `added` | `'{tag} added.'` |
| `removed` | `'{tag} removed.'` |
| `duplicate` | `'{tag} is already in the list.'` |
| `max` | `'No more than {max} tags.'` |
| `invalid` | `'{tag} is not valid.'` |
| `empty` | `'No suggestions.'` |
| `loading` | `'Loading…'` |

## Accessibility

The field is a text input, in the tab order; with suggestions it is the combobox's, with `role="combobox"`, `aria-expanded` and `aria-activedescendant` following the highlighted suggestion. The chips are not in the tab order: the arrows reach them from the field. Each chip's remove button is named after its tag ("Remove design"); it is for the pointer, and Backspace does the same from the keyboard.

Each tag added or removed is announced by a polite live region ("design added."). A refused tag sets `aria-invalid` on the field; its message goes to `onError`, for a `FieldError` (an alert) to show, and is announced by the live region only when no `onError` is given, so it is not read twice.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> | Add the typed text as a tag, or pick the highlighted suggestion. Empty field: let the form submit. |
| <kbd>,</kbd> | Add the text typed before it as a tag (any of `delimiters`). |
| <kbd>Backspace</kbd> | In an empty field: select the last chip. On a chip: remove it; focus moves to the chip that takes its place, else the one before, else the field. |
| <kbd>Delete</kbd> | On a chip: remove it. |
| <kbd>ArrowLeft</kbd>, <kbd>ArrowRight</kbd> | From the start of the field, move onto the chips and between them; past the last one, back to the field. Reversed right to left. |
| <kbd>ArrowDown</kbd>, <kbd>ArrowUp</kbd> | With suggestions: open the list, then walk it. |
| <kbd>Escape</kbd> | Open list: close it. Closed: clear the typed text; the tags stay. |

Its texts are English by default; `labels` replaces them — see [languages](/en/nebula/languages).
