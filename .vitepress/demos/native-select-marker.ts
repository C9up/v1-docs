/** The demos of nebula's NativeSelect parts and of Marker as a link or a button, by name. */

import { html, type TemplateResult } from '@c9up/aurora'
import {
  GitBranchIcon,
  MarkerContent,
  MarkerIcon,
  markerVariants,
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
  RefreshCcwIcon,
  sonnerToast,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function nativeSelectParts(lang: Lang): TemplateResult {
  return html`${NativeSelect({
    name: 'timezone',
    wrapperClass: 'w-fit',
    children: () => html`
      ${NativeSelectOption({ value: '', children: say(lang, 'Select a time zone', 'Choisir un fuseau') })}
      ${NativeSelectOptGroup({
        label: say(lang, 'Europe', 'Europe'),
        children: () => html`
          ${NativeSelectOption({ value: 'Europe/Zurich', children: 'Zurich' })}
          ${NativeSelectOption({ value: 'Europe/Paris', children: 'Paris' })}
        `,
      })}
      ${NativeSelectOptGroup({
        label: say(lang, 'America', 'Amérique'),
        children: () => html`
          ${NativeSelectOption({ value: 'America/New_York', children: 'New York' })}
          ${NativeSelectOption({ value: 'America/Chicago', disabled: true, children: 'Chicago' })}
        `,
      })}
    `,
  })}`
}

/** shadcn's marker-link-button: the caller's element dressed as a marker. */
function markerLinkButton(lang: Lang): TemplateResult {
  const reverted = say(lang, 'You clicked the revert button', 'Vous avez cliqué sur le bouton d’annulation')
  return html`<div class="flex w-full max-w-sm flex-col gap-8 py-12">
    <a href="#links-and-buttons" data-slot="marker" class="${markerVariants()}">
      ${MarkerIcon({ children: GitBranchIcon() })}${MarkerContent({ children: say(lang, 'View the pull request', 'Voir la pull request') })}
    </a>
    <button
      type="button"
      data-slot="marker"
      class="${markerVariants({ class: 'transition-colors hover:text-foreground' })}"
      @click="${() => sonnerToast(reverted)}"
    >
      ${MarkerIcon({ children: RefreshCcwIcon() })}${MarkerContent({ children: say(lang, 'Revert this change', 'Annuler ce changement') })}
    </button>
  </div>`
}

export const NATIVE_SELECT_MARKER: Record<string, Demo> = {
  'native-select-parts': nativeSelectParts,
  'marker-link-button': markerLinkButton,
}
