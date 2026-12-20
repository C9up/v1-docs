/** The demos of nebula's TagsInput, by registry name. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { Field, FieldDescription, FieldError, FieldLabel, fieldIds, TagsInput } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** The texts the tags input says, in the page's language. */
function labels(lang: Lang) {
  return lang === 'fr'
    ? {
        remove: 'Retirer {tag}',
        added: '{tag} ajouté.',
        removed: '{tag} retiré.',
        duplicate: '{tag} est déjà dans la liste.',
        max: 'Pas plus de {max} étiquettes.',
        invalid: '{tag} n’est pas valide.',
        empty: 'Aucune suggestion.',
        loading: 'Chargement…',
      }
    : undefined
}

function tagsInput(lang: Lang): TemplateResult {
  const ids = fieldIds()
  const error = signal<string | undefined>(undefined)
  return html`<div class="w-full max-w-sm">${Field({
    ids,
    invalid: () => error() !== undefined,
    children: () => html`
      ${FieldLabel({ children: say(lang, 'Topics', 'Sujets') })}
      ${TagsInput({
        id: ids.control,
        describedBy: ids.describedBy,
        name: 'topics',
        defaultValue: say(lang, 'design,accessibility', 'design,accessibilité').split(','),
        placeholder: say(lang, 'Add a topic…', 'Ajouter un sujet…'),
        max: 5,
        onError: (message) => error(message),
        labels: labels(lang),
      })}
      ${FieldDescription({
        children: say(lang, 'Enter or a comma adds a topic. Five at most.', 'Entrée ou une virgule ajoute un sujet. Cinq au plus.'),
      })}
      ${FieldError({ children: error })}
    `,
  })}</div>`
}

function tagsInputSuggestions(lang: Lang): TemplateResult {
  const ids = fieldIds()
  const chosen = signal<readonly string[]>(['Astro'])
  return html`<div class="flex w-full max-w-sm flex-col gap-3">${Field({
    ids,
    children: () => html`
      ${FieldLabel({ children: say(lang, 'Frameworks', 'Frameworks') })}
      ${TagsInput({
        id: ids.control,
        describedBy: ids.describedBy,
        value: chosen,
        onValueChange: (next) => chosen(next),
        suggestions: ['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro', 'SolidStart', 'Qwik'],
        placeholder: say(lang, 'Pick or type a framework…', 'Choisissez ou tapez un framework…'),
        labels: labels(lang),
      })}
      ${FieldDescription({
        children: say(lang, 'The arrows walk the suggestions; any other text is a tag too.', 'Les flèches parcourent les suggestions ; tout autre texte devient aussi une étiquette.'),
      })}
    `,
  })}
    <p class="text-sm text-muted-foreground">${() => chosen().join(', ') || say(lang, 'None yet.', 'Aucun pour l’instant.')}</p>
  </div>`
}

function tagsInputValidate(lang: Lang): TemplateResult {
  const ids = fieldIds()
  const error = signal<string | undefined>(undefined)
  return html`<div class="w-full max-w-sm">${Field({
    ids,
    invalid: () => error() !== undefined,
    children: () => html`
      ${FieldLabel({ children: say(lang, 'Invite', 'Inviter') })}
      ${TagsInput({
        id: ids.control,
        describedBy: ids.describedBy,
        name: 'emails',
        placeholder: 'ada@example.com',
        validate: (tag) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag) || say(lang, `${tag} is not an email address.`, `${tag} n’est pas une adresse e-mail.`),
        onError: (message) => error(message),
        labels: labels(lang),
      })}
      ${FieldDescription({
        children: say(lang, 'Paste a list: each address becomes a tag.', 'Collez une liste : chaque adresse devient une étiquette.'),
      })}
      ${FieldError({ children: error })}
    `,
  })}</div>`
}

export const TAGS_INPUT: Record<string, Demo> = {
  'tags-input': tagsInput,
  'tags-input-suggestions': tagsInputSuggestions,
  'tags-input-validate': tagsInputValidate,
}
