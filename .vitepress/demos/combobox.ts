/** The demos of nebula's Combobox added by ComboboxCollection, useComboboxAnchor and type-ahead. */

import { html, type TemplateResult } from '@c9up/aurora'
import {
  buttonVariants,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

const timezones = [
  { value: 'Americas', items: ['(GMT-5) New York', '(GMT-8) Los Angeles', '(GMT-6) Chicago', '(GMT-3) São Paulo'] },
  { value: 'Europe', items: ['(GMT+1) Paris', '(GMT+0) London', '(GMT+1) Berlin', '(GMT+2) Athens'] },
  { value: 'Asia', items: ['(GMT+9) Tokyo', '(GMT+8) Singapore', '(GMT+5:30) Mumbai'] },
]

/** Each group maps its own items through a ComboboxCollection. */
function comboboxCollection(lang: Lang): TemplateResult {
  return html`<div class="w-full max-w-xs">
    ${Combobox({
      label: say(lang, 'Timezone', 'Fuseau horaire'),
      children: () => html`
        ${ComboboxInput({ placeholder: say(lang, 'Select a timezone', 'Choisir un fuseau') })}
        ${ComboboxContent({
          children: () => html`
            ${ComboboxEmpty({ children: say(lang, 'No timezone found.', 'Aucun fuseau trouvé.') })}
            ${ComboboxList({
              children: () =>
                timezones.map(
                  (zone, index) =>
                    html`${ComboboxGroup({
                      items: zone.items,
                      children: () => html`
                        ${ComboboxLabel({ children: zone.value })}
                        ${ComboboxCollection<string>({ children: (item) => ComboboxItem({ value: item, children: item }) })}
                        ${index < timezones.length - 1 ? ComboboxSeparator({}) : null}
                      `,
                    })}`,
                ),
            })}
          `,
        })}
      `,
    })}
  </div>`
}

const frameworks = ['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro']

/** The popup is placed on the chips' box, whose id comes from useComboboxAnchor. */
function comboboxAnchor(lang: Lang): TemplateResult {
  const anchor = useComboboxAnchor()
  return html`<div class="w-full max-w-xs">
    ${Combobox({
      multiple: true,
      autoHighlight: true,
      defaultValue: [frameworks[0] ?? ''],
      children: () => html`
        ${ComboboxChips({
          anchor,
          class: 'w-full',
          children: html`${ComboboxValue({
            children: (values) => html`
              ${values.map((value) => ComboboxChip({ value, children: value }))}
              ${ComboboxChipsInput({ label: say(lang, 'Frameworks', 'Frameworks') })}
            `,
          })}`,
        })}
        ${ComboboxContent({
          anchor,
          children: () => html`
            ${ComboboxEmpty({ children: say(lang, 'No items found.', 'Aucun résultat.') })}
            ${ComboboxList({ children: frameworks.map((name) => ComboboxItem({ value: name, children: name })) })}
          `,
        })}
      `,
    })}
  </div>`
}

const countries = ['Argentina', 'Australia', 'Brazil', 'Canada', 'Chile', 'France', 'Japan']

/** Focus the button, then type "c": it picks Canada, then Chile, without opening. */
function comboboxTypeahead(lang: Lang): TemplateResult {
  return html`<div class="w-full max-w-xs">
    ${Combobox({
      label: say(lang, 'Country', 'Pays'),
      children: () => html`
        ${ComboboxTrigger({
          class: buttonVariants({ variant: 'outline', class: 'w-64 justify-between font-normal' }),
          children: ComboboxValue({ placeholder: say(lang, 'Select country', 'Choisir un pays') }),
        })}
        ${ComboboxContent({
          children: () => html`
            ${ComboboxInput({ showTrigger: false, placeholder: say(lang, 'Search', 'Rechercher') })}
            ${ComboboxEmpty({ children: say(lang, 'No items found.', 'Aucun résultat.') })}
            ${ComboboxList({ children: countries.map((name) => ComboboxItem({ value: name, children: name })) })}
          `,
        })}
      `,
    })}
  </div>`
}

export const COMBOBOX: Record<string, Demo> = {
  'combobox-collection': comboboxCollection,
  'combobox-anchor': comboboxAnchor,
  'combobox-typeahead': comboboxTypeahead,
}
