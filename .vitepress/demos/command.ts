/** The demos of nebula's Command added by the fuzzy score, by registry name. */

import { html, type TemplateResult } from '@c9up/aurora'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandItems, CommandList } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

const actions = [
  { value: 'new-file', label: 'New file', keywords: ['create'] },
  { value: 'new-folder', label: 'New folder', keywords: ['create', 'directory'] },
  { value: 'open-file', label: 'Open file', keywords: [] as string[] },
  { value: 'open-recent', label: 'Open recent', keywords: ['history'] },
  { value: 'save-all', label: 'Save all', keywords: [] as string[] },
  { value: 'format-document', label: 'Format document', keywords: ['prettier', 'tidy'] },
  { value: 'toggle-terminal', label: 'Toggle terminal', keywords: ['console', 'shell'] },
  { value: 'find-in-files', label: 'Find in files', keywords: ['search', 'grep'] },
]

/** Type `nf`, `fmt` or `tdy`: the right action comes first, its letters marked. */
function commandFuzzy(lang: Lang): TemplateResult {
  return html`<div class="w-full max-w-sm">
    ${Command({
      highlight: true,
      class: 'rounded-lg border',
      label: say(lang, 'Actions', 'Actions'),
      children: () => html`
        ${CommandInput({ placeholder: say(lang, 'Try “nf”, “fmt” or “tdy”…', 'Essayez « nf », « fmt » ou « tdy »…') })}
        ${CommandList({
          children: () => html`
            ${CommandEmpty({ children: say(lang, 'No action found.', 'Aucune action trouvée.') })}
            ${actions.map((action) =>
              CommandItem({ value: action.value, keywords: action.keywords, children: action.label }),
            )}
          `,
        })}
      `,
    })}
  </div>`
}

/** 2,000 options sorted by score on every keystroke, only the ones in view built. */
function commandFuzzyItems(lang: Lang): TemplateResult {
  const words = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel']
  const items = Array.from({ length: 2000 }, (_, index) => ({
    value: `item-${index}`,
    label: `${words[index % words.length]} ${words[(index * 3) % words.length]} ${index}`,
  }))
  return html`<div class="w-full max-w-sm">
    ${Command({
      highlight: true,
      class: 'rounded-lg border',
      children: () => html`
        ${CommandInput({ placeholder: say(lang, 'Try “ahb 12”…', 'Essayez « ahb 12 »…') })}
        ${CommandList({
          children: () => html`
            ${CommandEmpty({ children: say(lang, 'Nothing found.', 'Rien trouvé.') })}
            ${CommandItems({ items, value: (item) => item.value, textValue: (item) => item.label })}
          `,
        })}
      `,
    })}
  </div>`
}

export const COMMAND: Record<string, Demo> = {
  'command-fuzzy': commandFuzzy,
  'command-fuzzy-items': commandFuzzyItems,
}
