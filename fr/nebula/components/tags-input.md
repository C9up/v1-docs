# Tags Input

Un champ qui transforme ce qu'on y tape en une liste d'étiquettes. Entrée ou une virgule ajoute le texte comme étiquette ; un collage de plusieurs valeurs, séparées par des virgules ou des lignes, les ajoute toutes. Chaque étiquette est une puce avec un bouton pour la retirer. Retour arrière dans un champ vide sélectionne la dernière puce, et un second Retour arrière la retire.

C'est au fond un [Combobox](/fr/nebula/components/combobox) à plusieurs valeurs : les puces, leurs touches et la liste de suggestions facultative sont celles du combobox. Prenez un Combobox avec `multiple` quand seules les valeurs de la liste sont permises, et un tags input quand n'importe quel texte peut devenir une étiquette.

```sh
ream nebula:add tags-input
```

Organisme · `organisms/TagsInput.ts` · [combobox](/fr/nebula/components/combobox)

## Utilisation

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
    ${FieldLabel({ children: 'Sujets' })}
    ${TagsInput({
      id: ids.control,
      describedBy: ids.describedBy,
      name: 'topics',
      defaultValue: ['design', 'accessibilité'],
      placeholder: 'Ajouter un sujet…',
      max: 5,
      onError: (message) => error(message),
    })}
    ${FieldDescription({ children: 'Entrée ou une virgule ajoute un sujet. Cinq au plus.' })}
    ${FieldError({ children: error })}
  `,
})
```

Le texte resté dans le champ devient une étiquette quand le focus le quitte ; `addOnBlur: false` l'y laisse.

## Exemples

### Suggestions

`suggestions` propose des étiquettes à mesure qu'on tape. La liste se comporte comme celle d'un combobox : <kbd>ArrowDown</kbd> l'ouvre, les flèches la parcourent et Entrée choisit la suggestion surlignée. Sans rien de surligné, Entrée ajoute le texte tapé : une étiquette n'a pas à figurer parmi les suggestions. Une étiquette déjà dans la liste n'est plus proposée.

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

Quand les suggestions viennent d’un serveur, passez plutôt `loadSuggestions`. Elle est appelée avec le texte tapé dès le premier focus, et avec un `AbortSignal` en second argument : le signal est abandonné dès qu’une recherche plus récente est tapée, ou que le champ disparaît, passez-le donc à la requête. La réponse à une recherche dépassée est ignorée. « Loading… » s’affiche dans la liste pendant un chargement, et un chargement en échec ne propose rien.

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
  // Le signal abandonne la requête d’une recherche dépassée.
  loadSuggestions: (query, { signal }) => tagService.suggest(query, signal),
})
```

Elle est appelée à chaque frappe ; temporisez-la vous-même si le serveur l'exige.

### Vérifier une étiquette

`validate` voit chaque étiquette avant son ajout, avec celles déjà présentes. Renvoyez `false` pour la refuser avec le message par défaut, une chaîne pour la refuser avec ce message, ou `true` pour l'accepter. `max` plafonne le nombre d'étiquettes, et une étiquette déjà dans la liste est refusée, sauf avec `allowDuplicates`.

Une étiquette refusée reste dans le champ, pour être corrigée, et son message part dans `onError`. Affichez-le dans un `FieldError` ; il s'efface dès qu'une étiquette est acceptée ou qu'on tape à nouveau dans le champ.

<Demo name="tags-input-validate" :min-height="200" />

```ts
TagsInput({
  id: ids.control,
  describedBy: ids.describedBy,
  name: 'emails',
  validate: (tag) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag) || `${tag} n’est pas une adresse e-mail.`,
  onError: (message) => error(message),
})
```

`invalid` pose aussi `aria-invalid` sur le champ, pour une erreur venue d'ailleurs, du serveur par exemple.

### Dans un formulaire

Avec un `name`, chaque étiquette est envoyée par un champ caché qui lui est propre, tous sous ce nom : le serveur lit une liste. Le texte du champ lui-même n'est plus envoyé une fois la page hydratée.

Avant que le script ait tourné, le champ porte lui aussi le `name` : ce qu'on y tape part comme une seule valeur, `"design, a11y"` par exemple. Découpez chaque valeur reçue sur les virgules côté serveur, et les deux cas se lisent pareil. Une fois le script lancé, le texte tapé avant lui devient des étiquettes, `onValueChange` est appelé avec toute la liste, et le champ est vidé.

Un champ contrôlé (`value` fourni) n'affiche que ce que l'app reprend. Avec `value` à `['x']` et « one, two » tapé avant le script, `onValueChange` reçoit `['x', 'one', 'two']` : si l'app en fait sa valeur, les trois étiquettes s'affichent ; sinon, seule `x` reste, et le texte tapé est perdu.

Avec un [Form](/fr/nebula/components/form) Aurora, liez-le comme n'importe quel champ :

```ts
const tags = bind(form, 'tags')

TagsInput({
  name: tags.name,
  value: () => tags.field.value(),
  onValueChange: tags.set,
  onBlur: () => tags.field.markTouched(),
})
```

### Dans une autre langue

Tous les textes que le tags input affiche ou annonce sont dans `labels`. `{tag}` et `{max}` sont remplacés :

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

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `Reactive<readonly string[] \| undefined>` | — | Contrôle les étiquettes. |
| `defaultValue` | `readonly string[]` | `[]` | Les étiquettes de départ, sans `value`. |
| `onValueChange` | `(tags: readonly string[]) => void` | — | Chaque changement des étiquettes. |
| `name` | `string` | — | Envoie chaque étiquette par un champ caché qui lui est propre, et le texte tapé avant que le script tourne. |
| `id` | `string` | un id généré | L'`id` du champ. |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label` sur le champ. |
| `labelledBy` | `Reactive<string \| undefined>` | — | Pose `aria-labelledby` sur le champ. |
| `describedBy` | `Reactive<string \| undefined>` | — | Pose `aria-describedby` sur le champ. |
| `placeholder` | `Reactive<string \| undefined>` | — | Le texte indicatif du champ. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le champ et les boutons des puces. |
| `invalid` | `Reactive<boolean>` | — | Pose `aria-invalid` sur le champ. Une étiquette refusée le pose aussi. |
| `max` | `Reactive<number \| undefined>` | — | Le nombre maximal d'étiquettes. |
| `allowDuplicates` | `boolean` | `false` | Accepter une étiquette déjà dans la liste. |
| `validate` | `(tag: string, tags: readonly string[]) => boolean \| string \| undefined` | — | `false` refuse l'étiquette avec `labels.invalid`, une chaîne la refuse avec ce message. |
| `onError` | `(message: string \| undefined) => void` | — | Le message du dernier refus, puis `undefined` dès qu'une étiquette est acceptée ou qu'on tape dans le champ. |
| `delimiters` | `readonly string[]` | `[',']` | Ce qui termine une étiquette pendant la saisie, en plus d'Entrée. Un collage se découpe aussi sur les lignes et les tabulations. |
| `suggestions` | `Reactive<readonly string[]>` | — | Les étiquettes proposées pendant la saisie. |
| `loadSuggestions` | `(query: string, context: { signal: AbortSignal }) => Promise<readonly string[]>` | — | Charge les suggestions pour le texte tapé. |
| `addOnBlur` | `boolean` | `true` | Ajouter le texte resté dans le champ quand le focus le quitte. |
| `onBlur` | `(event: FocusEvent) => void` | — | Le focus a quitté le champ et ses puces. |
| `labels` | `Partial<TagsInputLabels>` | anglais | Les textes ci-dessous. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes de la boîte. |

### TagsInputLabels

| Clé | Défaut |
|---|---|
| `remove` | `'Remove {tag}'` |
| `added` | `'{tag} added.'` |
| `removed` | `'{tag} removed.'` |
| `duplicate` | `'{tag} is already in the list.'` |
| `max` | `'No more than {max} tags.'` |
| `invalid` | `'{tag} is not valid.'` |
| `empty` | `'No suggestions.'` |
| `loading` | `'Loading…'` |

## Accessibilité

Le champ est une saisie de texte, dans l'ordre de tabulation ; avec des suggestions, c'est celui du combobox, avec `role="combobox"`, `aria-expanded` et `aria-activedescendant` qui suit la suggestion surlignée. Les puces ne sont pas dans l'ordre de tabulation : les flèches les atteignent depuis le champ. Le bouton de chaque puce porte le nom de son étiquette (« Remove design ») ; il sert au pointeur, et Retour arrière fait la même chose au clavier.

Chaque étiquette ajoutée ou retirée est annoncée par une région live polie (« design added. »). Une étiquette refusée pose `aria-invalid` sur le champ ; son message part dans `onError`, pour qu'un `FieldError` (une alerte) l'affiche, et n'est annoncé par la région live que sans `onError`, pour ne pas être lu deux fois.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> | Ajouter le texte tapé comme étiquette, ou choisir la suggestion surlignée. Champ vide : laisser partir le formulaire. |
| <kbd>,</kbd> | Ajouter le texte tapé avant elle comme étiquette (n'importe lequel des `delimiters`). |
| <kbd>Retour arrière</kbd> | Dans un champ vide : sélectionner la dernière puce. Sur une puce : la retirer ; le focus passe à la puce qui prend sa place, sinon à la précédente, sinon au champ. |
| <kbd>Suppr</kbd> | Sur une puce : la retirer. |
| <kbd>ArrowLeft</kbd>, <kbd>ArrowRight</kbd> | Depuis le début du champ, passer sur les puces et de l'une à l'autre ; après la dernière, revenir au champ. Inversées de droite à gauche. |
| <kbd>ArrowDown</kbd>, <kbd>ArrowUp</kbd> | Avec des suggestions : ouvrir la liste, puis la parcourir. |
| <kbd>Échap</kbd> | Liste ouverte : la fermer. Fermée : effacer le texte tapé ; les étiquettes restent. |

Ses textes sont en anglais par défaut ; `labels` les remplace — voir [langues](/fr/nebula/languages).
